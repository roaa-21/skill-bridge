const { fail, positiveId, pagination, optionalEnum } = require("../utils/http");

class AdminService {
  constructor(userRepository, opportunityRepository) {
    Object.assign(this, { userRepository, opportunityRepository });
  }

  companyDto(user) {
    return { id: user.id, name: user.organization, email: user.email,
      status: user.status, createdAt: user.createdAt };
  }
  userDto(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role,
      active: user.active, createdAt: user.createdAt };
  }
  async getCompanies(query) {
    const status = optionalEnum(query.status, ["pending", "approved", "rejected"], "status");
    const users = await this.userRepository.findAll();
    return users.filter(user => user.role === "company" && (!status || user.status === status))
      .sort((a, b) => b.id - a.id).map(this.companyDto.bind(this));
  }
  async setCompanyStatus(id, status) {
    const user = await this.userRepository.setCompanyStatus(positiveId(id, "company ID"), status);
    if (!user) fail("Company not found", 404);
    return this.companyDto(user);
  }
  async getUsers(query) {
    const { page, limit } = pagination(query);
    const role = optionalEnum(query.role, ["student", "company", "admin"], "role");
    const users = (await this.userRepository.findAll()).filter(user => !role || user.role === role);
    users.sort((a, b) => b.id - a.id);
    const total = users.length;
    return { items: users.slice((page - 1) * limit, page * limit).map(this.userDto.bind(this)),
      page, totalPages: Math.ceil(total / limit), total };
  }
  async setActive(id, active) {
    const user = await this.userRepository.findById(positiveId(id, "user ID"));
    if (!user) fail("User not found", 404);
    if (user.role === "admin") fail("Administrator accounts cannot be modified here", 403);
    return this.userDto(await this.userRepository.setActive(user.id, active));
  }
  async getOpportunities() {
    const items = await this.opportunityRepository.findAll();
    return Promise.all(items.sort((a, b) => b.id - a.id).map(async item => {
      const owner = await this.userRepository.findById(item.companyId);
      return { id: item.id, title: item.title, company: owner?.organization || owner?.name || "",
        city: item.city, skills: item.skills, duration: item.duration,
        deadline: item.deadline, major: item.major, status: item.status };
    }));
  }
  async deleteOpportunity(id) {
    if (!(await this.opportunityRepository.deleteById(positiveId(id, "opportunity ID")))) {
      fail("Opportunity not found", 404);
    }
    return { message: "Opportunity deleted" };
  }
}
module.exports = AdminService;
