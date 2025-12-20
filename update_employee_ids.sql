-- Update employee IDs to 1, 2, 3
-- This script reassigns IDs for the three employees to be sequential and simple

BEGIN
  -- Disable foreign key constraints temporarily
  EXECUTE IMMEDIATE 'ALTER TABLE tokens DISABLE CONSTRAINT fk_tokens_user_id';
EXCEPTION WHEN OTHERS THEN
  IF SQLCODE != -2449 THEN
    RAISE;
  END IF;
END;
/

-- Update the IDs
UPDATE users SET id = 1 WHERE username = 'Logesh' AND UPPER(role) = 'EMPLOYEE';
UPDATE users SET id = 2 WHERE username = 'Hariprasath' AND UPPER(role) = 'EMPLOYEE';
UPDATE users SET id = 3 WHERE username = 'Balakrishnan' AND UPPER(role) = 'EMPLOYEE';

COMMIT;

-- Re-enable foreign key constraints
BEGIN
  EXECUTE IMMEDIATE 'ALTER TABLE tokens ENABLE CONSTRAINT fk_tokens_user_id';
EXCEPTION WHEN OTHERS THEN
  IF SQLCODE != -2449 THEN
    RAISE;
  END IF;
END;
/

-- Verify the changes
SELECT id, username, fullname, role FROM users WHERE UPPER(role) = 'EMPLOYEE' ORDER BY id;
