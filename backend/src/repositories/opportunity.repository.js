const opportunities = [];
let nextId = 1;

async function findAll() {
  return opportunities.filter(item => item.status !== "deleted");
}

async function findById(id) {
  return opportunities.find(
    opportunity => opportunity.id === Number(id)
  ) || null;
}

async function findByCompanyId(companyId) {
  return opportunities.filter(
    opportunity => opportunity.companyId === Number(companyId) && opportunity.status !== "deleted"
  );
}

async function create(data) {
  const opportunity = {
    ...data,
    id: nextId++,
    status: "open",
    createdAt: new Date().toISOString()
  };

  opportunities.push(opportunity);

  return opportunity;
}

async function updateById(id, data) {
  const opportunity = await findById(id);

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

  return opportunity;
}

async function closeById(id) {
  const opportunity = await findById(id);

  if (!opportunity) {
    return null;
  }

  opportunity.status = "closed";

  return opportunity;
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
  create,
  updateById,
  closeById,
  deleteById
};