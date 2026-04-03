const prisma = require('./src/utils/prisma');

async function test() {
  try {
    console.log("Testing Prisma Connection...");
    const user = await prisma.user.findUnique({
      where: { phone: '+915353563333' }
    });
    console.log("Success! User:", user);
  } catch (e) {
    console.error("Prisma Error:", e.name, e.message);
    require('fs').writeFileSync('find-error.txt', JSON.stringify(e, Object.getOwnPropertyNames(e), 2));
  } finally {
    process.exit(0);
  }
}
test();
