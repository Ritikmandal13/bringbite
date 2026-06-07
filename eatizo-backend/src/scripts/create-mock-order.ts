import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = 'test_restaurant@bringbite.com';
  
  // 1. Get test restaurant
  const restaurant = await prisma.restaurants.findUnique({
    where: { email },
  });

  if (!restaurant) {
    console.error(`❌ Restaurant ${email} not found. Please run get-test-restaurant first!`);
    return;
  }

  // 2. Find or create category
  let category = await prisma.categories.findFirst();
  if (!category) {
    category = await prisma.categories.create({
      data: {
        name: 'Burgers',
        slug: 'burgers',
        description: 'Delicious burgers',
      }
    });
  }

  // 3. Find or create menu item
  let menuItem = await prisma.menu_items.findFirst({
    where: { restaurantId: restaurant.id }
  });
  if (!menuItem) {
    menuItem = await prisma.menu_items.create({
      data: {
        id: crypto.randomUUID(),
        restaurantId: restaurant.id,
        categoryId: category.id,
        name: 'Veg Cheese Burger',
        description: 'Loaded with cheese and veggie patty',
        price: 120.0,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd',
        veg: true,
        available: true,
        status: 'APPROVED',
      }
    });
  }

  // 4. Create or get delivery partner (Rider) to mock assignment
  let rider = await prisma.delivery_partners.findFirst();
  if (!rider) {
    rider = await prisma.delivery_partners.create({
      data: {
        id: crypto.randomUUID(),
        email: 'test_rider@bringbite.com',
        password: 'hashedpassword',
        fullName: 'Ramesh Kumar',
        phone: '9988776655',
        vehicleNumber: 'MH-14-AA-1234',
        vehicleType: 'BIKE',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
        status: 'APPROVED',
      }
    });
  }

  // 5. Create Mock Pending Order
  const orderNumber = `OD-${Date.now().toString().slice(-6)}`;
  const orderId = crypto.randomUUID();
  const subtotal = menuItem.price * 2;
  const deliveryCharge = 40;
  const tax = subtotal * 0.05;
  const totalAmount = subtotal + deliveryCharge + tax;

  const order = await prisma.orders.create({
    data: {
      id: orderId,
      orderNumber,
      restaurantId: restaurant.id,
      customerName: 'Aarav Sharma',
      customerPhone: '9876500000',
      deliveryAddress: 'Flat 402, Sunshine Apartments, Sector 12, Wardha',
      subtotal,
      deliveryCharge,
      tax,
      totalAmount,
      paymentMethod: 'CASH',
      paymentStatus: 'PENDING',
      status: 'PENDING',
      deliveryStatus: 'ASSIGNED', // Mock rider assignment directly for testing!
      deliveryPartnerId: rider.id,
      order_items: {
        create: [
          {
            id: crypto.randomUUID(),
            menuItemId: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: 2,
            subtotal,
          }
        ]
      }
    },
    include: {
      order_items: true,
      delivery_partner: true,
    }
  });

  console.log(`\n✅ Mock Order Created Successfully!`);
  console.log(`-----------------------------------------`);
  console.log(`📦 Order ID: ${order.id}`);
  console.log(`🔢 Order Number: ${order.orderNumber}`);
  console.log(`👤 Customer: ${order.customerName}`);
  console.log(`🍔 Item: 2x ${menuItem.name}`);
  console.log(`🛵 Rider Assigned: ${rider.fullName} (${rider.vehicleNumber})`);
  console.log(`💰 Total Amount: ₹${order.totalAmount}`);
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
