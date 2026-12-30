const users = require("./user.repository");
const { isAvailable } = require("../../utils/opportunity-policy");

const opportunities = [];
let nextId = 1;

const findRow = id => opportunities.find(item => item.id === Number(id)) || null;

// Add the company name and owner, like the PostgreSQL repository.
async function withOwner(opportunity) {
  if (!opportunity) return null;
  const owner = await users.findById(opportunity.companyId);
  return {
    ...opportunity,
    company: owner?.organization || owner?.name || "",
    owner: owner && { role: owner.role, active: owner.active, status: owner.status }
  };
}

async function findAll() {
  return Promise.all(opportunities.filter(item => item.status !== "deleted").map(withOwner));
}

async function findById(id) {
  return withOwner(findRow(id));
}

async function findByCompanyId(companyId) {
  return (await findAll()).filter(item => item.companyId === Number(companyId));
}

async function findPage({ search = "", major = "", page = 1, limit = null, requireApproval = false }) {
  const majorFilter = major.toLowerCase();
  const rows = (await findAll()).filter(item =>
    isAvailable(item, item.owner, requireApproval) &&
    (!majorFilter || majorFilter === "all" || item.major.toLowerCase() === majorFilter) &&
    [item.title, item.company, ...item.skills].join(" ").toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const start = limit === null ? 0 : (page - 1) * limit;
  return {
    total: rows.length,
    items: rows.slice(start, limit === null ? undefined : start + limit).map(item => ({
      id: item.id, title: item.title, company: item.company, city: item.city,
      skills: item.skills, duration: item.duration, deadline: item.deadline,
      major: item.major, status: item.status
    }))
  };
}

async function create(data) {
  const opportunity = {
    ...data,
    id: nextId++,
    status: "open",
    createdAt: new Date().toISOString()
  };

  opportunities.push(opportunity);

  return withOwner(opportunity);
}

async function updateById(id, data) {
  const opportunity = findRow(id);

  if (!opportunity) {
    return null;
  }

  const fields = [
    "title",
    "description",
    "skills",
    "requirements",
    "duration",
    "deadline",
    "major",
    "city"
  ];

  for (const field of fields) {
    if (Object.hasOwn(data, field)) {
      opportunity[field] = data[field];
    }
  }

  return withOwner(opportunity);
}

async function closeById(id) {
  const opportunity = findRow(id);

  if (!opportunity) {
    return null;
  }

  opportunity.status = "closed";

  return withOwner(opportunity);
}

async function deleteById(id) {
  // Soft deletion preserves the opportunity referenced by application history.
  const opportunity = opportunities.find(item => item.id === Number(id));
  if (!opportunity || opportunity.status === "deleted") return false;
  opportunity.status = "deleted";
  return true;
}

module.exports = {
  findAll,
  findById,
  findByCompanyId,
  findPage,
  create,
  updateById,
  closeById,
  deleteById
};