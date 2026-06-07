const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = 'rushikeshsawarkar14@gmail.com';
  const partner = await prisma.delivery_partners.findUnique({
    where: { email }
  });
  if (!partner) {
    console.log('No delivery partner found with email:', email);
  } else {
    console.log('Found delivery partner:', JSON.stringify(partner, null, 2));
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
