const includeDetails = {
  company: { select: { name: true, role: true, active: true,
    companyProfile: { select: { name: true, approvalStatus: true } } } },
  skills: { orderBy: { position: "asc" }, select: { label: true } }
};

function toOpportunity(row) {
  if (!row) return null;
  return {
    ...row,
    company: row.company.companyProfile?.name || row.company.name || "",
    // What canPublish() needs, so callers do not load the owner again.
    owner: {
      role: row.company.role.toLowerCase(),
      active: row.company.active,
      status: row.company.companyProfile?.approvalStatus.toLowerCase()
    },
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

  // Published opportunities as list summaries, newest first. Everything is
  // loaded in one query; a null limit returns all rows (for sorting by match).
  async findPage({ search = "", major = "", page = 1, limit = null, requireApproval = false }) {
    // PostgreSQL text cannot contain NUL, so nothing can match it.
    if (search.includes("\0") || major.includes("\0")) return { items: [], total: 0 };

    const today = new Date().toISOString().slice(0, 10);
    const majorFilter = major.toLowerCase() === "all" ? "" : major;
    const offset = limit === null ? 0 : Math.min((page - 1) * limit, Number.MAX_SAFE_INTEGER);

    // The owner conditions are canPublish() from utils/opportunity-policy.js.
    // Search stays literal across title, company and ordered skill labels, and
    // PostgreSQL lower-cases both sides, so every letter compares the same way.
    const [result] = await this.prisma.$queryRaw`
      WITH listings AS (
        SELECT o.id, o.title, COALESCE(NULLIF(c.name, ''), u.name) AS company, o.city,
               ARRAY(SELECT os.label FROM "OpportunitySkill" os
                     WHERE os."opportunityId" = o.id ORDER BY os.position) AS skills,
               o.duration, o.deadline, o.major, lower(o.status::text) AS status,
               o."createdAt"
        FROM "Opportunity" o
        JOIN "User" u ON u.id = o."companyId"
        LEFT JOIN "CompanyProfile" c ON c."userId" = u.id
        WHERE o.status = 'OPEN' AND o.deadline >= ${today}::date
          AND u.active
          AND (u.role = 'ADMIN' OR (u.role = 'COMPANY'
            AND c."approvalStatus" IS DISTINCT FROM 'REJECTED'
            AND (NOT ${requireApproval}::boolean OR c."approvalStatus" = 'APPROVED')))
          AND (${majorFilter}::text = '' OR lower(o.major) = lower(${majorFilter}::text))
      ), filtered AS (
        SELECT * FROM listings
        WHERE strpos(lower(concat_ws(' ', title, company, array_to_string(skills, ' '))),
                     lower(${search}::text)) > 0
      ), requested_page AS (
        SELECT * FROM filtered
        ORDER BY "createdAt" DESC, id DESC
        LIMIT ${limit}::bigint OFFSET ${offset}::bigint
      )
      SELECT (SELECT count(*)::int FROM filtered) AS total,
             COALESCE(json_agg(json_build_object(
               'id', id, 'title', title, 'company', company, 'city', city,
               'skills', skills, 'duration', duration, 'deadline', deadline,
               'major', major, 'status', status
             ) ORDER BY "createdAt" DESC, id DESC), '[]'::json) AS items
      FROM requested_page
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
