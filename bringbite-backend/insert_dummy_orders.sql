USE bringbite;

-- 0. Clear existing data safely (using DELETE + FOREIGN_KEY_CHECKS=0)
SET FOREIGN_KEY_CHECKS = 0;
DELETE FROM delivery_earnings;
DELETE FROM order_items;
DELETE FROM orders;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Insert a Test Restaurant
SET @restaurant_id = 'res-test-001';
INSERT INTO restaurants (
    id, email, password, businessName, ownerName, phone, type, address, city, state, pincode, status, createdAt, updatedAt
) VALUES (
    @restaurant_id, 'test_restaurant@bringbite.com', 'hashed_password', 'The Royal Spice', 'Rajesh Khanna', '9876543211', 'RESTAURANT', '123, Food Street', 'Mumbai', 'Maharashtra', '400001', 'APPROVED', NOW(), NOW()
) ON DUPLICATE KEY UPDATE id=id;

-- 2. Insert a Test Customer (Optional)
SET @customer_id = 'cust-test-001';
INSERT INTO customers (
    id, name, email, password, phone, createdAt, updatedAt
) VALUES (
    @customer_id, 'Rahul Sharma', 'rahul@example.com', 'hashed_password', '9988776655', NOW(), NOW()
) ON DUPLICATE KEY UPDATE id=id;

-- 3. Insert Dummy Orders
-- Order 1: Pending
SET @order_id_1 = 'ord-test-001';
INSERT INTO orders (
    id, orderNumber, restaurantId, customerName, customerPhone, deliveryAddress, subtotal, totalAmount, paymentMethod, paymentStatus, status, createdAt, updatedAt
) VALUES (
    @order_id_1, 'ORD-1001', @restaurant_id, 'Rahul Sharma', '9988776655', 'Sector 5, HSR Layout, Bangalore', 450.00, 490.00, 'UPI', 'COMPLETED', 'PENDING', NOW(), NOW()
);

-- Order 2: Completed (Using COMPLETED instead of DELIVERED to match Enum)
SET @order_id_2 = 'ord-test-002';
INSERT INTO orders (
    id, orderNumber, restaurantId, customerName, customerPhone, deliveryAddress, subtotal, totalAmount, paymentMethod, paymentStatus, status, createdAt, updatedAt
) VALUES (
    @order_id_2, 'ORD-1002', @restaurant_id, 'Amit Singh', '9876123450', 'Indira Nagar, Bangalore', 800.00, 850.00, 'CASH', 'COMPLETED', 'COMPLETED', NOW(), NOW()
);

-- Order 3: Accepted (Using ACCEPTED instead of CONFIRMED to match Enum)
SET @order_id_3 = 'ord-test-003';
INSERT INTO orders (
    id, orderNumber, restaurantId, customerName, customerPhone, deliveryAddress, subtotal, totalAmount, paymentMethod, paymentStatus, status, createdAt, updatedAt
) VALUES (
    @order_id_3, 'ORD-1003', @restaurant_id, 'Sneha Kapoor', '9123456780', 'MG Road, Bangalore', 250.00, 290.00, 'UPI', 'COMPLETED', 'ACCEPTED', NOW(), NOW()
);

-- 4. Insert Order Items
-- Items for Order 1
INSERT INTO order_items (id, orderId, menuItemId, name, price, quantity, subtotal, createdAt)
VALUES (UUID(), @order_id_1, 'item-001', 'Paneer Butter Masala', 250.00, 1, 250.00, NOW());
INSERT INTO order_items (id, orderId, menuItemId, name, price, quantity, subtotal, createdAt)
VALUES (UUID(), @order_id_1, 'item-002', 'Garlic Naan', 50.00, 4, 200.00, NOW());

-- Items for Order 2
INSERT INTO order_items (id, orderId, menuItemId, name, price, quantity, subtotal, createdAt)
VALUES (UUID(), @order_id_2, 'item-003', 'Chicken Biryani', 350.00, 2, 700.00, NOW());
INSERT INTO order_items (id, orderId, menuItemId, name, price, quantity, subtotal, createdAt)
VALUES (UUID(), @order_id_1, 'item-004', 'Coke', 50.00, 2, 100.00, NOW());

-- Items for Order 3
INSERT INTO order_items (id, orderId, menuItemId, name, price, quantity, subtotal, createdAt)
VALUES (UUID(), @order_id_3, 'item-005', 'Veg Thali', 250.00, 1, 250.00, NOW());
