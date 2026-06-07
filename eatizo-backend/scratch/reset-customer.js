const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const email = 'sayali@gmail.com';
  const hashedPassword = await bcrypt.hash('password123', 10);
  await prisma.customers.update({
    where: { email },
    data: { password: hashedPassword }
  });
  console.log('Customer password successfully reset to password123!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
