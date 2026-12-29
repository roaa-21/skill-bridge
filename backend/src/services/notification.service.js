const { fail, positiveId } = require("../utils/http");

class NotificationService {
  constructor(repository) {
    Object.assign(this, { repository });
  }

  publicNotification({ id, message, read, createdAt }) {
    return { id, message, read, createdAt };
  }
  async getAll(userId) {
    return (await this.repository.findByUserId(userId)).map(this.publicNotification.bind(this));
  }
  async markAsRead(id, userId) {
    const item = await this.repository.markAsRead((/^[a-f0-9]{24}$/i.test(String(id)) ? String(id) : positiveId(id, "notification ID")), userId);
    if (!item) fail("Notification not found", 404);
    return this.publicNotification(item);
  }
}
module.exports = NotificationService;
