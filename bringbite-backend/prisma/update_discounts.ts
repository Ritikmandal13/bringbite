import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Updating menu items with discounts...');

  const items = await prisma.menu_items.findMany({
    take: 10
  });

  for (const item of items) {
    const discount = Math.floor(Math.random() * 30) + 10; // 10% to 40%
    const originalPrice = item.price;
    const newPrice = Math.round(originalPrice * (1 - discount / 100));

    await prisma.menu_items.update({
      where: { id: item.id },
      data: {
        discountPercentage: discount,
        originalPrice: originalPrice,
        price: newPrice,
        popular: true
      }
    });
    console.log(`Updated ${item.name}: ${originalPrice} -> ${newPrice} (${discount}%)`);
  }

  console.log('Done!');
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
