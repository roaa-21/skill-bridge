const { fail, positiveId } = require("../utils/http");

function createNotificationService(repository) {
  function publicNotification({ id, message, read, createdAt }) {
    return { id, message, read, createdAt };
  }
  async function getAll(userId) {
    return (await repository.findByUserId(userId)).map(publicNotification);
  }
  async function markAsRead(id, userId) {
    const item = await repository.markAsRead(positiveId(id, "notification ID"), userId);
    if (!item) fail("Notification not found", 404);
    return publicNotification(item);
  }
  return { getAll, markAsRead };
}
module.exports = createNotificationService;
