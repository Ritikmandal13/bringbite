-- CreateTable
CREATE TABLE `restaurant_commissions` (
    `id` VARCHAR(191) NOT NULL,
    `restaurantId` VARCHAR(191) NOT NULL,
    `commissionType` ENUM('PERCENTAGE', 'FIXED', 'HYBRID') NOT NULL DEFAULT 'PERCENTAGE',
    `commissionValue` DOUBLE NOT NULL DEFAULT 10.0,
    `taxPercentage` DOUBLE NOT NULL DEFAULT 5.0,
    `deliveryCharge` DOUBLE NOT NULL DEFAULT 0,
    `packagingCharge` DOUBLE NOT NULL DEFAULT 0,
    `minimumOrderAmount` DOUBLE NOT NULL DEFAULT 0,
    `maximumOrderAmount` DOUBLE NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `effectiveFrom` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `effectiveTill` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `restaurant_commissions_restaurantId_idx`(`restaurantId`),
    INDEX `restaurant_commissions_isActive_idx`(`isActive`),
    INDEX `restaurant_commissions_effectiveFrom_idx`(`effectiveFrom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `commission_transactions` (
    `id` VARCHAR(191) NOT NULL,
    `restaurantId` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NULL,
    `orderAmount` DOUBLE NOT NULL,
    `commissionAmount` DOUBLE NOT NULL,
    `taxAmount` DOUBLE NOT NULL,
    `totalDeduction` DOUBLE NOT NULL,
    `netPayable` DOUBLE NOT NULL,
    `status` ENUM('PENDING', 'PROCESSED', 'SETTLED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `settledAt` DATETIME(3) NULL,
    `settlementRef` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `commission_transactions_restaurantId_idx`(`restaurantId`),
    INDEX `commission_transactions_status_idx`(`status`),
    INDEX `commission_transactions_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `restaurant_commissions` ADD CONSTRAINT `restaurant_commissions_restaurantId_fkey` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `commission_transactions` ADD CONSTRAINT `commission_transactions_restaurantId_fkey` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
