const { calculateMatch } = require("./matching.service");
const { fail, positiveId } = require("../utils/http");
const { isAvailable } = require("../utils/opportunity-policy");

function createApplicationService({
  applicationRepository, opportunityRepository, userRepository, skillRepository,
  notificationRepository, eventRepository, emailService, requireApproval = false
}) {
  async function getOpportunity(id) {
    const opportunity = await opportunityRepository.findById(id);
    if (!opportunity) fail("Opportunity not found", 404);
    return opportunity;
  }

  function checkOwner(opportunity, user) {
    if (user.role !== "admin" && opportunity.companyId !== user.id) fail("Access denied", 403);
  }

  async function recordEvent(application, actorId, type) {
    await eventRepository.create({
      applicationId: application.id, opportunityId: application.opportunityId,
      actorId, type, status: application.status
    });
  }

  async function notify(recipient, message, subject, application, actorId) {
    if (!recipient) return;
    await notificationRepository.create(recipient.id, message);
    const result = await emailService.send({ to: recipient.email, subject, text: message });
    await eventRepository.create({
      applicationId: application.id, opportunityId: application.opportunityId,
      actorId, type: "email_" + result.status
    });
  }

  async function create(user, data) {
    const opportunity = await getOpportunity(data.opportunityId);
    if (opportunity.status === "deleted") fail("Opportunity not found", 404);
    // Duplicate check also lives in the repository to prevent concurrent duplicates.
    if (await applicationRepository.findByStudentAndOpportunity(user.id, opportunity.id)) {
      fail("You have already applied", 409);
    }
    const owner = await userRepository.findById(opportunity.companyId);
    if (!isAvailable(opportunity, owner, requireApproval)) fail("Opportunity is not available", 409);

    const skills = await skillRepository.getStudentSkills(user.id);
    const application = await applicationRepository.create({
      studentId: user.id, opportunityId: opportunity.id,
      match: calculateMatch(opportunity.skills, skills.map(skill => skill.name)).percent
    });
    await recordEvent(application, user.id, "submitted");
    await notify(owner, user.name + " applied for " + opportunity.title + ".",
      "New Skill Bridge application", application, user.id);
    return { id: application.id, status: application.status };
  }

  async function getMy(userId) {
    const applications = await applicationRepository.findByStudentId(userId);
    return Promise.all(applications.sort((a, b) => b.id - a.id).map(async item => {
      const opportunity = await opportunityRepository.findById(item.opportunityId);
      const company = opportunity && await userRepository.findById(opportunity.companyId);
      return {
        id: item.id,
        opportunity: {
          id: item.opportunityId, title: opportunity?.title || "Removed opportunity",
          company: company?.organization || company?.name || ""
        },
        date: item.date, status: item.status
      };
    }));
  }

  async function formatApplicant(application) {
    const opportunity = await opportunityRepository.findById(application.opportunityId);
    const student = await userRepository.findById(application.studentId);
    const skills = await skillRepository.getStudentSkills(application.studentId);
    return {
      id: application.id,
      student: {
        id: application.studentId, name: student?.name || "",
        university: student?.organization || "", major: student?.major || "",
        skills: skills.map(skill => skill.name)
      },
      opportunity: { id: application.opportunityId, title: opportunity?.title || "Removed opportunity" },
      match: application.match, date: application.date, status: application.status
    };
  }

  async function getAll(query, user) {
    let applications;
    if (query.opportunityId !== undefined) {
      const id = positiveId(query.opportunityId, "opportunityId");
      const opportunity = await getOpportunity(id);
      checkOwner(opportunity, user);
      applications = await applicationRepository.findByOpportunityId(id);
    } else {
      applications = await applicationRepository.findAll();
    }
    const results = [];
    for (const application of applications.sort((a, b) => b.id - a.id)) {
      const opportunity = await opportunityRepository.findById(application.opportunityId);
      if (user.role !== "admin" && opportunity?.companyId !== user.id) continue;
      results.push(await formatApplicant(application));
    }
    return results;
  }

  async function updateStatus(id, user, status) {
    const application = await applicationRepository.findById(positiveId(id, "application ID"));
    if (!application) fail("Application not found", 404);
    const opportunity = await getOpportunity(application.opportunityId);
    checkOwner(opportunity, user);
    if (opportunity.status === "deleted") fail("Opportunity has been deleted", 409);
    const updated = await applicationRepository.updateStatus(application.id, status);
    if (!updated) fail("Application not found", 404);
    if (updated.changed) {
      await recordEvent(updated.application, user.id, status);
      const student = await userRepository.findById(application.studentId);
      await notify(student, "Your application for " + opportunity.title + " was " + status + ".",
        "Skill Bridge application update", updated.application, user.id);
    }
    return formatApplicant(updated.application);
  }

  return { create, getMy, getAll, updateStatus };
}
module.exports = createApplicationService;
