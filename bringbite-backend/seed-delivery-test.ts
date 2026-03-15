import { PrismaClient, PaymentMethod, PaymentStatus, OrderStatus, DeliveryOrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding delivery test data...');

    // 1. Create a dummy restaurant if none exists
    const restaurant = await prisma.restaurant.upsert({
        where: { email: 'dummy-rest@bringbite.com' },
        update: {},
        create: {
            email: 'dummy-rest@bringbite.com',
            password: 'password123',
            businessName: 'The Dummy Kitchen',
            ownerName: 'Chef Dummy',
            phone: '9876543210',
            address: '123 Food Street, Tasty City',
            city: 'Gwalior',
            state: 'MP',
            pincode: '474001',
            status: 'APPROVED',
            isActive: true
        }
    });

    console.log('✅ Restaurant created:', restaurant.businessName);

    // 2. Create some Available Orders (Ready for Pickup)
    const ordersData = [
        {
            orderNumber: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
            restaurantId: restaurant.id,
            customerName: 'Rahul Sharma',
            customerPhone: '9988776655',
            deliveryAddress: 'H.No 45, Saket Nagar, Gwalior',
            subtotal: 450,
            deliveryCharge: 30,
            tax: 22.5,
            totalAmount: 502.5,
            deliveryEarningAmount: 40,
            paymentMethod: PaymentMethod.UPI,
            paymentStatus: PaymentStatus.COMPLETED,
            status: OrderStatus.READY,
            deliveryStatus: DeliveryOrderStatus.UNASSIGNED
        },
        {
            orderNumber: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
            restaurantId: restaurant.id,
            customerName: 'Priya Verma',
            customerPhone: '9911223344',
            deliveryAddress: 'Flat 201, City Center, Gwalior',
            subtotal: 280,
            deliveryCharge: 20,
            tax: 14,
            totalAmount: 314,
            deliveryEarningAmount: 35,
            paymentMethod: PaymentMethod.CASH,
            paymentStatus: PaymentStatus.PENDING,
            status: OrderStatus.READY,
            deliveryStatus: DeliveryOrderStatus.UNASSIGNED
        }
    ];

    for (const data of ordersData) {
        const order = await prisma.order.create({
            data: data
        });
        console.log('✅ Order created:', order.orderNumber);
    }

    console.log('✨ Seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
