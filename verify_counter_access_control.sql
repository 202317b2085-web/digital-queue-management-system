-- Verification script for counter-based access control implementation
-- This script verifies that employees are assigned to their respective counters

-- 1. Check if ASSIGNED_COUNTER column was added to USERS table
DESCRIBE USERS;

-- 2. Verify employee counter assignments
SELECT 
  id,
  username,
  fullname,
  email,
  role,
  assigned_counter,
  created_at
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
ORDER BY id;

-- 3. Verify counter assignments match requirements
-- ID: 225 - Logesh should be assigned to Counter 1
-- ID: 223 - Balakrishnan should be assigned to Counter 2
-- ID: 224 - Hariprasath should be assigned to Counter 3
SELECT 
  id,
  username,
  assigned_counter,
  CASE 
    WHEN id = 225 AND assigned_counter = 1 THEN '✓ Correct (Logesh → Counter 1)'
    WHEN id = 223 AND assigned_counter = 2 THEN '✓ Correct (Balakrishnan → Counter 2)'
    WHEN id = 224 AND assigned_counter = 3 THEN '✓ Correct (Hariprasath → Counter 3)'
    ELSE '✗ Incorrect Assignment'
  END as verification
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
ORDER BY id;

-- 4. Count tokens per counter to verify distribution
SELECT 
  assigned_counter as counter,
  COUNT(*) as total_tokens,
  SUM(CASE WHEN status = 'WAITING' THEN 1 ELSE 0 END) as waiting_tokens,
  SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) as active_tokens,
  SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_tokens,
  SUM(CASE WHEN status = 'HOLD' THEN 1 ELSE 0 END) as held_tokens,
  SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled_tokens
FROM tokens
WHERE assigned_counter IS NOT NULL
GROUP BY assigned_counter
ORDER BY counter;

-- 5. Sample tokens for each counter (showing first 5)
SELECT 
  t.id,
  t.token_number,
  t.assigned_counter,
  t.status,
  t.service_code,
  t.created_at,
  u.username as employee_assigned
FROM tokens t
LEFT JOIN users u ON u.assigned_counter = t.assigned_counter AND UPPER(u.role) = 'EMPLOYEE'
WHERE t.assigned_counter IS NOT NULL
ORDER BY t.assigned_counter, t.created_at DESC
FETCH FIRST 15 ROWS ONLY;

-- 6. Verify no NULL assigned_counter for employees (they must all have one)
SELECT 
  COUNT(*) as employees_without_counter
FROM users
WHERE UPPER(role) = 'EMPLOYEE'
  AND (assigned_counter IS NULL OR assigned_counter = 0);

-- 7. Check database schema for USERS and TOKENS tables
SELECT 
  column_name,
  data_type,
  nullable
FROM user_tab_cols
WHERE table_name IN ('USERS', 'TOKENS')
  AND (column_name IN ('ASSIGNED_COUNTER', 'ID', 'USERNAME', 'ROLE') OR column_name LIKE '%COUNTER%')
ORDER BY table_name, column_id;
