const { MatchingService } = require("./matching.service");
const { isAvailable } = require("../utils/opportunity-policy");

class DashboardService {
  constructor({ userRepository, opportunityRepository, applicationRepository, skillRepository, requireApproval = false, matchingService = new MatchingService() }) {
    Object.assign(this, { userRepository, opportunityRepository, applicationRepository, skillRepository, requireApproval, matchingService });
  }

  async getStats(user) {
    if (user.role === "student") {
      const [mine, available, studentSkills] = await Promise.all([
        this.applicationRepository.findByStudentId(user.id),
        this.opportunityRepository.findPage({ requireApproval: this.requireApproval }),
        this.skillRepository.getStudentSkills(user.id)
      ]);
      const skills = studentSkills.map(skill => skill.name);
      const matches = available.items.map(item => ({
        id: item.id, title: item.title,
        match: this.matchingService.calculateMatch(item.skills, skills).percent
      })).filter(item => item.match > 0);
      const applied = new Set(mine.map(item => item.opportunityId));
      return {
        applicationsSent: mine.length,
        accepted: mine.filter(item => item.status === "accepted").length,
        pending: mine.filter(item => item.status === "pending").length,
        matchingOpportunities: matches.length,
        recommended: matches.filter(item => !applied.has(item.id))
          .sort((a, b) => b.match - a.match || b.id - a.id).slice(0, 5)
      };
    }

    if (user.role === "company") {
      const [owned, counts] = await Promise.all([
        this.opportunityRepository.findByCompanyId(user.id),
        // Include historical applications even when an administrator deleted the opportunity.
        this.applicationRepository.countByStatus({ companyId: user.id })
      ]);
      return {
        publishedOpportunities: owned.filter(item => isAvailable(item, item.owner, this.requireApproval)).length,
        applicationsReceived: counts.pending + counts.accepted + counts.rejected,
        accepted: counts.accepted, pending: counts.pending
      };
    }

    const [users, opportunities, counts] = await Promise.all([
      this.userRepository.findAll(), this.opportunityRepository.findAll(),
      this.applicationRepository.countByStatus()
    ]);
    return {
      students: users.filter(item => item.role === "student").length,
      companies: users.filter(item => item.role === "company").length,
      opportunities: opportunities.length,
      applications: counts.pending + counts.accepted + counts.rejected,
      applicationsByStatus: counts
    };
  }
}
module.exports = DashboardService;
