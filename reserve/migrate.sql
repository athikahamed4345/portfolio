-- Add price_per_hour column if it does not exist yet
ALTER TABLE tables ADD COLUMN price_per_hour REAL;

-- Update work desk prices (INR per hour)
UPDATE tables SET price_per_hour = 120 WHERE id = 'd1';
UPDATE tables SET price_per_hour = 150 WHERE id = 'd2';
UPDATE tables SET price_per_hour = 120 WHERE id = 'd3';
UPDATE tables SET price_per_hour = 250 WHERE id = 'd4';
UPDATE tables SET price_per_hour = 220 WHERE id = 'd5';
UPDATE tables SET price_per_hour = 180 WHERE id = 'd6';
UPDATE tables SET price_per_hour = 200 WHERE id = 'd7';
UPDATE tables SET price_per_hour = 220 WHERE id = 'd8';
UPDATE tables SET price_per_hour = 150 WHERE id = 'd9';
UPDATE tables SET price_per_hour = 150 WHERE id = 'd10';
