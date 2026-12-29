const { MatchingService } = require("./matching.service");
const { canPublish, isAvailable } = require("../utils/opportunity-policy");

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

  async formatSummary(opportunity) {
    const company = await this.userRepository.findById(
      opportunity.companyId
    );

    return {
      id: opportunity.id,
      title: opportunity.title,
      company: company?.organization || company?.name || "",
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
      ...(await this.formatSummary(opportunity)),
      description: opportunity.description,
      requirements: opportunity.requirements
    };

    if (user?.role === "student") {
      const skills = await this.skillRepository.getStudentSkills(user.id);

      result.match = this.matchingService.calculateMatch(
        opportunity.skills,
        skills.map(skill => skill.name)
      );

      result.hasApplied = Boolean(
        await this.applicationRepository.findByStudentAndOpportunity(user.id, opportunity.id)
      );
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
    const search = this.readText(query.search).toLowerCase();
    const major = this.readText(query.major).toLowerCase();
    const preferences = user && this.preferenceRepository && await this.preferenceRepository.findByUserId(user.id);
    const sort = this.readText(query.sort, preferences?.defaultSort || "latest");

    const page = this.readNumber(query.page, 1);
    const limit = this.readNumber(query.limit, 9);

    if (limit > 100 || !["latest", "match"].includes(sort)) {
      this.fail("Invalid search options", 400);
    }

    let opportunities = await this.opportunityRepository.findAll();

    const available = [];
    for (const opportunity of opportunities) {
      const owner = await this.userRepository.findById(opportunity.companyId);
      if (isAvailable(opportunity, owner, this.requireApproval)) available.push(opportunity);
    }
    opportunities = available;

    if (major && major !== "all") {
      opportunities = opportunities.filter(
        opportunity => opportunity.major.toLowerCase() === major
      );
    }

    const isStudent = user?.role === "student";

    const studentSkills = isStudent
      ? (await this.skillRepository.getStudentSkills(user.id))
          .map(skill => skill.name)
      : [];

    const results = [];

    for (const opportunity of opportunities) {
      const item = await this.formatSummary(opportunity);

      const searchableText = [
        item.title,
        item.company,
        ...item.skills
      ].join(" ").toLowerCase();

      if (search && !searchableText.includes(search)) {
        continue;
      }

      if (isStudent) {
        item.match = this.matchingService.calculateMatch(
          opportunity.skills,
          studentSkills
        ).percent;
      }

      results.push({
        item,
        createdAt: opportunity.createdAt,
        id: opportunity.id
      });
    }

    if (sort === "match" && isStudent) {
      results.sort(
        (a, b) => b.item.match - a.item.match || this.latestFirst(a, b)
      );
    } else {
      results.sort(this.latestFirst.bind(this));
    }

    const total = results.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;

    return {
      items: results.slice(start, start + limit).map(row => row.item),
      page,
      totalPages,
      total
    };
  }

  async getById(id, user) {
    const opportunity = await this.findOpportunity(id);

    const owner = await this.userRepository.findById(opportunity.companyId);
    if (!canPublish(owner, this.requireApproval) && user?.id !== opportunity.companyId && user?.role !== "admin") {
      this.fail("Opportunity not found", 404);
    }
    return this.formatDetail(opportunity, user);
  }

  async getMine(userId) {
    const opportunities =
      await this.opportunityRepository.findByCompanyId(userId);

    return Promise.all(
      opportunities.sort(this.latestFirst.bind(this)).map(this.formatSummary.bind(this))
    );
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
