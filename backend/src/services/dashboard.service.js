const { MatchingService } = require("./matching.service");
const { isAvailable } = require("../utils/opportunity-policy");

class DashboardService {
  constructor({ userRepository, opportunityRepository, applicationRepository, skillRepository, requireApproval = false, matchingService = new MatchingService() }) {
    Object.assign(this, { userRepository, opportunityRepository, applicationRepository, skillRepository, requireApproval, matchingService });
  }

  async getStats(user) {
    const [applications, opportunities] = await Promise.all([
      this.applicationRepository.findAll(), this.opportunityRepository.findAll()
    ]);
    const counts = items => ({
      pending: items.filter(item => item.status === "pending").length,
      accepted: items.filter(item => item.status === "accepted").length,
      rejected: items.filter(item => item.status === "rejected").length
    });

    if (user.role === "student") {
      const mine = applications.filter(item => item.studentId === user.id);
      const { pending, accepted } = counts(mine);
      const skills = (await this.skillRepository.getStudentSkills(user.id)).map(skill => skill.name);
      const matches = [];
      for (const opportunity of opportunities) {
        const owner = await this.userRepository.findById(opportunity.companyId);
        if (!isAvailable(opportunity, owner, this.requireApproval)) continue;
        const { percent } = this.matchingService.calculateMatch(opportunity.skills, skills);
        if (percent > 0) matches.push({ id: opportunity.id, title: opportunity.title, match: percent });
      }
      const applied = new Set(mine.map(item => item.opportunityId));
      return {
        applicationsSent: mine.length, accepted, pending,
        matchingOpportunities: matches.length,
        recommended: matches.filter(item => !applied.has(item.id))
          .sort((a, b) => b.match - a.match || b.id - a.id).slice(0, 5)
      };
    }

    if (user.role === "company") {
      const owned = opportunities.filter(item => item.companyId === user.id);
      // Include historical applications even when an administrator deleted the opportunity.
      const mine = [];
      for (const application of applications) {
        const opportunity = await this.opportunityRepository.findById(application.opportunityId);
        if (opportunity?.companyId === user.id) mine.push(application);
      }
      const { pending, accepted } = counts(mine);
      const owner = await this.userRepository.findById(user.id);
      return {
        publishedOpportunities: owned.filter(item => isAvailable(item, owner, this.requireApproval)).length,
        applicationsReceived: mine.length, accepted, pending
      };
    }

    const users = await this.userRepository.findAll();
    return {
      students: users.filter(item => item.role === "student").length,
      companies: users.filter(item => item.role === "company").length,
      opportunities: opportunities.length, applications: applications.length,
      applicationsByStatus: counts(applications)
    };
  }
}
module.exports = DashboardService;
