require("dotenv").config({ quiet: true });

const app = require("./app");
const { connectDatabases, disconnectDatabases } = require("./database");

const port = process.env.PORT || 5000;
let server;
let stopping = false;

async function shutdown() {
  if (stopping) return;
  stopping = true;
  if (server?.listening) {
    await new Promise(resolve => server.close(resolve));
  }
  await disconnectDatabases();
}

async function start() {
  try {
    await connectDatabases();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    await shutdown();
    return;
  }

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);

  server = app.listen(port, async error => {
    if (error) {
      console.error("HTTP server failed to start. Check PORT.");
      process.exitCode = 1;
      await shutdown();
      return;
    }
    console.log(`Server running on port ${port}`);
  });
}

start().catch(async () => {
  console.error("Server startup failed.");
  process.exitCode = 1;
  await shutdown();
});
