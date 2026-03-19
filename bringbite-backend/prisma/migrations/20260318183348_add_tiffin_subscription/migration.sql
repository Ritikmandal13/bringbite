-- CreateTable
CREATE TABLE `tiffin_subscriptions` (
    `id` VARCHAR(191) NOT NULL,
    `customerId` VARCHAR(191) NOT NULL,
    `restaurantId` VARCHAR(191) NOT NULL,
    `plan` ENUM('DAILY', 'WEEKLY', 'MONTHLY') NOT NULL,
    `mealSlot` ENUM('LUNCH', 'DINNER', 'BOTH') NOT NULL,
    `totalAmount` DOUBLE NOT NULL,
    `status` ENUM('ACTIVE', 'PAUSED', 'CANCELLED', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE',
    `startDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `endDate` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `tiffin_subscriptions_customerId_idx`(`customerId`),
    INDEX `tiffin_subscriptions_restaurantId_idx`(`restaurantId`),
    INDEX `tiffin_subscriptions_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `tiffin_subscriptions` ADD CONSTRAINT `tiffin_subscriptions_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tiffin_subscriptions` ADD CONSTRAINT `tiffin_subscriptions_restaurantId_fkey` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
