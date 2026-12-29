class ApplicationEventRepository {
  constructor(model) { this.model = model; }
  async create(data) { return this.model.create(data); }
  async findByApplicationId(applicationId) { return this.model.find({ applicationId }).sort({ createdAt: 1 }).lean(); }
}
module.exports = ApplicationEventRepository;
