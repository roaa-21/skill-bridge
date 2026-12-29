class UserPreferenceRepository {
  constructor(model) {
    this.model = model;
  }

  async findByUserId(userId) {
    return await this.model.findOne({ userId }).lean();
  }

  async upsert(userId, preferences) {
    return await this.model.findOneAndUpdate(
      { userId },
      { $set: preferences },
      { upsert: true, returnDocument: "after", runValidators: true }
    ).lean();
  }
}

module.exports = UserPreferenceRepository;
