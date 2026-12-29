const { calculateMatch } = require("./matching.service");
const { isAvailable } = require("../utils/opportunity-policy");

function createDashboardService({ userRepository, opportunityRepository,
  applicationRepository, skillRepository, requireApproval = false }) {
  async function getStats(user) {
    const [applications, opportunities] = await Promise.all([
      applicationRepository.findAll(), opportunityRepository.findAll()
    ]);
    const counts = items => ({
      pending: items.filter(item => item.status === "pending").length,
      accepted: items.filter(item => item.status === "accepted").length,
      rejected: items.filter(item => item.status === "rejected").length
    });

    if (user.role === "student") {
      const mine = applications.filter(item => item.studentId === user.id);
      const { pending, accepted } = counts(mine);
      const skills = (await skillRepository.getStudentSkills(user.id)).map(skill => skill.name);
      const matches = [];
      for (const opportunity of opportunities) {
        const owner = await userRepository.findById(opportunity.companyId);
        if (!isAvailable(opportunity, owner, requireApproval)) continue;
        const { percent } = calculateMatch(opportunity.skills, skills);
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
        const opportunity = await opportunityRepository.findById(application.opportunityId);
        if (opportunity?.companyId === user.id) mine.push(application);
      }
      const { pending, accepted } = counts(mine);
      const owner = await userRepository.findById(user.id);
      return {
        publishedOpportunities: owned.filter(item => isAvailable(item, owner, requireApproval)).length,
        applicationsReceived: mine.length, accepted, pending
      };
    }

    const users = await userRepository.findAll();
    return {
      students: users.filter(item => item.role === "student").length,
      companies: users.filter(item => item.role === "company").length,
      opportunities: opportunities.length, applications: applications.length,
      applicationsByStatus: counts(applications)
    };
  }
  return { getStats };
}
module.exports = createDashboardService;
