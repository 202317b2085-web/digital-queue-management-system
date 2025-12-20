-- Query to count users by role in the database

-- 1. Count all users by role
SELECT 
  UPPER(role) as role,
  COUNT(*) as total_users
FROM users
GROUP BY UPPER(role)
ORDER BY total_users DESC;

-- 2. Detailed breakdown with additional info
SELECT 
  UPPER(role) as role,
  COUNT(*) as total_users,
  SUM(CASE WHEN assigned_counter IS NOT NULL THEN 1 ELSE 0 END) as with_counter_assignment,
  SUM(CASE WHEN branch_id IS NOT NULL THEN 1 ELSE 0 END) as with_branch_assignment
FROM users
GROUP BY UPPER(role)
ORDER BY role;

-- 3. List all users with their roles and assignments
SELECT 
  id,
  username,
  fullname,
  email,
  UPPER(role) as role,
  branch_id,
  assigned_counter,
  created_at
FROM users
ORDER BY UPPER(role), id;

-- 4. Employees with their counter assignments (with names)
SELECT 
  id,
  username,
  fullname,
  assigned_counter as counter,
  CASE 
    WHEN assigned_counter = 1 THEN 'Counter 1'
    WHEN assigned_counter = 2 THEN 'Counter 2'
    WHEN assigned_counter = 3 THEN 'Counter 3'
    ELSE 'Not Assigned'
  END as counter_name,
  created_at
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
ORDER BY id;

-- 5. Summary statistics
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

-- 6. Employee counter assignment verification
SELECT 
  id,
  username,
  assigned_counter,
  CASE 
    WHEN id = 225 AND assigned_counter = 1 THEN '✓ CORRECT (Logesh → Counter 1)'
    WHEN id = 223 AND assigned_counter = 2 THEN '✓ CORRECT (Balakrishnan → Counter 2)'
    WHEN id = 224 AND assigned_counter = 3 THEN '✓ CORRECT (Hariprasath → Counter 3)'
    WHEN assigned_counter IS NULL THEN '✗ NOT ASSIGNED'
    ELSE '✗ INCORRECT'
  END as verification
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
ORDER BY id;
