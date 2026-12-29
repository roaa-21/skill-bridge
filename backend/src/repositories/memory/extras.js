const preferences = new Map();
const logs = [];
module.exports = {
  preferenceRepository: {
    async findByUserId(id) { return preferences.get(id) || null; },
    async upsert(id, data) { const row = {...preferences.get(id), ...data}; preferences.set(id, row); return row; }
  },
  activityLogRepository: { async create(row) { logs.push(row); return row; }, async findByUserId(id) { return logs.filter(r => r.userId === id); } }
};
