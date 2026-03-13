-- Approve Restaurant for Customer Visibility
-- This will make the restaurant visible on customer app

UPDATE restaurants 
SET status = 'APPROVED' 
WHERE id = '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd';

-- Verify the update
SELECT id, businessName, email, status, isActive 
FROM restaurants 
WHERE id = '2d068b9a-1f41-4c85-a2fb-c9e7543e9ebd';
