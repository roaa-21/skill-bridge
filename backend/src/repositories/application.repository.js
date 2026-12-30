const conflict = message => Object.assign(new Error(message), { status: 409 });
const validId = id => Number.isInteger(Number(id)) && Number(id) > 0 && Number(id) <= 2147483647;
const dto = row => row && ({
  id: row.id, studentId: row.studentId, opportunityId: row.opportunityId,
  match: row.match, status: row.status.toLowerCase(),
  date: row.createdAt ? row.createdAt.toISOString().slice(0, 10) : null
});
class ApplicationRepository {
  constructor(prisma) { this.prisma = prisma; }
  async findById(id) {
    return validId(id) ? dto(await this.prisma.application.findUnique({ where: { id: Number(id) } })) : null;
  }
  async findByStudentId(studentId) {
    return (await this.prisma.application.findMany({ where: { studentId } })).map(dto);
  }
  // Applications with their student and opportunity, newest first, in one query
  // (Prisma includes would need eight). An omitted filter is ignored.
  async findDetails({ ids = null, studentId = null, opportunityId = null, companyId = null } = {}) {
    const validIds = ids && ids.filter(validId);
    return this.prisma.$queryRaw`
      SELECT a.id, a."studentId", a."opportunityId", a.match, lower(a.status::text) AS status,
             to_char(a."createdAt", 'YYYY-MM-DD') AS date,
             json_build_object(
               'id', su.id, 'name', su.name, 'email', su.email,
               'university', sp.university, 'major', sp.major,
               'skills', ARRAY(SELECT s.name::text FROM "StudentSkill" ss JOIN "Skill" s ON s.id = ss."skillId"
                               WHERE ss."studentId" = a."studentId" ORDER BY ss.id)
             ) AS student,
             json_build_object(
               'id', o.id, 'title', o.title, 'status', lower(o.status::text), 'companyId', o."companyId",
               'company', COALESCE(NULLIF(cp.name, ''), cu.name)
             ) AS opportunity
      FROM "Application" a
      JOIN "StudentProfile" sp ON sp."userId" = a."studentId"
      JOIN "User" su ON su.id = a."studentId"
      JOIN "Opportunity" o ON o.id = a."opportunityId"
      JOIN "User" cu ON cu.id = o."companyId"
      LEFT JOIN "CompanyProfile" cp ON cp."userId" = o."companyId"
      WHERE (${validIds}::int[] IS NULL OR a.id = ANY(${validIds}::int[]))
        AND (${studentId}::int IS NULL OR a."studentId" = ${studentId}::int)
        AND (${opportunityId}::int IS NULL OR a."opportunityId" = ${opportunityId}::int)
        AND (${companyId}::int IS NULL OR o."companyId" = ${companyId}::int)
      ORDER BY a.id DESC
    `;
  }
  async countByStatus({ companyId } = {}) {
    const groups = await this.prisma.application.groupBy({
      by: ["status"], _count: { _all: true },
      where: companyId === undefined ? {} : { opportunity: { companyId } }
    });
    const counts = { pending: 0, accepted: 0, rejected: 0 };
    for (const group of groups) counts[group.status.toLowerCase()] = group._count._all;
    return counts;
  }
  async findByStudentAndOpportunity(studentId, opportunityId) {
    if (!validId(opportunityId)) return null;
    return dto(await this.prisma.application.findUnique({
      where: { studentId_opportunityId: { studentId, opportunityId } }
    }));
  }
  async create(data) {
    try {
      return await this.prisma.$transaction(async tx => {
        const rows = await tx.$queryRaw`SELECT status::text, deadline FROM "Opportunity" WHERE id = ${data.opportunityId} FOR UPDATE`;
        if (!rows.length || rows[0].status !== "OPEN" ||
            new Date(rows[0].deadline).toISOString().slice(0,10) < new Date().toISOString().slice(0,10)) {
          throw conflict("Opportunity is not available");
        }
        return dto(await tx.application.create({ data: { ...data, createdAt: new Date() } }));
      });
    } catch (error) {
      if (error.code === "P2002") throw conflict("You have already applied");
      throw error;
    }
  }
  async updateStatus(id, status) {
    const results = await this.updateStatuses([id], status);
    return results[0] || null;
  }
  async updateStatuses(ids, status) {
    return this.prisma.$transaction(async tx => {
      const results = [];
      for (const id of [...ids].sort((a,b) => a-b)) {
        const row = await tx.application.findUnique({ where: { id } });
        if (!row) throw Object.assign(new Error("Application not found"), { status: 404 });
        const target = status.toUpperCase();
        if (row.status === target) {
          results.push({ application: dto(row), changed: false });
          continue;
        }
        const changed = await tx.application.updateMany({
          where: { id, status: "PENDING" }, data: { status: target }
        });
        if (!changed.count) throw conflict("Application already processed");
        results.push({ application: dto(await tx.application.findUnique({ where: { id } })), changed: true });
      }
      return results;
    });
  }
}
module.exports = ApplicationRepository;
