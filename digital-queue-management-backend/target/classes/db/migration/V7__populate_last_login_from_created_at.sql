-- V7__populate_last_login_from_created_at.sql
-- Populate LAST_LOGIN for existing users where it's NULL using CREATED_AT
-- Run by Flyway or manually against the database

UPDATE USERS SET LAST_LOGIN = CREATED_AT WHERE LAST_LOGIN IS NULL;
COMMIT;
