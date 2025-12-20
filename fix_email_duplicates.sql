-- Remove duplicates, keeping only the first (lowest ID)
DELETE FROM USERS WHERE EMAIL = 'arshiyau58@gmail.com' AND ID NOT IN (
  SELECT MIN(ID) FROM USERS WHERE EMAIL = 'arshiyau58@gmail.com' GROUP BY EMAIL
);
COMMIT;

-- Check other duplicate emails
SELECT EMAIL, COUNT(*) as cnt FROM USERS GROUP BY EMAIL HAVING COUNT(*) > 1;

-- Add UNIQUE constraint on EMAIL
ALTER TABLE USERS ADD CONSTRAINT uk_users_email UNIQUE (EMAIL);

-- Verify the fix
SELECT EMAIL, COUNT(*) FROM USERS GROUP BY EMAIL ORDER BY COUNT(*) DESC;
EXIT;
