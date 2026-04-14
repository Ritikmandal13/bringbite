-- ========================================
-- ZONE SEED DATA - Delhi NCR Areas (MySQL Compatible)
-- ========================================
-- Run this after migration to populate zones table
-- Usage: Get-Content seed-zones-mysql.sql | mysql -u root -p bringbite
-- Or copy-paste in MySQL Workbench
-- ========================================

-- Clear existing data (use clear-zones.sql file instead)

-- Insert Zones for Delhi NCR
INSERT INTO zones (
    id,
    name, 
    slug, 
    description, 
    country, 
    state, 
    city, 
    centerLat, 
    centerLng, 
    unit, 
    deliveryCharge, 
    minOrderAmount, 
    estimatedDeliveryTime, 
    priority, 
    isActive,
    createdAt,
    updatedAt
) VALUES

-- Noida Zones
(
    UUID(),
    'Noida Sector 62', 
    'noida-sector-62',
    'Covers Sector 62 and nearby areas including tech parks and residential complexes',
    'India',
    'Uttar Pradesh',
    'Noida',
    28.6139,
    77.3650,
    'kilometer',
    30.00,
    100.00,
    30,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Noida Sector 18', 
    'noida-sector-18',
    'Main market area with Atta Market, malls, and residential sectors',
    'India',
    'Uttar Pradesh',
    'Noida',
    28.5678,
    77.3240,
    'kilometer',
    25.00,
    80.00,
    25,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Greater Noida West', 
    'greater-noida-west',
    'Covers Gaur City, Crossing Republik, and surrounding areas',
    'India',
    'Uttar Pradesh',
    'Greater Noida',
    28.6050,
    77.4350,
    'kilometer',
    40.00,
    120.00,
    40,
    0,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

-- Gurgaon Zones
(
    UUID(),
    'Gurgaon Cyber City', 
    'gurgaon-cyber-city',
    'IT hub with offices, malls, and premium residential areas',
    'India',
    'Haryana',
    'Gurgaon',
    28.4950,
    77.0890,
    'kilometer',
    35.00,
    150.00,
    35,
    2,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Gurgaon Sector 29', 
    'gurgaon-sector-29',
    'Leisure Valley area with restaurants, bars, and residential complexes',
    'India',
    'Haryana',
    'Gurgaon',
    28.4620,
    77.0670,
    'kilometer',
    30.00,
    100.00,
    30,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'DLF Phase 1-5', 
    'dlf-phase-1-5',
    'Premium residential and commercial area in Gurgaon',
    'India',
    'Haryana',
    'Gurgaon',
    28.4744,
    77.1040,
    'kilometer',
    40.00,
    150.00,
    35,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

-- Delhi Zones
(
    UUID(),
    'South Delhi - Saket', 
    'south-delhi-saket',
    'Covers Saket, Malviya Nagar, and nearby areas',
    'India',
    'Delhi',
    'New Delhi',
    28.5244,
    77.2066,
    'kilometer',
    35.00,
    120.00,
    35,
    2,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Connaught Place', 
    'connaught-place',
    'Central Delhi business district with offices and restaurants',
    'India',
    'Delhi',
    'New Delhi',
    28.6315,
    77.2167,
    'kilometer',
    40.00,
    150.00,
    40,
    2,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Dwarka', 
    'dwarka',
    'West Delhi residential area near airport',
    'India',
    'Delhi',
    'New Delhi',
    28.5921,
    77.0460,
    'kilometer',
    30.00,
    100.00,
    35,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Rohini', 
    'rohini',
    'North West Delhi residential and commercial hub',
    'India',
    'Delhi',
    'New Delhi',
    28.7496,
    77.0673,
    'kilometer',
    30.00,
    100.00,
    35,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

-- Faridabad Zone
(
    UUID(),
    'Faridabad Sector 15-21', 
    'faridabad-sector-15-21',
    'Main market and residential area of Faridabad',
    'India',
    'Haryana',
    'Faridabad',
    28.4089,
    77.3178,
    'kilometer',
    35.00,
    100.00,
    40,
    0,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

-- Ghaziabad Zones
(
    UUID(),
    'Ghaziabad Indirapuram', 
    'ghaziabad-indirapuram',
    'Premium residential area with malls and restaurants',
    'India',
    'Uttar Pradesh',
    'Ghaziabad',
    28.6410,
    77.3750,
    'kilometer',
    30.00,
    100.00,
    35,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),

(
    UUID(),
    'Ghaziabad Vaishali', 
    'ghaziabad-vaishali',
    'Metro connected area with residential and commercial zones',
    'India',
    'Uttar Pradesh',
    'Ghaziabad',
    28.6490,
    77.3410,
    'kilometer',
    25.00,
    80.00,
    30,
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- ========================================
-- Verify inserted data
-- ========================================
SELECT 
    id,
    name,
    city,
    state,
    deliveryCharge,
    minOrderAmount,
    isActive,
    createdAt,
    updatedAt
FROM zones
ORDER BY city, name;
