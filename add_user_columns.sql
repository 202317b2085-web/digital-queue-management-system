-- Manual migration script to add CREATED_AT and LAST_LOGIN columns to USERS table
-- Run this script directly in SQLPlus or your database client

-- Add CREATED_AT column
ALTER TABLE DQMS_USERS.USERS ADD (CREATED_AT TIMESTAMP DEFAULT SYSDATE);

-- Add LAST_LOGIN column  
ALTER TABLE DQMS_USERS.USERS ADD (LAST_LOGIN TIMESTAMP);

-- Update existing records to have a created_at timestamp
UPDATE DQMS_USERS.USERS SET CREATED_AT = SYSDATE WHERE CREATED_AT IS NULL;

-- Commit the changes
COMMIT;

-- Verify the columns were added
DESC DQMS_USERS.USERS;
