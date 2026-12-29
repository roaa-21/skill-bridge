const { calculateMatch } = require("./matching.service");

function createOpportunityService(opportunityRepository, skillRepository) {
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

  function formatSummary(opportunity) {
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

  async function formatDetail(opportunity, user) {
    const result = {
      ...formatSummary(opportunity),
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

  async function getAll(query, user) {
    const search = readText(query.search);
    const major = readText(query.major);
    const sort = readText(query.sort, "latest");

    const page = readNumber(query.page, 1);
    const limit = readNumber(query.limit, 9);

    if (limit > 100 || !["latest", "match"].includes(sort)) {
      fail("Invalid search options", 400);
    }

    const studentId = user?.role === "student" ? user.id : null;
    const { items, total } = await opportunityRepository.findPage({
      search, major, sort, page, limit, studentId
    });

    return {
      items: items.map(item => {
        const summary = formatSummary(item);
        if (studentId) summary.match = item.match;
        return summary;
      }),
      page,
      totalPages: Math.ceil(total / limit),
      total
    };
  }

  async function getById(id, user) {
    const opportunity = await findOpportunity(id);

    return await formatDetail(opportunity, user);
  }

  async function getMine(userId) {
    const opportunities =
      await opportunityRepository.findByCompanyId(userId);

    return opportunities.map(formatSummary);
  }

  async function create(user, data) {
    const opportunity = await opportunityRepository.create({
      ...data,
      companyId: user.id
    });

    return await formatDetail(opportunity);
  }

  async function update(id, user, data) {
    const opportunity = await findOpportunity(id);

    checkOwner(opportunity, user);

    const updated = await opportunityRepository.updateById(
      id,
      data
    );

    return await formatDetail(updated);
  }

  async function close(id, user) {
    const opportunity = await findOpportunity(id);

    checkOwner(opportunity, user);

    const closed = await opportunityRepository.closeById(id);

    return await formatDetail(closed);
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
