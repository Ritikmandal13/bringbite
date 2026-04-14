-- ========================================
-- Delete Zone Data (Safe Way - No TRUNCATE)
-- ========================================
-- This will delete all zone-related data using DELETE instead of TRUNCATE
-- DELETE works with foreign keys, TRUNCATE doesn't
-- ========================================

-- Delete in correct order (child tables first)
DELETE FROM delivery_partner_zones;
DELETE FROM restaurant_zones;
DELETE FROM zones;

-- Verify tables are empty
SELECT 'delivery_partner_zones' as table_name, COUNT(*) as count FROM delivery_partner_zones
UNION ALL
SELECT 'restaurant_zones', COUNT(*) FROM restaurant_zones
UNION ALL
SELECT 'zones', COUNT(*) FROM zones;
