require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

console.log("Initializing Prisma...");
try {
  const prisma = new PrismaClient({ adapter });
  console.log("Prisma Initialized!");
  process.exit(0);
} catch (e) {
  console.error("Crash:", e);
  process.exit(1);
}
