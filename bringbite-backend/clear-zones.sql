-- ========================================
-- Clear Zone Data (Safe Way)
-- ========================================
-- This will clear all zone-related data safely
-- Run this before inserting new zone data
-- ========================================

-- Disable foreign key checks temporarily
SET FOREIGN_KEY_CHECKS = 0;

-- Clear all zone-related tables
TRUNCATE TABLE delivery_partner_zones;
TRUNCATE TABLE restaurant_zones;
TRUNCATE TABLE zones;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Verify tables are empty
SELECT 'delivery_partner_zones' as table_name, COUNT(*) as count FROM delivery_partner_zones
UNION ALL
SELECT 'restaurant_zones', COUNT(*) FROM restaurant_zones
UNION ALL
SELECT 'zones', COUNT(*) FROM zones;
