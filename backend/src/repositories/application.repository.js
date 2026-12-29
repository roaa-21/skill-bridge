const conflict = message => Object.assign(new Error(message), { status: 409 });
const validId = id => Number.isInteger(Number(id)) && Number(id) > 0 && Number(id) <= 2147483647;
const dto = row => row && ({
  id: row.id, studentId: row.studentId, opportunityId: row.opportunityId,
  match: row.match, status: row.status.toLowerCase(),
  date: row.createdAt ? row.createdAt.toISOString().slice(0, 10) : null
});
class ApplicationRepository {
  constructor(prisma) { this.prisma = prisma; }
  async findAll() { return (await this.prisma.application.findMany()).map(dto); }
  async findById(id) {
    return validId(id) ? dto(await this.prisma.application.findUnique({ where: { id: Number(id) } })) : null;
  }
  async findByStudentId(studentId) {
    return (await this.prisma.application.findMany({ where: { studentId } })).map(dto);
  }
  async findByOpportunityId(opportunityId) {
    return (await this.prisma.application.findMany({ where: { opportunityId } })).map(dto);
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
