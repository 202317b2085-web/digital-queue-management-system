-- Add createdAt and lastLogin columns to USERS table
ALTER TABLE USERS ADD (
    CREATED_AT TIMESTAMP DEFAULT SYSDATE,
    LAST_LOGIN TIMESTAMP
);

-- Update existing records to have a created_at timestamp
UPDATE USERS SET CREATED_AT = SYSDATE WHERE CREATED_AT IS NULL;
COMMIT;
