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
    const applications = await this.applicationRepository.findDetails({ studentId: userId });
    return applications.map(({ id, opportunity, date, status }) => ({
      id,
      opportunity: { id: opportunity.id, title: opportunity.title, company: opportunity.company },
      date, status
    }));
  }

  formatApplicant({ id, student, opportunity, match, date, status }) {
    return {
      id,
      student: {
        id: student.id, name: student.name, university: student.university,
        major: student.major, skills: student.skills
      },
      opportunity: { id: opportunity.id, title: opportunity.title },
      match, date, status
    };
  }

  async getAll(query, user) {
    const filter = {};
    if (query.opportunityId !== undefined) {
      filter.opportunityId = positiveId(query.opportunityId, "opportunityId");
      this.checkOwner(await this.getOpportunity(filter.opportunityId), user);
    } else if (user.role !== "admin") {
      filter.companyId = user.id;
    }
    return (await this.applicationRepository.findDetails(filter)).map(this.formatApplicant);
  }

  async updateStatus(id, user, status) {
    return (await this.bulkUpdateStatus([positiveId(id, "application ID")], user, status))[0];
  }

  async bulkUpdateStatus(ids, user, status) {
    const applications = new Map((await this.applicationRepository.findDetails({ ids })).map(item => [item.id, item]));
    // Check every target before any mutation. The repository commits the batch atomically.
    for (const id of ids) {
      const application = applications.get(id);
      if (!application) fail("Application not found", 404);
      this.checkOwner(application.opportunity, user);
      if (application.opportunity.status === "deleted") fail("Opportunity has been deleted", 409);
    }
    const updates = await this.applicationRepository.updateStatuses(ids, status);
    for (const updated of updates) {
      if (!updated.changed) continue;
      const application = updated.application;
      await this.recordEvent(application, user.id, status);
      const { student, opportunity } = applications.get(application.id);
      await this.notify(student, "Your application for " + opportunity.title + " was " + status + ".",
        "Skill Bridge application update", application, user.id);
    }
    return updates.map(({ application }) => this.formatApplicant({ ...applications.get(application.id), ...application }));
  }
}
module.exports = ApplicationService;
