-- Add password reset columns to USERS table
ALTER TABLE USERS ADD (
    RESET_TOKEN VARCHAR2(255),
    RESET_TOKEN_EXPIRY TIMESTAMP
);

-- Add index for reset token lookup
CREATE INDEX idx_reset_token ON USERS(RESET_TOKEN);

-- Verify the columns were added
DESCRIBE USERS;
