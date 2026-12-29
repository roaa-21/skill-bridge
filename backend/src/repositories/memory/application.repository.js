const applications = [];
let nextId = 1;

async function findAll() { return [...applications]; }
async function findById(id) {
  return applications.find(item => item.id === Number(id)) || null;
}
async function findByStudentId(id) {
  return applications.filter(item => item.studentId === Number(id));
}
async function findByOpportunityId(id) {
  return applications.filter(item => item.opportunityId === Number(id));
}
async function findByStudentAndOpportunity(studentId, opportunityId) {
  return applications.find(item => item.studentId === Number(studentId) &&
    item.opportunityId === Number(opportunityId)) || null;
}
async function create(data) {
  if (applications.some(item => item.studentId === data.studentId &&
      item.opportunityId === data.opportunityId)) {
    throw Object.assign(new Error("You have already applied"), { status: 409 });
  }
  const application = {
    id: nextId++, studentId: data.studentId, opportunityId: data.opportunityId,
    match: data.match, status: "pending", date: new Date().toISOString().slice(0, 10)
  };
  applications.push(application);
  return application;
}
async function updateStatus(id, status) {
  const application = applications.find(item => item.id === Number(id));
  if (!application) return null;
  if (application.status === status) return { application, changed: false };
  if (application.status !== "pending") {
    throw Object.assign(new Error("Application already processed"), { status: 409 });
  }
  application.status = status;
  return { application, changed: true };
}
async function updateStatuses(ids, status) {
  const rows = ids.map(id => applications.find(item => item.id === id));
  if (rows.some(a => !a)) throw Object.assign(new Error("Application not found"), { status: 404 });
  if (rows.some(a => a.status !== "pending" && a.status !== status)) throw Object.assign(new Error("Application already processed"), { status: 409 });
  return rows.map(application => {
    const changed = application.status !== status;
    application.status = status;
    return { application, changed };
  });
}
module.exports = { updateStatuses, findAll, findById, findByStudentId, findByOpportunityId,
  findByStudentAndOpportunity, create, updateStatus };
