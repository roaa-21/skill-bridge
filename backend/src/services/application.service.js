const { MatchingService } = require("./matching.service");
const { fail, positiveId } = require("../utils/http");
const { isAvailable } = require("../utils/opportunity-policy");

class ApplicationService {
  constructor({ applicationRepository, opportunityRepository, userRepository, skillRepository, notificationRepository, eventRepository, emailService, requireApproval = false, matchingService = new MatchingService(), preferenceRepository = null }) {
    Object.assign(this, { applicationRepository, opportunityRepository, userRepository, skillRepository, notificationRepository, eventRepository, emailService, requireApproval, matchingService, preferenceRepository });
  }

  async getOpportunity(id) {
    const opportunity = await this.opportunityRepository.findById(id);
    if (!opportunity) fail("Opportunity not found", 404);
    return opportunity;
  }

  checkOwner(opportunity, user) {
    if (user.role !== "admin" && opportunity.companyId !== user.id) fail("Access denied", 403);
  }

  async recordEvent(application, actorId, type) {
    await this.eventRepository.create({
      applicationId: application.id, opportunityId: application.opportunityId,
      actorId, type, status: application.status
    });
  }

  async notify(recipient, message, subject, application, actorId) {
    if (!recipient) return;
    const preferences = await this.preferenceRepository?.findByUserId(recipient.id);
    // Essential in-app status notifications remain visible; preference disables email alerts.
    await this.notificationRepository.create(recipient.id, message);
    const result = preferences?.notificationsEnabled === false ? { status: "suppressed" } :
      await this.emailService.send({ to: recipient.email, subject, text: message });
    await this.eventRepository.create({
      applicationId: application.id, opportunityId: application.opportunityId,
      actorId, type: "email_" + result.status
    });
  }

  async create(user, data) {
    const opportunity = await this.getOpportunity(data.opportunityId);
    if (opportunity.status === "deleted") fail("Opportunity not found", 404);
    // Duplicate check also lives in the repository to prevent concurrent duplicates.
    if (await this.applicationRepository.findByStudentAndOpportunity(user.id, opportunity.id)) {
      fail("You have already applied", 409);
    }
    const owner = await this.userRepository.findById(opportunity.companyId);
    if (!isAvailable(opportunity, owner, this.requireApproval)) fail("Opportunity is not available", 409);

    const skills = await this.skillRepository.getStudentSkills(user.id);
    const application = await this.applicationRepository.create({
      studentId: user.id, opportunityId: opportunity.id,
      match: this.matchingService.calculateMatch(opportunity.skills, skills.map(skill => skill.name)).percent
    });
    await this.recordEvent(application, user.id, "submitted");
    await this.notify(owner, user.name + " applied for " + opportunity.title + ".",
      "New Skill Bridge application", application, user.id);
    return { id: application.id, status: application.status };
  }

  async getMy(userId) {
    const applications = await this.applicationRepository.findByStudentId(userId);
    return Promise.all(applications.sort((a, b) => b.id - a.id).map(async item => {
      const opportunity = await this.opportunityRepository.findById(item.opportunityId);
      const company = opportunity && await this.userRepository.findById(opportunity.companyId);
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

  async formatApplicant(application) {
    const opportunity = await this.opportunityRepository.findById(application.opportunityId);
    const student = await this.userRepository.findById(application.studentId);
    const skills = await this.skillRepository.getStudentSkills(application.studentId);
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

  async getAll(query, user) {
    let applications;
    if (query.opportunityId !== undefined) {
      const id = positiveId(query.opportunityId, "opportunityId");
      const opportunity = await this.getOpportunity(id);
      this.checkOwner(opportunity, user);
      applications = await this.applicationRepository.findByOpportunityId(id);
    } else {
      applications = await this.applicationRepository.findAll();
    }
    const results = [];
    for (const application of applications.sort((a, b) => b.id - a.id)) {
      const opportunity = await this.opportunityRepository.findById(application.opportunityId);
      if (user.role !== "admin" && opportunity?.companyId !== user.id) continue;
      results.push(await this.formatApplicant(application));
    }
    return results;
  }

  async updateStatus(id, user, status) {
    return (await this.bulkUpdateStatus([positiveId(id, "application ID")], user, status))[0];
  }

  async bulkUpdateStatus(ids, user, status) {
    const opportunities = new Map();
    // Check every target before any mutation. The repository commits the batch atomically.
    for (const id of ids) {
      const application = await this.applicationRepository.findById(id);
      if (!application) fail("Application not found", 404);
      const opportunity = await this.getOpportunity(application.opportunityId);
      this.checkOwner(opportunity, user);
      if (opportunity.status === "deleted") fail("Opportunity has been deleted", 409);
      opportunities.set(id, opportunity);
    }
    const updates = await this.applicationRepository.updateStatuses(ids, status);
    for (const updated of updates) {
      if (!updated.changed) continue;
      const application = updated.application;
      await this.recordEvent(application, user.id, status);
      const student = await this.userRepository.findById(application.studentId);
      await this.notify(student, "Your application for " + opportunities.get(application.id).title + " was " + status + ".",
        "Skill Bridge application update", application, user.id);
    }
    return Promise.all(updates.map(updated => this.formatApplicant(updated.application)));
  }
}
module.exports = ApplicationService;
