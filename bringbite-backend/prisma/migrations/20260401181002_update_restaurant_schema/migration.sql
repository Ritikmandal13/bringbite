/*
  Warnings:

  - You are about to drop the `categories` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `customers` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `delivery_earnings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `delivery_location_logs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `delivery_partners` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `menu_customizations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `menu_items` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `order_items` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `orders` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `payout_requests` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `restaurant_payouts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `restaurants` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tiffin_day_menus` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `tiffin_subscriptions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `delivery_earnings` DROP FOREIGN KEY `delivery_earnings_deliveryPartnerId_fkey`;

-- DropForeignKey
ALTER TABLE `delivery_earnings` DROP FOREIGN KEY `delivery_earnings_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `delivery_location_logs` DROP FOREIGN KEY `delivery_location_logs_deliveryPartnerId_fkey`;

-- DropForeignKey
ALTER TABLE `menu_customizations` DROP FOREIGN KEY `menu_customizations_menuItemId_fkey`;

-- DropForeignKey
ALTER TABLE `menu_items` DROP FOREIGN KEY `menu_items_categoryId_fkey`;

-- DropForeignKey
ALTER TABLE `menu_items` DROP FOREIGN KEY `menu_items_restaurantId_fkey`;

-- DropForeignKey
ALTER TABLE `order_items` DROP FOREIGN KEY `order_items_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `orders` DROP FOREIGN KEY `orders_deliveryPartnerId_fkey`;

-- DropForeignKey
ALTER TABLE `orders` DROP FOREIGN KEY `orders_restaurantId_fkey`;

-- DropForeignKey
ALTER TABLE `payout_requests` DROP FOREIGN KEY `payout_requests_deliveryPartnerId_fkey`;

-- DropForeignKey
ALTER TABLE `restaurant_payouts` DROP FOREIGN KEY `restaurant_payouts_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `restaurant_payouts` DROP FOREIGN KEY `restaurant_payouts_restaurantId_fkey`;

-- DropForeignKey
ALTER TABLE `tiffin_day_menus` DROP FOREIGN KEY `tiffin_day_menus_restaurantId_fkey`;

-- DropForeignKey
ALTER TABLE `tiffin_subscriptions` DROP FOREIGN KEY `tiffin_subscriptions_restaurantId_fkey`;

-- DropTable
DROP TABLE `categories`;

-- DropTable
DROP TABLE `customers`;

-- DropTable
DROP TABLE `delivery_earnings`;

-- DropTable
DROP TABLE `delivery_location_logs`;

-- DropTable
DROP TABLE `delivery_partners`;

-- DropTable
DROP TABLE `menu_customizations`;

-- DropTable
DROP TABLE `menu_items`;

-- DropTable
DROP TABLE `order_items`;

-- DropTable
DROP TABLE `orders`;

-- DropTable
DROP TABLE `payout_requests`;

-- DropTable
DROP TABLE `restaurant_payouts`;

-- DropTable
DROP TABLE `restaurants`;

-- DropTable
DROP TABLE `tiffin_day_menus`;

-- DropTable
DROP TABLE `tiffin_subscriptions`;
