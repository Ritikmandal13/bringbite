const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const email = 'rushikeshsawarkar14@gmail.com';
  const newPassword = 'password123';
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  
  const updated = await prisma.delivery_partners.update({
    where: { email },
    data: { password: hashedPassword }
  });
  
  console.log(`Successfully updated password for ${email} to "${newPassword}"!`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
