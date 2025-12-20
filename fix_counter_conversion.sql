-- Fix script: Convert remaining string counters to numeric values
-- This script will convert all "Counter-X" format to numeric (1, 2, 3)

-- Step 1: Convert Counter-1 and variations to 1
UPDATE TOKENS 
SET COUNTER = '1' 
WHERE COUNTER IS NOT NULL 
AND (LOWER(COUNTER) LIKE 'counter-1%' OR LOWER(COUNTER) LIKE 'counter 1%');

-- Step 2: Convert Counter-2 and variations to 2
UPDATE TOKENS 
SET COUNTER = '2' 
WHERE COUNTER IS NOT NULL 
AND (LOWER(COUNTER) LIKE 'counter-2%' OR LOWER(COUNTER) LIKE 'counter 2%');

-- Step 3: Convert Counter-3 and variations to 3
UPDATE TOKENS 
SET COUNTER = '3' 
WHERE COUNTER IS NOT NULL 
AND (LOWER(COUNTER) LIKE 'counter-3%' OR LOWER(COUNTER) LIKE 'counter 3%');

-- Step 4: Commit all changes
COMMIT;

-- Step 5: Verify no string counters remain
SELECT 'Remaining string counters:' as check_description;
SELECT COUNT(*) as string_counter_count 
FROM TOKENS 
WHERE COUNTER IS NOT NULL AND COUNTER LIKE '%Counter%';

-- Step 6: Show counter distribution after conversion
SELECT 'Counter distribution after conversion:' as check_description;
SELECT COUNTER, COUNT(*) as count 
FROM TOKENS 
WHERE COUNTER IS NOT NULL 
GROUP BY COUNTER 
ORDER BY COUNTER;

-- Step 7: Drop the counter name columns from REBALANCING_HISTORY
ALTER TABLE REBALANCING_HISTORY DROP COLUMN FROM_COUNTER_NAME;
ALTER TABLE REBALANCING_HISTORY DROP COLUMN TO_COUNTER_NAME;

-- Step 8: Commit column drops
COMMIT;

-- Step 9: Verify columns are dropped
SELECT 'Verification: Counter name columns should not exist:' as check_description;
SELECT COUNT(*) as counter_name_columns_count
FROM USER_TAB_COLUMNS 
WHERE TABLE_NAME = 'REBALANCING_HISTORY' 
AND COLUMN_NAME IN ('FROM_COUNTER_NAME', 'TO_COUNTER_NAME');

-- Final verification
SELECT 'Final verification complete' as status;
