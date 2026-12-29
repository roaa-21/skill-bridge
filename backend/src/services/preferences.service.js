const defaults = { theme: "system", notificationsEnabled: true, defaultSort: "latest" };
class PreferencesService {
  constructor(repository) { this.repository = repository; }
  format(row) {
    return { theme: row?.theme ?? defaults.theme, notificationsEnabled: row?.notificationsEnabled ?? defaults.notificationsEnabled,
      defaultSort: row?.defaultSort ?? defaults.defaultSort };
  }
  async get(userId) { return this.format(await this.repository.findByUserId(userId)); }
  async update(userId, data) { return this.format(await this.repository.upsert(userId, data)); }
}
module.exports = PreferencesService;
