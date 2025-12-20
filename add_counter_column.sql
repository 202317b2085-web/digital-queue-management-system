ALTER TABLE users ADD (assigned_counter NUMBER(3));

UPDATE users SET assigned_counter = 1 WHERE id = 225;
UPDATE users SET assigned_counter = 2 WHERE id = 223;
UPDATE users SET assigned_counter = 3 WHERE id = 224;

COMMIT;

PROMPT ===== ASSIGNED_COUNTER COLUMN ADDED =====
DESCRIBE users;
