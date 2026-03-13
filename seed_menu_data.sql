-- ============================================
-- BringBite Menu Data Seeding
-- Restaurant ID: 2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd
-- ============================================

-- Step 1: Insert Categories (Global - if not already exist)
-- ============================================

INSERT INTO categories (id, name, slug, description, image, sortOrder, isActive, createdAt, updatedAt)
VALUES 
  (UUID(), 'North Indian', 'north-indian', 'Traditional North Indian cuisine', '/images/cat_north_indian_round.png', 1, 1, NOW(), NOW()),
  (UUID(), 'South Indian', 'south-indian', 'Authentic South Indian dishes', '/images/cat_south_indian_round.png', 2, 1, NOW(), NOW()),
  (UUID(), 'Biryani & Pulao', 'biryani-pulao', 'Aromatic rice dishes', '/images/cat_biryani_round.png', 3, 1, NOW(), NOW()),
  (UUID(), 'Street Food & Rolls', 'street-food-rolls', 'Popular street food items', '/images/cat_street_food_round.png', 4, 1, NOW(), NOW()),
  (UUID(), 'Burgers & Sides', 'burgers-sides', 'Burgers and side dishes', '/images/cat_burger_round.png', 5, 1, NOW(), NOW()),
  (UUID(), 'Sweets & Desserts', 'sweets-desserts', 'Traditional Indian sweets', '/images/cat_sweets_round.png', 6, 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE name=name;

-- Step 2: Get Category IDs (You'll need to run SELECT first to get these)
-- Run this query to get category IDs:
-- SELECT id, name, slug FROM categories WHERE slug IN ('north-indian', 'south-indian', 'biryani-pulao', 'street-food-rolls', 'burgers-sides', 'sweets-desserts');

-- Step 3: Insert Menu Items for Restaurant
-- ============================================
-- Replace @north_indian_id, @south_indian_id etc. with actual category IDs from Step 2

-- NORTH INDIAN ITEMS
INSERT INTO menu_items (id, restaurantId, categoryId, name, description, image, price, available, veg, popular, isTiffin, createdAt, updatedAt)
VALUES
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='north-indian' LIMIT 1), 
   'Paneer Butter Masala', 'Creamy paneer cooked in rich tomato-butter gravy', '/uploads/menu-items/paneer-butter-masala.jpg', 280, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='north-indian' LIMIT 1), 
   'Dal Makhani', 'Slow-cooked black lentils in creamy tomato gravy', '/uploads/menu-items/dal-makhani.jpg', 220, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='north-indian' LIMIT 1), 
   'Butter Chicken', 'Tender chicken in rich tomato-butter sauce', '/uploads/menu-items/butter-chicken.jpg', 320, 1, 0, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='north-indian' LIMIT 1), 
   'Kadai Paneer', 'Paneer cooked with bell peppers in spicy kadai masala', '/uploads/menu-items/kadai-paneer.jpg', 260, 1, 1, 0, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='north-indian' LIMIT 1), 
   'Palak Paneer', 'Cottage cheese in creamy spinach gravy', '/uploads/menu-items/palak-paneer.jpg', 240, 1, 1, 0, 0, NOW(), NOW());

-- SOUTH INDIAN ITEMS
INSERT INTO menu_items (id, restaurantId, categoryId, name, description, image, price, available, veg, popular, isTiffin, createdAt, updatedAt)
VALUES
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='south-indian' LIMIT 1), 
   'Masala Dosa', 'Crispy rice crepe filled with spiced potato', '/uploads/menu-items/masala-dosa.jpg', 120, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='south-indian' LIMIT 1), 
   'Idli Sambar', 'Steamed rice cakes served with sambar and chutney', '/uploads/menu-items/idli-sambar.jpg', 80, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='south-indian' LIMIT 1), 
   'Medu Vada', 'Crispy lentil donuts served with sambar and chutney', '/uploads/menu-items/medu-vada.jpg', 90, 1, 1, 0, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='south-indian' LIMIT 1), 
   'Rava Dosa', 'Crispy semolina crepe with onions', '/uploads/menu-items/rava-dosa.jpg', 130, 1, 1, 0, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='south-indian' LIMIT 1), 
   'Uttapam', 'Thick rice pancake with vegetables', '/uploads/menu-items/uttapam.jpg', 110, 1, 1, 0, 0, NOW(), NOW());

