-- Add counter assignment to users table for employee-to-counter mapping
-- This allows each employee to be assigned to a specific counter and restrict their view to that counter only

ALTER TABLE USERS ADD (ASSIGNED_COUNTER NUMBER(3));

-- Assign counters to existing employees based on their IDs
-- ID 225 (Logesh) -> Counter 1
-- ID 223 (Balakrishnan) -> Counter 2
-- ID 224 (Hariprasath) -> Counter 3

UPDATE USERS SET ASSIGNED_COUNTER = 1 WHERE id = 225 AND UPPER(ROLE) = 'EMPLOYEE';
UPDATE USERS SET ASSIGNED_COUNTER = 2 WHERE id = 223 AND UPPER(ROLE) = 'EMPLOYEE';
UPDATE USERS SET ASSIGNED_COUNTER = 3 WHERE id = 224 AND UPPER(ROLE) = 'EMPLOYEE';

COMMIT;

-- Verify the updates
SELECT id, username, fullname, role, assigned_counter FROM users WHERE UPPER(role) = 'EMPLOYEE' ORDER BY id;
