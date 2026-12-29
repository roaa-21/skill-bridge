const bcrypt = require("bcryptjs");
const { z } = require("zod");

// Development only: optional administrator account, never a public registration route.
async function bootstrapAdmin(repository, env = process.env) {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = env.ADMIN_PASSWORD;
  if (!email && !password) return false;
  if (!email || !password || !z.string().email().safeParse(email).success ||
      password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw new Error("Set valid ADMIN_EMAIL and ADMIN_PASSWORD (12-72 bytes)");
  }
  const existing = await repository.findByEmail(email);
  if (existing) {
    if (existing.role !== "admin") throw new Error("Admin email already in use");
    return false;
  }
  await repository.create({
    name: "Administrator", email, role: "admin", organization: "Skill Bridge",
    passwordHash: await bcrypt.hash(password, 12)
  });
  return true;
}
module.exports = bootstrapAdmin;
