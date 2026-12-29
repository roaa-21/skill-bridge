const includeDetails = {
  company: { select: { name: true, companyProfile: { select: { name: true } } } },
  skills: { orderBy: { position: "asc" }, select: { label: true } }
};

function toOpportunity(row) {
  if (!row) return null;
  return {
    ...row,
    company: row.company.companyProfile?.name || row.company.name || "",
    skills: row.skills.map(skill => skill.label),
    deadline: row.deadline.toISOString().slice(0, 10),
    createdAt: row.createdAt.toISOString(),
    status: row.status.toLowerCase()
  };
}

async function postingData(tx, data) {
  const { skills, deadline, ...fields } = data;
  let links = [];

  if (skills.length) {
    await tx.skill.createMany({
      data: skills.map(name => ({ name })),
      skipDuplicates: true
    });
    // Let PostgreSQL pair each label with its skill, because citext and
    // JavaScript lower-case a few letters differently.
    links = await tx.$queryRaw`
      SELECT s.id AS "skillId", l.label, (l.position - 1)::int AS position
      FROM unnest(${skills}::text[]) WITH ORDINALITY AS l(label, position)
      JOIN "Skill" s ON s.name = l.label::citext
    `;
  }

  return { ...fields, deadline: new Date(deadline), skills: { create: links } };
}

class OpportunityRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findAll() {
    const rows = await this.prisma.opportunity.findMany({
      where: { status: { not: "DELETED" } }, include: includeDetails
    });
    return rows.map(toOpportunity);
  }

  async findById(id) {
    if (!Number.isInteger(Number(id)) || Number(id) < 1 || Number(id) > 2147483647) return null;

    const row = await this.prisma.opportunity.findUnique({
      where: { id: Number(id) },
      include: includeDetails
    });
    return toOpportunity(row);
  }

  async findByCompanyId(companyId) {
    const rows = await this.prisma.opportunity.findMany({
      where: { companyId, status: { not: "DELETED" } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: includeDetails
    });
    return rows.map(toOpportunity);
  }

  async findPage({ search, major, sort, page, limit, studentId }) {
    // PostgreSQL text cannot contain NUL, so nothing can match it.
    if (search.includes("\0") || major.includes("\0")) return { items: [], total: 0 };

    const today = new Date().toISOString().slice(0, 10);
    const majorFilter = major.toLowerCase() === "all" ? "" : major;
    const rankByMatch = sort === "match" && studentId !== null;
    const offset = Math.min((page - 1) * limit, Number.MAX_SAFE_INTEGER);

    // Keep search literal across title, company and ordered skill labels.
    // PostgreSQL lower-cases both sides, so every letter compares the same way.
    // Count distinct skills for matching, even if a posting repeats a label,
    // and round exactly like Math.round in matching.service.js.
    const [result] = await this.prisma.$queryRaw`
      WITH listings AS (
        SELECT o.id, o.title, o.city, o.duration, o.deadline, o.major,
               o."createdAt", lower(o.status::text) AS status,
               COALESCE(NULLIF(c.name, ''), u.name) AS company,
               COALESCE(array_agg(os.label ORDER BY os.position)
                 FILTER (WHERE os.label IS NOT NULL), ARRAY[]::text[]) AS skills,
               COALESCE(floor(count(DISTINCT ss."skillId")::float8 /
                 NULLIF(count(DISTINCT os."skillId"), 0) * 100 + 0.5), 0)::int AS match
        FROM "Opportunity" o
        JOIN "User" u ON u.id = o."companyId"
        LEFT JOIN "CompanyProfile" c ON c."userId" = u.id
        LEFT JOIN "OpportunitySkill" os ON os."opportunityId" = o.id
        LEFT JOIN "StudentSkill" ss ON ss."skillId" = os."skillId"
          AND ss."studentId" = ${studentId}::int
        WHERE o.status = 'OPEN' AND o.deadline >= ${today}::date
          AND (${majorFilter} = '' OR lower(o.major) = lower(${majorFilter}::text))
        GROUP BY o.id, u.name, c.name
      ), filtered AS (
        SELECT * FROM listings
        WHERE strpos(lower(concat_ws(' ', title, company, array_to_string(skills, ' '))),
                     lower(${search}::text)) > 0
      ), requested_page AS (
        SELECT * FROM filtered
        ORDER BY CASE WHEN ${rankByMatch} THEN match END DESC, "createdAt" DESC, id DESC
        LIMIT ${limit} OFFSET ${offset}
      )
      SELECT count(*)::int AS total,
             COALESCE((SELECT json_agg(p) FROM requested_page p), '[]'::json) AS items
      FROM filtered
    `;
    return result;
  }

  async create(data) {
    return await this.prisma.$transaction(async tx => {
      const row = await tx.opportunity.create({
        data: await postingData(tx, data),
        include: includeDetails
      });
      return toOpportunity(row);
    });
  }

  async updateById(id, data) {
    return await this.prisma.$transaction(async tx => {
      const update = await postingData(tx, data);
      // Replace the links together with the posting, keeping shared skills.
      update.skills = { deleteMany: {}, create: update.skills.create };
      const row = await tx.opportunity.update({
        where: { id: Number(id), status: { not: "DELETED" } },
        data: update,
        include: includeDetails
      });
      return toOpportunity(row);
    });
  }

  async closeById(id) {
    const row = await this.prisma.opportunity.update({
      where: { id: Number(id), status: { not: "DELETED" } },
      data: { status: "CLOSED" },
      include: includeDetails
    });
    return toOpportunity(row);
  }

  async deleteById(id) {
    if (Number(id) > 2147483647) return false;
    const result = await this.prisma.opportunity.updateMany({ where: { id: Number(id), status: { not: "DELETED" } }, data: { status: "DELETED" } });
    return result.count === 1;
  }
}

module.exports = OpportunityRepository;
