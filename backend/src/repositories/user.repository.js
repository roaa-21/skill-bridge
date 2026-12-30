const profiles = { studentProfile: true, companyProfile: true };

// Keep the flat account shape used by the services.
function toUser(row) {
  if (!row) return null;

  const { studentProfile, companyProfile, role, ...account } = row;
  return {
    ...account,
    role: role.toLowerCase(),
    status: companyProfile?.approvalStatus.toLowerCase(),
    createdAt: account.createdAt.toISOString(),
    organization: studentProfile?.university ?? companyProfile?.name,
    major: studentProfile?.major,
    bio: studentProfile?.bio,
    portfolio: studentProfile?.portfolio,
    description: companyProfile?.description,
    city: companyProfile?.city,
    website: companyProfile?.website
  };
}

class UserRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async findByEmail(email) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: profiles
    });
    return toUser(user);
  }

  async findById(id) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: profiles
    });
    return toUser(user);
  }

  // Without the profiles: one query, used to authenticate every request.
  async findAccountById(id) {
    const userId = Number(id);
    if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) return null;
    return toUser(await this.prisma.user.findUnique({ where: { id: userId } }));
  }

  async create({ name, email, role, passwordHash, organization }) {
    const data = { name, email: email.toLowerCase(), role: role.toUpperCase(), passwordHash };

    // Prisma commits a nested create as a single transaction.
    if (data.role === "STUDENT") {
      data.studentProfile = { create: { university: organization } };
    } else if (data.role === "COMPANY") {
      data.companyProfile = { create: { name: organization } };
    }

    try {
      const user = await this.prisma.user.create({ data, include: profiles });
      return toUser(user);
    } catch (error) {
      if (error.code === "P2002") {
        throw Object.assign(new Error("Email already exists"), { code: "EMAIL_EXISTS" });
      }
      throw error;
    }
  }

  async findAll() {
    return (await this.prisma.user.findMany({ include: profiles })).map(toUser);
  }
  async setCompanyStatus(id, status) {
    if (id > 2147483647) return null;
    const user = await this.findById(id);
    if (!user || user.role !== "company") return null;
    return this.updateProfile(id, { companyProfile: { update: { approvalStatus: status.toUpperCase() } } });
  }
  async setActive(id, active) {
    if (id > 2147483647) return null;
    return this.updateProfile(id, { active });
  }
  async updateById(id, data) {
    const user = await this.findById(id);
    if (!user) return null;
    if (user.role === "student") return this.updateStudent(Number(id), {...data, university: data.organization });
    if (user.role === "company") return this.updateCompany(Number(id), {...data, name: data.organization });
    return null;
  }
  async updateStudent(id, { name, university, major, bio, portfolio }) {
    return await this.updateProfile(id, {
      name,
      studentProfile: { update: { university, major, bio, portfolio } }
    });
  }

  async updateCompany(id, { name, description, city, website }) {
    return await this.updateProfile(id, {
      companyProfile: { update: { name, description, city, website } }
    });
  }

  async updateProfile(id, data) {
    try {
      const user = await this.prisma.user.update({
        where: { id }, data, include: profiles
      });
      return toUser(user);
    } catch (error) {
      // The services already return the appropriate 404 for a missing profile.
      if (error.code === "P2025") return null;
      throw error;
    }
  }
}

module.exports = UserRepository;
