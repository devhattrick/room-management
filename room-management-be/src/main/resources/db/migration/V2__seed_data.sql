-- ============================================================
-- Seed Data
-- ============================================================

-- Default admin user (password: admin123)
-- password: admin123 (BCrypt strength 10)
INSERT INTO users (name, username, password, email, role, is_active)
VALUES
  ('Administrator', 'admin',      '$2a$10$bUibTMQzsGN3U08f5qetu.JPexlr6clt9ssZIUOT.JuxaNbACP5Ja', 'admin@hotel.com',      'ADMIN',        TRUE),
  ('Hotel Manager', 'manager',    '$2a$10$bUibTMQzsGN3U08f5qetu.JPexlr6clt9ssZIUOT.JuxaNbACP5Ja', 'manager@hotel.com',    'MANAGER',      TRUE),
  ('Front Desk',    'frontdesk',  '$2a$10$bUibTMQzsGN3U08f5qetu.JPexlr6clt9ssZIUOT.JuxaNbACP5Ja', 'frontdesk@hotel.com',  'FRONT_DESK',   TRUE),
  ('Housekeeping',  'housekeeper','$2a$10$bUibTMQzsGN3U08f5qetu.JPexlr6clt9ssZIUOT.JuxaNbACP5Ja', 'hk@hotel.com',         'HOUSEKEEPING', TRUE);

-- Rooms - Floor 1 (Standard)
INSERT INTO rooms (room_number, room_type, price_per_night, weekend_price, status, max_guests, floor)
VALUES
  ('101', 'STANDARD', 1200.00, 1500.00, 'VACANT', 2, 1),
  ('102', 'STANDARD', 1200.00, 1500.00, 'VACANT', 2, 1),
  ('103', 'STANDARD', 1200.00, 1500.00, 'DIRTY',  2, 1),
  ('104', 'STANDARD', 1200.00, 1500.00, 'VACANT', 2, 1),
  ('105', 'STANDARD', 1200.00, 1500.00, 'CLEAN',  2, 1),
  ('106', 'STANDARD', 1200.00, 1500.00, 'VACANT', 2, 1);

-- Rooms - Floor 2 (Deluxe)
INSERT INTO rooms (room_number, room_type, price_per_night, weekend_price, status, max_guests, floor)
VALUES
  ('201', 'DELUXE', 2500.00, 3000.00, 'VACANT',      3, 2),
  ('202', 'DELUXE', 2500.00, 3000.00, 'OCCUPIED',    3, 2),
  ('203', 'DELUXE', 2500.00, 3000.00, 'RESERVED',    3, 2),
  ('204', 'DELUXE', 2500.00, 3000.00, 'MAINTENANCE', 3, 2),
  ('205', 'DELUXE', 2500.00, 3000.00, 'VACANT',      3, 2),
  ('206', 'DELUXE', 2500.00, 3000.00, 'CLEAN',       3, 2);

-- Rooms - Floor 3 (Suite)
INSERT INTO rooms (room_number, room_type, price_per_night, weekend_price, status, max_guests, floor)
VALUES
  ('301', 'SUITE', 5500.00, 6500.00, 'VACANT',   4, 3),
  ('302', 'SUITE', 5500.00, 6500.00, 'OCCUPIED', 4, 3),
  ('303', 'SUITE', 6500.00, 7500.00, 'VACANT',   6, 3);
