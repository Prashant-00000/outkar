const { Client } = require('pg');

const client = new Client({
  connectionString: process.env.DATABASE_URL || 'postgres://3bdf2e911f8259b97d8eb3817816e5e871895face1cd93e2ed01fcb2d8e3ff40:sk_lIskHQn_bjismEokbFLNr@db.prisma.io:5432/postgres?sslmode=require'
});

async function run() {
  try {
    await client.connect();
    console.log("Connected to PG successfully!");
    const res = await client.query('SELECT NOW()');
    console.log("Query Result:", res.rows[0]);
  } catch (e) {
    console.error("PG Connection Error:", e.message);
    require('fs').writeFileSync('pg-error.txt', e.message);
  } finally {
    await client.end();
  }
}
run();
