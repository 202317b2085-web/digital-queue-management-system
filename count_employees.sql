-- SQL Query to count EMPLOYEE role users in the database
-- Database: Oracle (XEPDB1)
-- Connection: dqms_users / dqms_password

-- 1. Count total EMPLOYEE role users
SELECT COUNT(*) AS "TOTAL_EMPLOYEES"
FROM users 
WHERE UPPER(role) = 'EMPLOYEE';

-- 2. List all EMPLOYEE role users with details
SELECT 
  id AS "ID",
  username AS "USERNAME",
  fullname AS "FULL_NAME",
  email AS "EMAIL",
  role AS "ROLE",
  branch_id AS "BRANCH_ID"
FROM users 
WHERE UPPER(role) = 'EMPLOYEE'
ORDER BY id;

-- 3. Employee count by branch
SELECT 
  COALESCE(b.name, 'Unassigned') AS "BRANCH_NAME",
  COUNT(u.id) AS "EMPLOYEE_COUNT"
FROM users u
LEFT JOIN branches b ON u.branch_id = b.id
WHERE UPPER(u.role) = 'EMPLOYEE'
GROUP BY b.name
ORDER BY "EMPLOYEE_COUNT" DESC;

-- 4. Summary of all user roles
SELECT 
  role AS "ROLE",
  COUNT(*) AS "COUNT"
FROM users
GROUP BY role
ORDER BY "COUNT" DESC;
