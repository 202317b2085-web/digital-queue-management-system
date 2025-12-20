-- Disable foreign key constraints temporarily
ALTER TABLE TOKENS DISABLE CONSTRAINT FK_TOKENS_USER;

-- Remove ALL duplicates - keep only first occurrence of each email  
DELETE FROM USERS WHERE EMAIL IN (
  SELECT EMAIL FROM USERS GROUP BY EMAIL HAVING COUNT(*) > 1
) AND ID NOT IN (
  SELECT MIN(ID) FROM USERS GROUP BY EMAIL
);
COMMIT;

-- Re-enable foreign key constraint
ALTER TABLE TOKENS ENABLE CONSTRAINT FK_TOKENS_USER;

-- Now add the unique constraint on EMAIL
ALTER TABLE USERS ADD CONSTRAINT uk_users_email UNIQUE (EMAIL);

-- Verify - should have no duplicates now
SELECT EMAIL, COUNT(*) FROM USERS GROUP BY EMAIL HAVING COUNT(*) > 1;
COMMIT;
EXIT;
