const { calculateMatch } = require("./matching.service");

function createOpportunityService(
  opportunityRepository,
  userRepository,
  skillRepository
) {
  function fail(message, status) {
    throw Object.assign(new Error(message), { status });
  }

  async function findOpportunity(id) {
    if (!/^[1-9]\d*$/.test(String(id)) ||
        !Number.isSafeInteger(Number(id))) {
      fail("Invalid opportunity ID", 400);
    }

    const opportunity = await opportunityRepository.findById(id);

    if (!opportunity) {
      fail("Opportunity not found", 404);
    }

    return opportunity;
  }

  function checkOwner(opportunity, user) {
    if (
      user.role !== "admin" &&
      opportunity.companyId !== user.id
    ) {
      fail("Access denied", 403);
    }
  }

  async function formatSummary(opportunity) {
    const company = await userRepository.findById(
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

  async function formatDetail(opportunity, user) {
    const result = {
      ...(await formatSummary(opportunity)),
      description: opportunity.description,
      requirements: opportunity.requirements
    };

    if (user?.role === "student") {
      const skills = await skillRepository.getStudentSkills(user.id);

      result.match = calculateMatch(
        opportunity.skills,
        skills.map(skill => skill.name)
      );

      // Will be connected to the Applications module.
      result.hasApplied = false;
    }

    return result;
  }

  function readText(value, fallback = "") {
    if (value === undefined) return fallback;

    if (typeof value !== "string") {
      fail("Invalid query parameter", 400);
    }

    return value.trim();
  }

  function readNumber(value, fallback) {
    if (value === undefined) return fallback;

    if (typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value))) {
      fail("Invalid pagination parameter", 400);
    }

    return Number(value);
  }

  function latestFirst(a, b) {
    return b.createdAt.localeCompare(a.createdAt) || b.id - a.id;
  }

  async function getAll(query, user) {
    const search = readText(query.search).toLowerCase();
    const major = readText(query.major).toLowerCase();
    const sort = readText(query.sort, "latest");

    const page = readNumber(query.page, 1);
    const limit = readNumber(query.limit, 9);

    if (limit > 100 || !["latest", "match"].includes(sort)) {
      fail("Invalid search options", 400);
    }

    const today = new Date().toISOString().slice(0, 10);

    let opportunities = await opportunityRepository.findAll();

    opportunities = opportunities.filter(
      opportunity =>
        opportunity.status === "open" &&
        opportunity.deadline >= today
    );

    if (major && major !== "all") {
      opportunities = opportunities.filter(
        opportunity => opportunity.major.toLowerCase() === major
      );
    }

    const isStudent = user?.role === "student";

    const studentSkills = isStudent
      ? (await skillRepository.getStudentSkills(user.id))
          .map(skill => skill.name)
      : [];

    const results = [];

    for (const opportunity of opportunities) {
      const item = await formatSummary(opportunity);

      const searchableText = [
        item.title,
        item.company,
        ...item.skills
      ].join(" ").toLowerCase();

      if (search && !searchableText.includes(search)) {
        continue;
      }

      if (isStudent) {
        item.match = calculateMatch(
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
        (a, b) => b.item.match - a.item.match || latestFirst(a, b)
      );
    } else {
      results.sort(latestFirst);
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

  async function getById(id, user) {
    const opportunity = await findOpportunity(id);

    return formatDetail(opportunity, user);
  }

  async function getMine(userId) {
    const opportunities =
      await opportunityRepository.findByCompanyId(userId);

    return Promise.all(
      opportunities.sort(latestFirst).map(formatSummary)
    );
  }

  async function create(user, data) {
    const opportunity = await opportunityRepository.create({
      ...data,
      companyId: user.id
    });

    return formatDetail(opportunity);
  }

  async function update(id, user, data) {
    const opportunity = await findOpportunity(id);

    checkOwner(opportunity, user);

    const updated = await opportunityRepository.updateById(
      id,
      data
    );

    return formatDetail(updated);
  }

  async function close(id, user) {
    const opportunity = await findOpportunity(id);

    checkOwner(opportunity, user);

    const closed = await opportunityRepository.closeById(id);

    return formatDetail(closed);
  }

  return {
    getAll,
    getById,
    getMine,
    create,
    update,
    close
  };
}

module.exports = createOpportunityService;