-- Reserve: Restaurant, Café & Work Desk Booking System
-- Cloudflare D1 (SQLite) — complete schema
-- Fresh install : npm run db:init          (local)
--               : npm run db:init:remote   (production)

CREATE TABLE IF NOT EXISTS venues (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  type          TEXT NOT NULL CHECK(type IN ('restaurant','cafe','hotel','workspace')),
  description   TEXT,
  address       TEXT,
  cuisine       TEXT,
  opening_hours TEXT,
  image_emoji   TEXT NOT NULL DEFAULT '🏪',
  is_active     INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS tables (
  id              TEXT PRIMARY KEY,
  number          TEXT NOT NULL,
  type            TEXT NOT NULL CHECK(type IN ('dining', 'work_desk')),
  capacity        INTEGER NOT NULL,
  is_accessible   INTEGER NOT NULL DEFAULT 0,
  is_active       INTEGER NOT NULL DEFAULT 1,
  description     TEXT,
  location        TEXT,
  amenities       TEXT,
  price_per_hour  REAL,
  venue_id        TEXT REFERENCES venues(id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id                  TEXT PRIMARY KEY,
  confirmation_code   TEXT UNIQUE NOT NULL,
  table_id            TEXT NOT NULL REFERENCES tables(id),
  customer_name       TEXT NOT NULL,
  customer_email      TEXT NOT NULL,
  customer_phone      TEXT,
  booking_date        TEXT NOT NULL,
  time_slot           TEXT NOT NULL,
  duration_minutes    INTEGER NOT NULL DEFAULT 90,
  party_size          INTEGER NOT NULL DEFAULT 1,
  booking_type        TEXT NOT NULL CHECK(booking_type IN ('dining', 'work_desk')),
  dietary_notes       TEXT,
  allergy_notes       TEXT,
  needs_accessibility INTEGER NOT NULL DEFAULT 0,
  accessibility_notes TEXT,
  special_requests    TEXT,
  status              TEXT NOT NULL DEFAULT 'confirmed'
                        CHECK(status IN ('confirmed','cancelled','completed','no_show')),
  created_at          TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_date_slot   ON bookings(booking_date, time_slot);
CREATE INDEX IF NOT EXISTS idx_bookings_table        ON bookings(table_id);
CREATE INDEX IF NOT EXISTS idx_bookings_email        ON bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_confirmation ON bookings(confirmation_code);
CREATE INDEX IF NOT EXISTS idx_bookings_status       ON bookings(status);

-- ── Seed: Venues ─────────────────────────────────────────────────────────────
INSERT OR IGNORE INTO venues (id, name, type, description, address, cuisine, opening_hours, image_emoji) VALUES
  ('v1','The Garden Café','cafe',
   'A relaxed garden-themed café with lush indoor greenery and a sunny patio — great for casual dining or a quiet work session.',
   '12 Garden Lane, City Centre','International & Light Bites','Mon – Sun  7:00 AM – 9:00 PM','🌿'),
  ('v2','Harbour View Restaurant','restaurant',
   'Fine dining with panoramic harbour views. Known for fresh seafood, contemporary dishes, and an award-winning wine list.',
   '1 Harbour Road, Waterfront District','Seafood & Contemporary','Tue – Sun  11:00 AM – 10:30 PM','🌊'),
  ('v3','The Grand Hotel Bistro','hotel',
   'The signature restaurant of The Grand Hotel. Elegant surroundings, attentive service, and an international menu from breakfast through late supper.',
   '55 Grand Boulevard','International','Daily  6:30 AM – 11:00 PM','🏨'),
  ('v4','Urban Co-Work Café','workspace',
   'Built for productivity. High-speed Wi-Fi, ergonomic seating, quiet pods, standing desks, and excellent specialty coffee.',
   '88 Digital Street, Tech Quarter','Café & Snacks','Mon – Sat  7:00 AM – 8:00 PM','💻'),
  ('v5','Spice Route Kitchen','restaurant',
   'Bold spices, aromatic curries, and vibrant street-food-inspired dishes in a cosy neighbourhood setting. Vegan and gluten-free menus available.',
   '34 Spice Alley, Old Quarter','Indian & Asian Fusion','Mon – Sun  11:00 AM – 10:00 PM','🌶️'),
  ('v6','The Rooftop Terrace','restaurant',
   'Sky-high dining with sweeping city panoramas, wood-fired grills, fresh mezze, and a handpicked wine list. Sunset bookings are especially popular.',
   'Level 10, 200 Sky Tower, City Centre','Mediterranean & Grill','Wed – Sun  12:00 PM – 11:00 PM','🏙️'),
  ('v7','Bean & Brew','cafe',
   'Specialty single-origin coffee, house-baked pastries, and a welcoming atmosphere. A favourite for remote workers and leisurely weekend mornings.',
   '5 Mill Street, Arts District','Coffee & Artisan Bites','Mon – Fri  6:30 AM – 6:00 PM · Sat – Sun  7:30 AM – 4:00 PM','☕');

-- ── Seed: Dining Tables ──────────────────────────────────────────────────────
INSERT OR IGNORE INTO tables (id, number, type, capacity, is_accessible, description, location, amenities, venue_id) VALUES
  -- The Garden Café (v1)
  ('t1','T1','dining',2,0,'Intimate window table for two','Front window','Natural light, street view','v1'),
  ('t2','T2','dining',2,0,'Cozy corner nook','Corner','Private, quiet','v1'),
  ('t3','T3','dining',4,1,'Central table with wheelchair access','Central floor','Wide aisles, wheelchair friendly','v1'),
  ('t4','T4','dining',4,0,'Bright patio table','Patio','Outdoor seating, fresh air','v1'),
  -- Harbour View Restaurant (v2)
  ('t5','T1','dining',2,0,'Couples table by the window','Front window','Harbour view, candlelit','v2'),
  ('t6','T2','dining',4,0,'Terrace table for four','Harbour terrace','Open-air, sea breeze','v2'),
  ('t7','T3','dining',6,1,'Semi-private booth','Back area','Booth seating, accessible','v2'),
  ('t8','T4','dining',6,0,'Open dining area table','Main floor','Lively atmosphere','v2'),
  ('t9','T5','dining',8,1,'Private dining room','Private room','Fully accessible, private, AV available','v2'),
  -- The Grand Hotel Bistro (v3)
  ('t10','T1','dining',4,0,'Garden terrace table','Garden terrace','Outdoor, garden view','v3'),
  ('t11','T2','dining',2,0,'Bar counter seats','Bar area','Counter seating, social atmosphere','v3'),
  ('t12','T3','dining',6,1,'Grand Hall round table','Grand Hall','Elegant décor, accessible, tableside service','v3'),
  ('t13','T4','dining',8,0,'Private banquet table','Banquet room','Large group, formal setting, butler service','v3'),
  -- Spice Route Kitchen (v5)
  ('t14','T1','dining',2,0,'Street-side table for two','Front window','Authentic street view, cosy setting','v5'),
  ('t15','T2','dining',4,0,'Round family table','Central floor','Warm lighting, family-friendly','v5'),
  ('t16','T3','dining',4,1,'Accessible corner table','Corner','Wheelchair friendly, wide clearance','v5'),
  ('t17','T4','dining',6,0,'Long sharing table','Sharing area','Communal dining, vibrant atmosphere','v5'),
  ('t18','T5','dining',2,0,'Tandoor-side counter','Kitchen counter','Watch the chefs, open kitchen experience','v5'),
  -- The Rooftop Terrace (v6)
  ('t19','T1','dining',2,0,'Romantic edge table','Rooftop edge','Unobstructed city panorama, intimate','v6'),
  ('t20','T2','dining',2,0,'Sunset couples table','West terrace','Front-row sunset views','v6'),
  ('t21','T3','dining',4,1,'Central rooftop table','Central deck','Open air, accessible, city views all round','v6'),
  ('t22','T4','dining',4,0,'Canopy booth','Shaded canopy','Covered, romantic mood lighting','v6'),
  ('t23','T5','dining',6,0,'Group terrace table','East terrace','Large group, morning city skyline views','v6'),
  ('t24','T6','dining',8,1,'Private dining cabana','Private cabana','Fully enclosed, accessible, AV available, butler service','v6'),
  -- Bean & Brew (v7)
  ('t25','T1','dining',2,0,'Barista bar stools','Bar counter','Watch the baristas, buzzy social vibe','v7'),
  ('t26','T2','dining',4,0,'Booth table','Side booth','Cosy booth seating, quiet corner','v7'),
  ('t27','T3','dining',2,1,'Accessible café table','Ground level','Wheelchair accessible, wide clearance','v7');

-- ── Seed: Work Desks (all with price_per_hour in INR) ────────────────────────
INSERT OR IGNORE INTO tables (id, number, type, capacity, is_accessible, description, location, amenities, price_per_hour, venue_id) VALUES
  -- The Garden Café (v1) — casual café desk pricing
  ('d1','D1','work_desk',1,0,'Quiet solo desk','Quiet zone','Power outlet, USB charging, complimentary water',120,'v1'),
  ('d2','D2','work_desk',1,0,'Window-facing solo desk','Window area','Natural light, power outlet, garden view',150,'v1'),
  ('d3','D3','work_desk',1,1,'Accessible solo desk','Ground floor','Wheelchair accessible, height-adjustable, USB charging',120,'v1'),
  -- The Grand Hotel Bistro (v3) — premium hotel workspace
  ('d4','D4','work_desk',2,0,'Executive collaboration desk','Business lounge','Large surface, dual power, high-speed Wi-Fi, printing',250,'v3'),
  -- Urban Co-Work Café (v4) — professional coworking rates
  ('d5','D5','work_desk',1,0,'Semi-private pod','Pod area','Acoustic dividers, power, USB, locker, 1 Gbps Wi-Fi',220,'v4'),
  ('d6','D6','work_desk',1,0,'Standard desk','Main area','Power outlet, 1 Gbps Wi-Fi, ergonomic chair',180,'v4'),
  ('d7','D7','work_desk',1,0,'Standing desk','Standing zone','Height-adjustable, power outlet, anti-fatigue mat',200,'v4'),
  ('d8','D8','work_desk',2,1,'Accessible collab space','Accessible zone','Fully accessible, wide clearance, dual power, USB',220,'v4'),
  -- Bean & Brew (v7) — café hot-desk pricing
  ('d9','D9','work_desk',1,0,'Solo café desk','Window nook','Natural light, power outlet, fast Wi-Fi, coffee included',150,'v7'),
  ('d10','D10','work_desk',1,1,'Accessible café desk','Ground level','Accessible, power outlet, USB charging, coffee included',150,'v7');
