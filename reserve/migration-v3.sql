-- Migration v3: Price per hour, new restaurants, more dining tables, more work desks
-- Run: npx wrangler d1 execute reserve-db --remote --file=migration-v3.sql

-- ── Add price_per_hour to tables (work desks only — dining stays NULL) ────────
ALTER TABLE tables ADD COLUMN price_per_hour REAL DEFAULT NULL;

-- ── Set prices for existing work desks ───────────────────────────────────────
UPDATE tables SET price_per_hour =  5.00 WHERE id = 'd1'; -- Quiet solo
UPDATE tables SET price_per_hour =  8.00 WHERE id = 'd2'; -- Window-facing
UPDATE tables SET price_per_hour =  5.00 WHERE id = 'd3'; -- Accessible solo
UPDATE tables SET price_per_hour =  9.00 WHERE id = 'd4'; -- Collaboration 2-person
UPDATE tables SET price_per_hour = 12.00 WHERE id = 'd5'; -- Semi-private pod
UPDATE tables SET price_per_hour =  4.00 WHERE id = 'd6'; -- Standard desk
UPDATE tables SET price_per_hour =  6.00 WHERE id = 'd7'; -- Standing desk
UPDATE tables SET price_per_hour = 12.00 WHERE id = 'd8'; -- Accessible collab

-- ── New Venues ────────────────────────────────────────────────────────────────
INSERT OR IGNORE INTO venues (id, name, type, description, address, cuisine, opening_hours, image_emoji) VALUES
  ('v5', 'The Spice Garden',
   'restaurant',
   'Vibrant Indian and Asian fusion restaurant celebrated for bold flavours, aromatic curries, and a warm, colourful atmosphere.',
   '14 Spice Lane, City East',
   'Indian & Asian Fusion',
   'Mon – Sun  12:00 PM – 10:30 PM',
   '🌶️'),

  ('v6', 'La Piazza Ristorante',
   'hotel',
   'Award-winning Italian restaurant inside The Piazza Hotel. Stone-oven pizzas, hand-made pasta, and an extensive Italian wine list.',
   '22 Piazza Square, Old Town',
   'Italian & Mediterranean',
   'Daily  7:00 AM – 11:00 PM',
   '🍝'),

  ('v7', 'The Morning Cup',
   'cafe',
   'A beloved neighbourhood café known for all-day breakfast, artisan coffee, and a relaxed atmosphere perfect for dining or remote work.',
   '5 Sunrise Avenue, North Quarter',
   'All-Day Breakfast & Brunch',
   'Mon – Sat  6:30 AM – 6:00 PM',
   '☕');

-- ── Dining Tables for The Spice Garden (v5) ──────────────────────────────────
INSERT OR IGNORE INTO tables (id, number, type, capacity, is_accessible, description, location, amenities, venue_id) VALUES
  ('t10','T1','dining',2,0,'Intimate window seat','Front window','Street view, warm lighting','v5'),
  ('t11','T2','dining',2,0,'Cozy corner table','Corner nook','Private, ideal for couples','v5'),
  ('t12','T3','dining',4,1,'Central accessible table','Main floor','Wide aisles, wheelchair friendly','v5'),
  ('t13','T4','dining',4,0,'Open terrace table','Terrace','Outdoor, fresh air, garden view','v5'),
  ('t14','T5','dining',6,0,'Group banquet table','Banquet area','Great for celebrations','v5'),
  ('t15','T6','dining',8,1,'Private spice room','Private room','Fully accessible, exclusive dining','v5');

-- ── Dining Tables for La Piazza Ristorante (v6) ──────────────────────────────
INSERT OR IGNORE INTO tables (id, number, type, capacity, is_accessible, description, location, amenities, venue_id) VALUES
  ('t16','T1','dining',2,0,'Candlelit corner','Candlelit corner','Romantic, stone walls, quiet','v6'),
  ('t17','T2','dining',2,0,'Courtyard table','Courtyard','Open-air, cobblestone, charming','v6'),
  ('t18','T3','dining',4,1,'Main dining table','Main dining room','Accessible, elegant surroundings','v6'),
  ('t19','T4','dining',4,0,'Al fresco patio','Patio','Garden patio, fresh air','v6'),
  ('t20','T5','dining',6,0,'Long family table','Family area','Ideal for groups & families','v6'),
  ('t21','T6','dining',8,1,'Il Salone private room','Private room','Accessible, AV, private bar','v6');

-- ── Dining Tables + Work Desks for The Morning Cup (v7) ─────────────────────
INSERT OR IGNORE INTO tables (id, number, type, capacity, is_accessible, description, location, amenities, venue_id) VALUES
  ('t22','T1','dining',2,0,'Bar counter seats','Barista counter','Social, watch the coffee being made','v7'),
  ('t23','T2','dining',4,1,'Garden table','Back garden','Outdoor, sunshine, accessible','v7'),
  ('t24','T3','dining',4,0,'Sofa lounge table','Lounge area','Comfy sofa seating, relaxed vibe','v7'),
  ('d9', 'D1','work_desk',1,0,'Café corner desk','Quiet corner','Power outlet, USB, great wi-fi','v7'),
  ('d10','D2','work_desk',1,1,'Accessible café desk','Ground floor','Accessible, power, wide clearance','v7');

-- Set prices for Morning Cup work desks
UPDATE tables SET price_per_hour = 5.00 WHERE id = 'd9';
UPDATE tables SET price_per_hour = 5.00 WHERE id = 'd10';

-- ── More Work Desks for Urban Co-Work Café (v4) ───────────────────────────────
INSERT OR IGNORE INTO tables (id, number, type, capacity, is_accessible, description, location, amenities, venue_id) VALUES
  ('d11','D9', 'work_desk',1,0,'Express hot desk',   'Drop-in zone',   'Basic, no booking fee, power outlet','v4'),
  ('d12','D10','work_desk',4,1,'Premium meeting room','Meeting suite',  'Whiteboard, 55" display, video call, fully accessible','v4'),
  ('d13','D11','work_desk',1,0,'Focus pod',          'Isolation pods', 'Noise-cancelling booth, power, USB, ring light','v4');

UPDATE tables SET price_per_hour =  3.00 WHERE id = 'd11'; -- Express hot desk
UPDATE tables SET price_per_hour = 18.00 WHERE id = 'd12'; -- Premium meeting room
UPDATE tables SET price_per_hour = 15.00 WHERE id = 'd13'; -- Focus pod
