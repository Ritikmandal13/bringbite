-- CreateTable
CREATE TABLE `zones` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `country` VARCHAR(191) NOT NULL DEFAULT 'India',
    `state` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `boundaries` TEXT NULL,
    `centerLat` DOUBLE NULL,
    `centerLng` DOUBLE NULL,
    `unit` VARCHAR(191) NOT NULL DEFAULT 'kilometer',
    `radius` DOUBLE NULL,
    `deliveryCharge` DOUBLE NOT NULL DEFAULT 0,
    `minOrderAmount` DOUBLE NOT NULL DEFAULT 0,
    `estimatedDeliveryTime` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `priority` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `zones_name_key`(`name`),
    UNIQUE INDEX `zones_slug_key`(`slug`),
    INDEX `zones_isActive_idx`(`isActive`),
    INDEX `zones_city_idx`(`city`),
    INDEX `zones_slug_idx`(`slug`),
    INDEX `zones_priority_idx`(`priority`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `restaurant_zones` (
    `id` VARCHAR(191) NOT NULL,
    `restaurantId` VARCHAR(191) NOT NULL,
    `zoneId` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `restaurant_zones_restaurantId_idx`(`restaurantId`),
    INDEX `restaurant_zones_zoneId_idx`(`zoneId`),
    INDEX `restaurant_zones_isActive_idx`(`isActive`),
    UNIQUE INDEX `restaurant_zones_restaurantId_zoneId_key`(`restaurantId`, `zoneId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `delivery_partner_zones` (
    `id` VARCHAR(191) NOT NULL,
    `deliveryPartnerId` VARCHAR(191) NOT NULL,
    `zoneId` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `delivery_partner_zones_deliveryPartnerId_idx`(`deliveryPartnerId`),
    INDEX `delivery_partner_zones_zoneId_idx`(`zoneId`),
    INDEX `delivery_partner_zones_isActive_idx`(`isActive`),
    UNIQUE INDEX `delivery_partner_zones_deliveryPartnerId_zoneId_key`(`deliveryPartnerId`, `zoneId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `restaurant_zones` ADD CONSTRAINT `restaurant_zones_restaurantId_fkey` FOREIGN KEY (`restaurantId`) REFERENCES `restaurants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `restaurant_zones` ADD CONSTRAINT `restaurant_zones_zoneId_fkey` FOREIGN KEY (`zoneId`) REFERENCES `zones`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `delivery_partner_zones` ADD CONSTRAINT `delivery_partner_zones_deliveryPartnerId_fkey` FOREIGN KEY (`deliveryPartnerId`) REFERENCES `delivery_partners`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `delivery_partner_zones` ADD CONSTRAINT `delivery_partner_zones_zoneId_fkey` FOREIGN KEY (`zoneId`) REFERENCES `zones`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
