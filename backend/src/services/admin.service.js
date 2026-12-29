const { fail, positiveId, pagination, optionalEnum } = require("../utils/http");

function createAdminService(userRepository, opportunityRepository) {
  function companyDto(user) {
    return { id: user.id, name: user.organization, email: user.email,
      status: user.status, createdAt: user.createdAt };
  }
  function userDto(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role,
      active: user.active, createdAt: user.createdAt };
  }
  async function getCompanies(query) {
    const status = optionalEnum(query.status, ["pending", "approved", "rejected"], "status");
    const users = await userRepository.findAll();
    return users.filter(user => user.role === "company" && (!status || user.status === status))
      .sort((a, b) => b.id - a.id).map(companyDto);
  }
  async function setCompanyStatus(id, status) {
    const user = await userRepository.setCompanyStatus(positiveId(id, "company ID"), status);
    if (!user) fail("Company not found", 404);
    return companyDto(user);
  }
  async function getUsers(query) {
    const { page, limit } = pagination(query);
    const role = optionalEnum(query.role, ["student", "company", "admin"], "role");
    const users = (await userRepository.findAll()).filter(user => !role || user.role === role);
    users.sort((a, b) => b.id - a.id);
    const total = users.length;
    return { items: users.slice((page - 1) * limit, page * limit).map(userDto),
      page, totalPages: Math.ceil(total / limit), total };
  }
  async function setActive(id, active) {
    const user = await userRepository.findById(positiveId(id, "user ID"));
    if (!user) fail("User not found", 404);
    if (user.role === "admin") fail("Administrator accounts cannot be modified here", 403);
    return userDto(await userRepository.setActive(user.id, active));
  }
  async function getOpportunities() {
    const items = await opportunityRepository.findAll();
    return Promise.all(items.sort((a, b) => b.id - a.id).map(async item => {
      const owner = await userRepository.findById(item.companyId);
      return { id: item.id, title: item.title, company: owner?.organization || owner?.name || "",
        city: item.city, skills: item.skills, duration: item.duration,
        deadline: item.deadline, major: item.major, status: item.status };
    }));
  }
  async function deleteOpportunity(id) {
    if (!(await opportunityRepository.deleteById(positiveId(id, "opportunity ID")))) {
      fail("Opportunity not found", 404);
    }
    return { message: "Opportunity deleted" };
  }
  return { getCompanies, setCompanyStatus, getUsers, setActive, getOpportunities, deleteOpportunity };
}
module.exports = createAdminService;
