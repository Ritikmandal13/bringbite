require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
    try {
        console.log("Checking schema & enums...");
        const updateData = {
            status: 'PREPARING',
            deliveryStatus: 'UNASSIGNED',
            acceptedAt: new Date(),
            preparationTime: 30,
            prepEndsAt: new Date(Date.now() + 30 * 60 * 1000)
        };
        console.log("UpdateData:", updateData);
        const order = await prisma.orders.findFirst();
        if(!order) {
            console.log("No orders found");
            return;
        }
        console.log("Found order:", order.id);
        const updated = await prisma.orders.update({
            where: { id: order.id },
            data: updateData,
            include: { order_items: true }
        });
        console.log("Update SUCCESS:", updated.id);
    } catch(e) {
        console.error("PRISMA ERROR:", e.message);
        console.error(e.stack);
    } finally {
        await prisma.$disconnect();
    }
}
run();
