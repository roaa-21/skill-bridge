class NotificationRepository {
  constructor(model) {
    this.model = model;
  }

  toDto(row) {
    return row && { id: String(row._id), userId: row.userId, message: row.message, read: row.read, createdAt: row.createdAt.toISOString() };
  }
  async create(userId, message) {
    return this.toDto(await this.model.create({ userId, type: "application", message }));
  }

  async findByUserId(userId) {
    return (await this.model.find({ userId }).sort({ createdAt: -1 }).lean()).map(row => this.toDto(row));
  }

  async markAsRead(id, userId) {
    if (!/^[a-f0-9]{24}$/i.test(String(id))) return null;
    return this.toDto(await this.model.findOneAndUpdate(
      { _id: id, userId },
      { $set: { read: true } },
      { returnDocument: "after" }
    ).lean());
  }
}

module.exports = NotificationRepository;
