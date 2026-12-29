// Development-only substitute for the planned MongoDB ApplicationEvents collection.
const events = [];
let nextId = 1;
async function create(data) {
  const event = { ...data, id: nextId++, createdAt: new Date().toISOString() };
  events.push(event);
  return event;
}
async function findByApplicationId(id) {
  return events.filter(item => item.applicationId === Number(id));
}
module.exports = { create, findByApplicationId };
