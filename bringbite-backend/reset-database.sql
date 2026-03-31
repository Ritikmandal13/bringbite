-- Drop all tables first
DROP TABLE IF EXISTS `tiffin_subscriptions`;
DROP TABLE IF EXISTS `tiffin_day_menus`;
DROP TABLE IF EXISTS `menu_customizations`;
DROP TABLE IF EXISTS `menu_items`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `restaurant_payouts`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `payout_requests`;
DROP TABLE IF EXISTS `delivery_earnings`;
DROP TABLE IF EXISTS `delivery_location_logs`;
DROP TABLE IF EXISTS `delivery_partners`;
DROP TABLE IF EXISTS `customers`;
DROP TABLE IF EXISTS `restaurants`;
DROP TABLE IF EXISTS `_prisma_migrations`;

-- Now drop and recreate database
DROP DATABASE IF EXISTS bringbite;
CREATE DATABASE bringbite CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bringbite;
