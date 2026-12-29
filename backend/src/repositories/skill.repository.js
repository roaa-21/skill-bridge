class SkillRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async getAll() {
    return await this.prisma.skill.findMany({ orderBy: { id: "asc" } });
  }

  async getStudentSkills(studentId) {
    const links = await this.prisma.studentSkill.findMany({
      where: { studentId },
      orderBy: { id: "asc" },
      select: { skill: true }
    });
    return links.map(link => link.skill);
  }

  async addStudentSkill(studentId, name) {
    return await this.prisma.$transaction(async tx => {
      // The unique citext column lets concurrent additions share one skill.
      await tx.skill.createMany({ data: [{ name }], skipDuplicates: true });
      const skill = await tx.skill.findUniqueOrThrow({ where: { name } });
      const added = await tx.studentSkill.createMany({
        data: [{ studentId, skillId: skill.id }],
        skipDuplicates: true
      });
      return added.count === 1 ? skill : null;
    });
  }

  async removeStudentSkill(studentId, skillId) {
    if (Number(skillId) > 2147483647) return false;

    const result = await this.prisma.studentSkill.deleteMany({
      where: { studentId, skillId: Number(skillId) }
    });
    return result.count === 1;
  }
}

module.exports = SkillRepository;
