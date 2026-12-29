require("dotenv").config({ quiet: true });
const createApp = require("./app");
const { persistentRepositories } = require("./repositories");
let database, server, stopping = false;
async function shutdown() {
  if (stopping) return;
  stopping = true;
  if (server?.listening) await new Promise(resolve => server.close(resolve));
  if (database) await database.disconnectDatabases();
}
async function start() {
  // The production/dev HTTP server never silently falls back to memory.
  if (!process.env.DATABASE_URL || !process.env.MONGODB_URI) throw Error("DATABASE_URL and MONGODB_URI are required");
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw Error("JWT_SECRET must contain at least 32 characters");
  database = require("./database");
  const repositories = persistentRepositories(database.prisma);
  const app = createApp(repositories, { persistent: true });
  await database.connectDatabases();
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("Invalid PORT");
  const host = process.env.HOST || "127.0.0.1";
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  server = app.listen(port, host, () => console.log("Server running on " + host + ":" + port));
  server.on("error", async () => {
    console.error("HTTP server failed to start. Check PORT.");
    process.exitCode = 1;
    await shutdown();
  });
}
start().catch(async error => {
  console.error("Startup failed:", error.message);
  process.exitCode = 1;
  await shutdown();
});
