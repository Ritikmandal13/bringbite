const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
    try {
        const order = await prisma.orders.findFirst();
        console.log("Found order", order?.id);
        if (!order) return;
        
        let targetStatus = 'PREPARING';
        let targetDeliveryStatus = order.deliveryStatus;
        let updateData = {
            status: targetStatus,
            deliveryStatus: targetDeliveryStatus
        };
        updateData.acceptedAt = new Date();
        updateData.preparationTime = 30;
        updateData.prepEndsAt = new Date(Date.now() + 30 * 60 * 1000);

        const updated = await prisma.orders.update({
            where: { id: order.id },
            data: updateData,
            include: { order_items: true }
        });
        console.log("Updated", updated.id);
    } catch(e) {
        console.error("ERROR:", e);
    } finally {
        await prisma.$disconnect();
    }
}
run();