-- BIRYANI & PULAO ITEMS
INSERT INTO menu_items (id, restaurantId, categoryId, name, description, image, price, available, veg, popular, isTiffin, createdAt, updatedAt)
VALUES
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='biryani-pulao' LIMIT 1), 
   'Hyderabadi Chicken Biryani', 'Aromatic basmati rice with tender chicken', '/uploads/menu-items/chicken-biryani.jpg', 280, 1, 0, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='biryani-pulao' LIMIT 1), 
   'Veg Biryani', 'Fragrant rice with mixed vegetables and spices', '/uploads/menu-items/veg-biryani.jpg', 220, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='biryani-pulao' LIMIT 1), 
   'Mutton Biryani', 'Slow-cooked mutton with aromatic rice', '/uploads/menu-items/mutton-biryani.jpg', 350, 1, 0, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='biryani-pulao' LIMIT 1), 
   'Paneer Pulao', 'Fragrant rice with paneer and vegetables', '/uploads/menu-items/paneer-pulao.jpg', 200, 1, 1, 0, 0, NOW(), NOW());

-- STREET FOOD & ROLLS ITEMS
INSERT INTO menu_items (id, restaurantId, categoryId, name, description, image, price, available, veg, popular, isTiffin, createdAt, updatedAt)
VALUES
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='street-food-rolls' LIMIT 1), 
   'Paneer Tikka Roll', 'Grilled paneer wrapped in soft paratha', '/uploads/menu-items/paneer-roll.jpg', 140, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='street-food-rolls' LIMIT 1), 
   'Chicken Tikka Roll', 'Spicy chicken tikka wrapped in paratha', '/uploads/menu-items/chicken-roll.jpg', 160, 1, 0, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='street-food-rolls' LIMIT 1), 
   'Pav Bhaji', 'Spicy mashed vegetables with buttered pav', '/uploads/menu-items/pav-bhaji.jpg', 120, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='street-food-rolls' LIMIT 1), 
   'Vada Pav', 'Mumbai style potato fritter in bun', '/uploads/menu-items/vada-pav.jpg', 40, 1, 1, 0, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='street-food-rolls' LIMIT 1), 
   'Samosa Chaat', 'Crispy samosa topped with chole and chutneys', '/uploads/menu-items/samosa-chaat.jpg', 80, 1, 1, 0, 0, NOW(), NOW());

-- BURGERS & SIDES ITEMS
INSERT INTO menu_items (id, restaurantId, categoryId, name, description, image, price, available, veg, popular, isTiffin, createdAt, updatedAt)
VALUES
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='burgers-sides' LIMIT 1), 
   'Veg Cheese Burger', 'Crispy veg patty with cheese and veggies', '/uploads/menu-items/veg-burger.jpg', 120, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='burgers-sides' LIMIT 1), 
   'Chicken Burger', 'Grilled chicken patty with special sauce', '/uploads/menu-items/chicken-burger.jpg', 150, 1, 0, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='burgers-sides' LIMIT 1), 
   'French Fries', 'Crispy golden fries with seasoning', '/uploads/menu-items/french-fries.jpg', 80, 1, 1, 0, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='burgers-sides' LIMIT 1), 
   'Loaded Nachos', 'Crispy nachos with cheese and salsa', '/uploads/menu-items/nachos.jpg', 140, 1, 1, 0, 0, NOW(), NOW());

-- SWEETS & DESSERTS ITEMS
INSERT INTO menu_items (id, restaurantId, categoryId, name, description, image, price, available, veg, popular, isTiffin, createdAt, updatedAt)
VALUES
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='sweets-desserts' LIMIT 1), 
   'Gulab Jamun', 'Soft milk dumplings in sugar syrup', '/uploads/menu-items/gulab-jamun.jpg', 60, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='sweets-desserts' LIMIT 1), 
   'Rasmalai', 'Soft cottage cheese patties in sweet milk', '/uploads/menu-items/rasmalai.jpg', 80, 1, 1, 1, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='sweets-desserts' LIMIT 1), 
   'Gajar Halwa', 'Traditional carrot pudding with nuts', '/uploads/menu-items/gajar-halwa.jpg', 90, 1, 1, 0, 0, NOW(), NOW()),
  
  (UUID(), '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd', (SELECT id FROM categories WHERE slug='sweets-desserts' LIMIT 1), 
   'Kulfi', 'Traditional Indian ice cream', '/uploads/menu-items/kulfi.jpg', 70, 1, 1, 0, 0, NOW(), NOW());

-- ============================================
-- Verification Queries
-- ============================================

-- Check categories
-- SELECT * FROM categories;

-- Check menu items for this restaurant
-- SELECT mi.id, mi.name, mi.price, c.name as category, mi.veg, mi.popular 
-- FROM menu_items mi 
-- JOIN categories c ON mi.categoryId = c.id 
-- WHERE mi.restaurantId = '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd'
-- ORDER BY c.sortOrder, mi.name;

-- Count items per category
-- SELECT c.name, COUNT(mi.id) as item_count 
-- FROM categories c 
-- LEFT JOIN menu_items mi ON c.id = mi.categoryId AND mi.restaurantId = '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd'
-- GROUP BY c.id, c.name 
-- ORDER BY c.sortOrder;
