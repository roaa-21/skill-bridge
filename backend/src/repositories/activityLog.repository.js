class ActivityLogRepository {
  constructor(model) {
    this.model = model;
  }

  async create({ userId, action, details }) {
    return await this.model.create({ userId, action, details });
  }

  async findByUserId(userId) {
    return await this.model.find({ userId }).sort({ createdAt: -1 }).lean();
  }
}

module.exports = ActivityLogRepository;
