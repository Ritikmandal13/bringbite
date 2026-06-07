import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'test_restaurant@bringbite.com';
  const plainPassword = 'Password123';
  
  // Find or create test restaurant
  let restaurant = await prisma.restaurants.findUnique({
    where: { email },
  });

  if (!restaurant) {
    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    restaurant = await prisma.restaurants.create({
      data: {
        email,
        password: hashedPassword,
        businessName: 'Test Burger Joint',
        ownerName: 'John Doe',
        phone: '9876543210',
        address: '123 Test Street, Foodie Lane',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        status: 'APPROVED',
        isActive: true,
        isEmailVerified: true,
        isPhoneVerified: true,
      },
    });
    console.log(`\n✅ Created new test restaurant!`);
  } else {
    console.log(`\nℹ️ Test restaurant already exists in database.`);
  }

  console.log(`\n-----------------------------------------`);
  console.log(`📧 Email: ${email}`);
  console.log(`🔑 Password: ${plainPassword}`);
  console.log(`🏢 Restaurant Name: ${restaurant.businessName}`);
  console.log(`-----------------------------------------\n`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
