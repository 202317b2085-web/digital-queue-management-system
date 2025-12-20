-- Remove ALL duplicates - keep only first occurrence of each email
DELETE FROM USERS u1 WHERE ID NOT IN (
  SELECT MIN(ID) FROM USERS u2 WHERE u1.EMAIL = u2.EMAIL
);
COMMIT;

-- Now add the unique constraint
ALTER TABLE USERS ADD CONSTRAINT uk_users_email UNIQUE (EMAIL);

-- Verify - should have no duplicates now
SELECT EMAIL, COUNT(*) FROM USERS GROUP BY EMAIL HAVING COUNT(*) > 1;
COMMIT;
EXIT;
