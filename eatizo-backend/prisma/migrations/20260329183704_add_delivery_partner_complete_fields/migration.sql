/*
  Warnings:

  - The values [REFUNDED] on the enum `orders_paymentStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [CONFIRMED,OUT_FOR_DELIVERY,DELIVERED,REFUNDED] on the enum `orders_status` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `adminNote` on the `payout_requests` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `payout_requests` table. All the data in the column will be lost.
  - You are about to drop the column `settlementDate` on the `payout_requests` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `payout_requests` table. All the data in the column will be lost.
  - You are about to drop the column `cuisine` on the `restaurants` table. All the data in the column will be lost.
  - You are about to drop the column `deliveryTimeSlot` on the `restaurants` table. All the data in the column will be lost.
  - You are about to drop the column `rating` on the `restaurants` table. All the data in the column will be lost.
  - You are about to drop the column `tags` on the `restaurants` table. All the data in the column will be lost.
  - You are about to drop the column `totalReviews` on the `restaurants` table. All the data in the column will be lost.
  - You are about to drop the `customer_addresses` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `customer_addresses` DROP FOREIGN KEY `customer_addresses_customerId_fkey`;

-- DropForeignKey
ALTER TABLE `tiffin_subscriptions` DROP FOREIGN KEY `tiffin_subscriptions_customerId_fkey`;

-- AlterTable
ALTER TABLE `delivery_partners` ADD COLUMN `address` TEXT NULL,
    ADD COLUMN `city` VARCHAR(191) NULL,
    ADD COLUMN `drivingLicenseNumber` VARCHAR(191) NULL,
    ADD COLUMN `jobType` VARCHAR(191) NULL DEFAULT 'Freelance',
    ADD COLUMN `phoneVerified` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `pincode` VARCHAR(191) NULL,
    ADD COLUMN `signupMethod` VARCHAR(191) NULL DEFAULT 'Phone',
    ADD COLUMN `state` VARCHAR(191) NULL,
    ADD COLUMN `vehicleBrand` VARCHAR(191) NULL,
    ADD COLUMN `vehicleModel` VARCHAR(191) NULL,
    ADD COLUMN `zone` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `orders` MODIFY `paymentStatus` ENUM('PENDING', 'COMPLETED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    MODIFY `status` ENUM('PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `payout_requests` DROP COLUMN `adminNote`,
    DROP COLUMN `createdAt`,
    DROP COLUMN `settlementDate`,
    DROP COLUMN `updatedAt`,
    ADD COLUMN `processedAt` DATETIME(3) NULL,
    ADD COLUMN `remarks` TEXT NULL,
    ADD COLUMN `requestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'PROCESSING', 'COMPLETED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `restaurants` DROP COLUMN `cuisine`,
    DROP COLUMN `deliveryTimeSlot`,
    DROP COLUMN `rating`,
    DROP COLUMN `tags`,
    DROP COLUMN `totalReviews`;

-- DropTable
DROP TABLE `customer_addresses`;

-- CreateIndex
CREATE INDEX `customers_phone_idx` ON `customers`(`phone`);

-- CreateIndex
CREATE INDEX `delivery_partners_zone_idx` ON `delivery_partners`(`zone`);

-- CreateIndex
CREATE INDEX `delivery_partners_city_idx` ON `delivery_partners`(`city`);
