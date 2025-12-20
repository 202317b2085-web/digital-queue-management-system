CONNECT sys/oracle@XE AS SYSDBA

-- 1. Count all users by role
SELECT 
  UPPER(role) as role,
  COUNT(*) as total_users
FROM users
GROUP BY UPPER(role)
ORDER BY total_users DESC;

-- 2. Summary statistics
SELECT 
  'TOTAL USERS' as metric,
  COUNT(*) as count
FROM users
UNION ALL
SELECT 
  'CUSTOMERS' as metric,
  COUNT(*) as count
FROM users
WHERE UPPER(role) = 'CUSTOMER'
UNION ALL
SELECT 
  'EMPLOYEES' as metric,
  COUNT(*) as count
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
UNION ALL
SELECT 
  'ADMINS' as metric,
  COUNT(*) as count
FROM users
WHERE UPPER(role) = 'ADMIN';

-- 3. Employee counter assignment verification
SELECT 
  id,
  username,
  assigned_counter,
  CASE 
    WHEN id = 225 AND assigned_counter = 1 THEN 'CORRECT (Logesh Counter 1)'
    WHEN id = 223 AND assigned_counter = 2 THEN 'CORRECT (Balakrishnan Counter 2)'
    WHEN id = 224 AND assigned_counter = 3 THEN 'CORRECT (Hariprasath Counter 3)'
    WHEN assigned_counter IS NULL THEN 'NOT ASSIGNED'
    ELSE 'INCORRECT'
  END as verification
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
ORDER BY id;

EXIT;
