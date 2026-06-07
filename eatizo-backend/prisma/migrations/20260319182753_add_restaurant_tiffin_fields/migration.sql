-- AlterTable
ALTER TABLE `restaurants` ADD COLUMN `cuisine` VARCHAR(191) NULL,
    ADD COLUMN `deliveryTimeSlot` VARCHAR(191) NULL,
    ADD COLUMN `rating` DOUBLE NULL DEFAULT 0,
    ADD COLUMN `tags` TEXT NULL,
    ADD COLUMN `totalReviews` INTEGER NULL DEFAULT 0;
