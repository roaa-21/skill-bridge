const { MatchingService } = require("./matching.service");
const { canPublish } = require("../utils/opportunity-policy");

class OpportunityService {
  constructor(opportunityRepository, userRepository, skillRepository, applicationRepository, requireApproval = false, matchingService = new MatchingService(), preferenceRepository = null) {
    Object.assign(this, { opportunityRepository, userRepository, skillRepository, applicationRepository, requireApproval, matchingService, preferenceRepository });
  }

  fail(message, status) {
    throw Object.assign(new Error(message), { status });
  }

  async findOpportunity(id) {
    if (!/^[1-9]\d*$/.test(String(id)) ||
        !Number.isSafeInteger(Number(id))) {
      this.fail("Invalid opportunity ID", 400);
    }

    const opportunity = await this.opportunityRepository.findById(id);

    if (!opportunity || opportunity.status === "deleted") {
      this.fail("Opportunity not found", 404);
    }

    return opportunity;
  }

  checkOwner(opportunity, user) {
    if (
      user.role !== "admin" &&
      opportunity.companyId !== user.id
    ) {
      this.fail("Access denied", 403);
    }
  }

  formatSummary(opportunity) {
    return {
      id: opportunity.id,
      title: opportunity.title,
      company: opportunity.company,
      city: opportunity.city,
      skills: opportunity.skills,
      duration: opportunity.duration,
      deadline: opportunity.deadline,
      major: opportunity.major,
      status: opportunity.status
    };
  }

  async formatDetail(opportunity, user) {
    const result = {
      ...this.formatSummary(opportunity),
      description: opportunity.description,
      requirements: opportunity.requirements
    };

    if (user?.role === "student") {
      const [skills, application] = await Promise.all([
        this.skillRepository.getStudentSkills(user.id),
        this.applicationRepository.findByStudentAndOpportunity(user.id, opportunity.id)
      ]);

      result.match = this.matchingService.calculateMatch(
        opportunity.skills,
        skills.map(skill => skill.name)
      );

      result.hasApplied = Boolean(application);
    }

    return result;
  }

  readText(value, fallback = "") {
    if (value === undefined) return fallback;

    if (typeof value !== "string") {
      this.fail("Invalid query parameter", 400);
    }

    return value.trim();
  }

  readNumber(value, fallback) {
    if (value === undefined) return fallback;

    if (typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value))) {
      this.fail("Invalid pagination parameter", 400);
    }

    return Number(value);
  }

  latestFirst(a, b) {
    return b.createdAt.localeCompare(a.createdAt) || b.id - a.id;
  }

  async getAll(query, user) {
    const search = this.readText(query.search);
    const major = this.readText(query.major);
    const isStudent = user?.role === "student";

    const [preferences, skills] = await Promise.all([
      user && this.preferenceRepository?.findByUserId(user.id),
      isStudent ? this.skillRepository.getStudentSkills(user.id) : []
    ]);
    const sort = this.readText(query.sort, preferences?.defaultSort || "latest");

    const page = this.readNumber(query.page, 1);
    const limit = this.readNumber(query.limit, 9);

    if (limit > 100 || !["latest", "match"].includes(sort)) {
      this.fail("Invalid search options", 400);
    }

    // The match is calculated here, so sorting by it needs every row. Otherwise
    // the database returns only the requested page.
    const sortByMatch = sort === "match" && isStudent;
    const result = await this.opportunityRepository.findPage({
      search, major, page, limit: sortByMatch ? null : limit, requireApproval: this.requireApproval
    });
    const { total } = result;
    let { items } = result;

    if (isStudent) {
      const studentSkills = skills.map(skill => skill.name);
      items = items.map(item => ({
        ...item, match: this.matchingService.calculateMatch(item.skills, studentSkills).percent
      }));
    }

    if (sortByMatch) {
      // Rows arrive newest first and sort() is stable, so equal matches stay so.
      const start = (page - 1) * limit;
      items = items.sort((a, b) => b.match - a.match).slice(start, start + limit);
    }

    return { items, page, totalPages: Math.ceil(total / limit), total };
  }

  async getById(id, user) {
    const opportunity = await this.findOpportunity(id);

    if (!canPublish(opportunity.owner, this.requireApproval) && user?.id !== opportunity.companyId && user?.role !== "admin") {
      this.fail("Opportunity not found", 404);
    }
    return this.formatDetail(opportunity, user);
  }

  async getMine(userId) {
    const opportunities =
      await this.opportunityRepository.findByCompanyId(userId);

    return opportunities.sort(this.latestFirst).map(this.formatSummary);
  }

  async create(user, data) {
    const owner = await this.userRepository.findById(user.id);
    if (!canPublish(owner, this.requireApproval)) this.fail("Company is not allowed to publish", 403);
    const opportunity = await this.opportunityRepository.create({
      ...data,
      companyId: user.id
    });

    return this.formatDetail(opportunity);
  }

  async update(id, user, data) {
    const opportunity = await this.findOpportunity(id);

    this.checkOwner(opportunity, user);

    if (user.role !== "admin" &&
        !canPublish(await this.userRepository.findById(user.id), this.requireApproval)) {
      this.fail("Company is not allowed to publish", 403);
    }
    const updated = await this.opportunityRepository.updateById(
      id,
      data
    );

    return this.formatDetail(updated);
  }

  async deleteOpportunity(id, user) {
    const opportunity = await this.findOpportunity(id);
    this.checkOwner(opportunity, user);
    if (!await this.opportunityRepository.deleteById(opportunity.id)) this.fail("Opportunity not found", 404);
    return { message: "Opportunity deleted" };
  }
  async close(id, user) {
    const opportunity = await this.findOpportunity(id);

    this.checkOwner(opportunity, user);

    const closed = await this.opportunityRepository.closeById(id);

    return this.formatDetail(closed);
  }
}
module.exports = OpportunityService;
