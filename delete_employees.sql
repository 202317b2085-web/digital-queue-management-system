-- SQL Script to DELETE all EMPLOYEE role users
-- WARNING: This will permanently delete all employees from the system
-- Database: Oracle (XEPDB1)

-- First, check how many will be deleted
SELECT COUNT(*) AS "EMPLOYEES_TO_DELETE"
FROM users 
WHERE UPPER(role) = 'EMPLOYEE';

-- Delete all EMPLOYEE role users
DELETE FROM users 
WHERE UPPER(role) = 'EMPLOYEE';

-- Commit the changes
COMMIT;

-- Verify deletion
SELECT COUNT(*) AS "REMAINING_EMPLOYEES"
FROM users 
WHERE UPPER(role) = 'EMPLOYEE';

-- Show remaining users by role
SELECT 
  role AS "ROLE",
  COUNT(*) AS "COUNT"
FROM users
GROUP BY role
ORDER BY "COUNT" DESC;
