const bcrypt = require("bcryptjs");
const { z } = require("zod");

// Development only: optional administrator account, never a public registration route.
class AdminBootstrapService {
  constructor(repository) { this.repository = repository; }
  async run(env = process.env) {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  if (!email && !password) return false;
  if (!email || !password || !z.string().email().safeParse(email).success ||
      password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Set valid ADMIN_EMAIL and ADMIN_PASSWORD (12-72 bytes)");
  }
  const existing = await this.repository.findByEmail(email);
  if (existing) {
    if (existing.role !== "admin") throw new Error("Admin email already in use");
    return false;
  }
  await this.repository.create({
    name: "Administrator", email, role: "admin", organization: "Skill Bridge",
    passwordHash: await bcrypt.hash(password, 12)
  });
  return true;
}
}
module.exports = (repository, env) => new AdminBootstrapService(repository).run(env);
module.exports.AdminBootstrapService = AdminBootstrapService;
