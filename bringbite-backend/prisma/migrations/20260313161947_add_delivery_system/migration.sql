/*
  Warnings:

  - You are about to drop the `payouts` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `payouts` DROP FOREIGN KEY `payouts_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `payouts` DROP FOREIGN KEY `payouts_restaurantId_fkey`;

-- AlterTable
ALTER TABLE `order_items` MODIFY `quantity` INTEGER NOT NULL DEFAULT 1,
    MODIFY `subtotal` DOUBLE NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `orders` ADD COLUMN `acceptedAt` DATETIME(3) NULL,
    ADD COLUMN `deliveryEarningAmount` DOUBLE NOT NULL DEFAULT 0,
    ADD COLUMN `deliveryLat` DOUBLE NULL,
    ADD COLUMN `deliveryLng` DOUBLE NULL,
    ADD COLUMN `deliveryPartnerId` VARCHAR(191) NULL,
    ADD COLUMN `deliveryStatus` ENUM('UNASSIGNED', 'ASSIGNED', 'PICKED_UP', 'DELIVERED', 'FAILED') NOT NULL DEFAULT 'UNASSIGNED',
    ADD COLUMN `pickedUpAt` DATETIME(3) NULL,
    MODIFY `restaurantEarning` DOUBLE NOT NULL DEFAULT 0,
    MODIFY `platformCommission` DOUBLE NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE `payouts`;

-- CreateTable
CREATE TABLE `delivery_partners` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `avatar` VARCHAR(191) NULL,
    `aadharNumber` VARCHAR(191) NULL,
    `panNumber` VARCHAR(191) NULL,
    `vehicleType` ENUM('BIKE', 'SCOOTER', 'CYCLE', 'CAR') NOT NULL DEFAULT 'BIKE',
    `vehicleNumber` VARCHAR(191) NULL,
    `currentLatitude` DOUBLE NULL,
    `currentLongitude` DOUBLE NULL,
    `lastLocationAt` DATETIME(3) NULL,
    `isAvailable` BOOLEAN NOT NULL DEFAULT false,
    `isVerified` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
    `totalDeliveries` INTEGER NOT NULL DEFAULT 0,
    `totalEarnings` DOUBLE NOT NULL DEFAULT 0,
    `rating` DOUBLE NOT NULL DEFAULT 0,
    `totalRatings` INTEGER NOT NULL DEFAULT 0,
    `bankName` VARCHAR(191) NULL,
    `accountNumber` VARCHAR(191) NULL,
    `ifscCode` VARCHAR(191) NULL,
    `accountHolderName` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `delivery_partners_email_key`(`email`),
    UNIQUE INDEX `delivery_partners_phone_key`(`phone`),
    UNIQUE INDEX `delivery_partners_aadharNumber_key`(`aadharNumber`),
    UNIQUE INDEX `delivery_partners_panNumber_key`(`panNumber`),
    INDEX `delivery_partners_email_idx`(`email`),
    INDEX `delivery_partners_phone_idx`(`phone`),
    INDEX `delivery_partners_isAvailable_idx`(`isAvailable`),
    INDEX `delivery_partners_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_location_logs` (
    `id` VARCHAR(191) NOT NULL,
    `deliveryPartnerId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NULL,
    `latitude` DOUBLE NOT NULL,
    `longitude` DOUBLE NOT NULL,
    `recordedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `delivery_location_logs_deliveryPartnerId_idx`(`deliveryPartnerId`),
    INDEX `delivery_location_logs_orderId_idx`(`orderId`),
    INDEX `delivery_location_logs_recordedAt_idx`(`recordedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `restaurant_payouts` (
    `id` VARCHAR(191) NOT NULL,
    `payoutId` VARCHAR(191) NOT NULL,
    `restaurantId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NULL,
    `amount` DOUBLE NOT NULL,
    `bankAccount` VARCHAR(191) NOT NULL,
    `ifscCode` VARCHAR(191) NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'SETTLED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `settlementDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `restaurant_payouts_payoutId_key`(`payoutId`),
    UNIQUE INDEX `restaurant_payouts_orderId_key`(`orderId`),
    INDEX `restaurant_payouts_restaurantId_idx`(`restaurantId`),
    INDEX `restaurant_payouts_payoutId_idx`(`payoutId`),
    INDEX `restaurant_payouts_status_idx`(`status`),
    INDEX `restaurant_payouts_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_earnings` (
    `id` VARCHAR(191) NOT NULL,
    `deliveryPartnerId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `baseAmount` DOUBLE NOT NULL,
    `bonusAmount` DOUBLE NOT NULL DEFAULT 0,
    `totalAmount` DOUBLE NOT NULL,
    `earningType` ENUM('DELIVERY', 'BONUS', 'INCENTIVE', 'PENALTY') NOT NULL DEFAULT 'DELIVERY',
    `status` ENUM('PENDING', 'PROCESSING', 'SETTLED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `settlementDate` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `delivery_earnings_orderId_key`(`orderId`),
    INDEX `delivery_earnings_deliveryPartnerId_idx`(`deliveryPartnerId`),
    INDEX `delivery_earnings_orderId_idx`(`orderId`),
    INDEX `delivery_earnings_status_idx`(`status`),
    INDEX `delivery_earnings_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `orders_deliveryPartnerId_idx` ON `orders`(`deliveryPartnerId`);

-- CreateIndex
CREATE INDEX `orders_deliveryStatus_idx` ON `orders`(`deliveryStatus`);

-- AddForeignKey
ALTER TABLE `delivery_location_logs` ADD CONSTRAINT `delivery_location_logs_deliveryPartnerId_fkey` FOREIGN KEY (`deliveryPartnerId`) REFERENCES `delivery_partners`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_deliveryPartnerId_fkey` FOREIGN KEY (`deliveryPartnerId`) REFERENCES `delivery_partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `restaurant_payouts` ADD CONSTRAINT `restaurant_payouts_restaurantId_fkey` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `restaurant_payouts` ADD CONSTRAINT `restaurant_payouts_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `delivery_earnings` ADD CONSTRAINT `delivery_earnings_deliveryPartnerId_fkey` FOREIGN KEY (`deliveryPartnerId`) REFERENCES `delivery_partners`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `delivery_earnings` ADD CONSTRAINT `delivery_earnings_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
