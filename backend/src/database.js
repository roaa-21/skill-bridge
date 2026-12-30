const dns = require("node:dns");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const mongoose = require("mongoose");

// Opening a connection to the remote database takes 1 to 3 seconds, while a
// query takes about 0.1. So open a few at startup and keep them, instead of
// closing them after 10 idle seconds and opening new ones during requests.
const POOL_SIZE = 5;

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 10000,
  min: POOL_SIZE,
  max: POOL_SIZE,
  keepAlive: true
});
const prisma = new PrismaClient({
  adapter,
  // The defaults (2 s and 5 s) are too short for a remote database when many
  // requests write at the same time.
  transactionOptions: { maxWait: 10000, timeout: 20000 }
});

async function connectMongo() {
  const options = { serverSelectionTimeoutMS: 10000 };
  try {
    await mongoose.connect(process.env.MONGODB_URI, options);
  } catch (error) {
    // Some Node versions on Windows cannot look up mongodb+srv links with the
    // system DNS (nodejs/node#62748), so try once more with public DNS servers.
    if (error.syscall !== "querySrv") throw error;
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
    await mongoose.connect(process.env.MONGODB_URI, options);
  }
}

async function connectDatabases() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");

  try {
    await prisma.$connect();
    // A pool can start before it has opened a real connection.
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    throw new Error("PostgreSQL connection failed. Check DATABASE_URL and database access.");
  }
  // Fill the pool. A failure here is harmless: the pool connects again when needed.
  await Promise.allSettled(Array.from({ length: POOL_SIZE }, () => prisma.$queryRaw`SELECT 1`));

  try {
    await prisma.$queryRaw`SELECT "match", "createdAt" FROM "Application" LIMIT 0`;
    await prisma.$queryRaw`SELECT 'DELETED'::"OpportunityStatus"`;
  } catch {
    throw new Error("Database schema update required. Ask database owner to review the integration migration.");
  }

  try {
    await connectMongo();
    await Promise.all(mongoose.modelNames().map(name => mongoose.model(name).init()));
  } catch {
    throw new Error("MongoDB connection or index setup failed. Check MONGODB_URI and database access.");
  }
}

async function disconnectDatabases() {
  const results = await Promise.allSettled([prisma.$disconnect(), mongoose.disconnect()]);
  if (results.some(result => result.status === "rejected")) {
    console.error("Database shutdown failed.");
    process.exitCode = 1;
  }
}

module.exports = { prisma, connectDatabases, disconnectDatabases };
