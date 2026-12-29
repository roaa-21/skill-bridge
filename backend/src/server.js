require("dotenv").config();

const userRepository = require("./repositories/user.repository");
const bootstrapAdmin = require("./services/admin-bootstrap.service");

async function start() {
  const app = require("./app");
  await bootstrapAdmin(userRepository);
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  const host = process.env.HOST || "127.0.0.1";
  const server = app.listen(port, host);
  server.on("listening", () => console.log("Server running on " + host + ":" + port));
  server.on("error", error => {
    console.error("Server failed:", error.code || error.message);
    process.exitCode = 1;
  });
}
start().catch(error => {
  console.error("Startup failed:", error.message);
  process.exitCode = 1;
});
