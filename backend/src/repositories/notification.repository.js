const notifications = [];
let nextId = 1;

async function create(userId, message) {
  const notification = {
    id: nextId++, userId: Number(userId), message,
    read: false, createdAt: new Date().toISOString()
  };
  notifications.push(notification);
  return notification;
}
async function findByUserId(userId) {
  return notifications.filter(item => item.userId === Number(userId))
    .sort((a, b) => b.id - a.id);
}
async function markAsRead(id, userId) {
  const notification = notifications.find(item =>
    item.id === Number(id) && item.userId === Number(userId));
  if (!notification) return null;
  notification.read = true;
  return notification;
}
module.exports = { create, findByUserId, markAsRead };
