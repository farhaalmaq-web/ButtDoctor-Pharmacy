-- =========================================================
-- ButtDoctor Pharmacy - starter products (32 items, 4 categories)
-- Run AFTER setup.sql. Safe to run again (existing ids are skipped).
-- After this, add / edit / remove products from the admin page.
-- =========================================================

insert into public.products (id, name, category, type, pack, price, icon, rx) overriding system value values
  (1, 'Paracetamol 500mg Tablets', 'Medicines', 'Tablets & Capsules', '20 tablets', 90, '💊', false),
  (2, 'Amoxicillin 500mg Capsules', 'Medicines', 'Tablets & Capsules', '10 capsules', 320, '💊', true),
  (3, 'Dry Cough Syrup', 'Medicines', 'Syrups', '120 ml', 210, '🧪', false),
  (4, 'Children''s Paracetamol Syrup', 'Medicines', 'Syrups', '60 ml', 140, '🧪', false),
  (5, 'Insulin Injection (Regular)', 'Medicines', 'Injections', '10 ml vial', 1450, '💉', true),
  (6, 'Vitamin B12 Injection', 'Medicines', 'Injections', '5 ampoules', 380, '💉', true),
  (7, 'Antibiotic Skin Ointment', 'Medicines', 'Ointments', '20 g tube', 230, '🧴', false),
  (8, 'Pain Relief Gel', 'Medicines', 'Ointments', '50 g tube', 390, '🧴', false),
  (9, 'Digital BP Monitor (Arm)', 'Medical Devices', 'BP Monitors', '1 unit', 6500, '🩺', false),
  (10, 'Wrist BP Monitor', 'Medical Devices', 'BP Monitors', '1 unit', 4800, '🩺', false),
  (11, 'Glucometer Kit with 10 Strips', 'Medical Devices', 'Glucometers', '1 kit', 3200, '🩸', false),
  (12, 'Glucose Test Strips', 'Medical Devices', 'Glucometers', '50 strips', 2400, '🩸', false),
  (13, 'Digital Thermometer', 'Medical Devices', 'Thermometers', '1 unit', 450, '🌡️', false),
  (14, 'Infrared Forehead Thermometer', 'Medical Devices', 'Thermometers', '1 unit', 3800, '🌡️', false),
  (15, 'Compressor Nebulizer', 'Medical Devices', 'Nebulizers', '1 unit', 5200, '💨', false),
  (16, 'Nebulizer Mask Kit', 'Medical Devices', 'Nebulizers', 'Adult + child masks', 650, '💨', false),
  (17, 'Daily Multivitamin Tablets', 'Vitamins & Supplements', 'Multivitamins', '30 tablets', 850, '🍊', false),
  (18, 'Kids Multivitamin Syrup', 'Vitamins & Supplements', 'Multivitamins', '120 ml', 520, '🍊', false),
  (19, 'Calcium + Vitamin D3', 'Vitamins & Supplements', 'Calcium', '30 tablets', 690, '🥛', false),
  (20, 'Calcium Chewable Tablets', 'Vitamins & Supplements', 'Calcium', '60 tablets', 980, '🥛', false),
  (21, 'Whey Protein Powder', 'Vitamins & Supplements', 'Protein', '1 kg', 7500, '💪', false),
  (22, 'Protein Bars', 'Vitamins & Supplements', 'Protein', 'Box of 6', 1200, '💪', false),
  (23, 'Omega-3 Fish Oil', 'Vitamins & Supplements', 'Omega-3', '60 softgels', 1650, '🐟', false),
  (24, 'Omega-3 Kids Gummies', 'Vitamins & Supplements', 'Omega-3', '45 gummies', 1100, '🐟', false),
  (41, 'Gentle Face Wash', 'Skin & Beauty', 'Face Wash', '100 ml', 520, '🫧', false),
  (42, 'Oil-Control Face Wash', 'Skin & Beauty', 'Face Wash', '150 ml', 690, '🫧', false),
  (43, 'Sunscreen SPF 50', 'Skin & Beauty', 'Sunscreen', '50 ml', 1350, '☀️', false),
  (44, 'Sunscreen Gel SPF 30', 'Skin & Beauty', 'Sunscreen', '75 ml', 950, '☀️', false),
  (45, 'Daily Moisturiser', 'Skin & Beauty', 'Moisturisers', '100 ml', 880, '🧴', false),
  (46, 'Aloe Vera Gel', 'Skin & Beauty', 'Moisturisers', '150 g', 450, '🧴', false),
  (47, 'Acne Spot Treatment Gel', 'Skin & Beauty', 'Acne Care', '15 g', 620, '✨', false),
  (48, 'Salicylic Acid Cleanser', 'Skin & Beauty', 'Acne Care', '120 ml', 990, '✨', false)
on conflict (id) do nothing;

-- Make new products continue after the highest id
select setval(pg_get_serial_sequence('public.products', 'id'), (select max(id) from public.products));
