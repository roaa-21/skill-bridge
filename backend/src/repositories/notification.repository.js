class NotificationRepository {
  constructor(model) {
    this.model = model;
  }

  async create({ userId, type, message, data }) {
    return await this.model.create({ userId, type, message, data });
  }

  async findByUserId(userId) {
    return await this.model.find({ userId }).sort({ createdAt: -1 }).lean();
  }

  async markRead(userId, id) {
    return await this.model.findOneAndUpdate(
      { _id: id, userId },
      { $set: { read: true } },
      { returnDocument: "after" }
    ).lean();
  }
}

module.exports = NotificationRepository;
