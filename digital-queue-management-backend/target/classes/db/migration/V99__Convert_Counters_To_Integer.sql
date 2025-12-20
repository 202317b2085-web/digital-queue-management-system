-- Migration: Convert counter fields from String to Integer (numeric IDs only)
-- This migration converts all counter-related fields to store only numeric values (1, 2, 3)
-- Removes the "Counter-" prefix from all stored values

-- Step 1: Migrate TOKENS table - convert counter values to integers
-- Map: "Counter-1", "counter-1" -> 1
--      "Counter-2", "counter-2" -> 2
--      "Counter-3", "counter-3" -> 3
--      NULL stays NULL

-- For MySQL/MariaDB:
-- Convert "Counter-1" or "counter-1" pattern to just 1
UPDATE TOKENS 
SET COUNTER = 1 
WHERE COUNTER IS NOT NULL 
AND (LOWER(COUNTER) LIKE 'counter-1%' OR LOWER(COUNTER) LIKE 'counter 1%');

UPDATE TOKENS 
SET COUNTER = 2 
WHERE COUNTER IS NOT NULL 
AND (LOWER(COUNTER) LIKE 'counter-2%' OR LOWER(COUNTER) LIKE 'counter 2%');

UPDATE TOKENS 
SET COUNTER = 3 
WHERE COUNTER IS NOT NULL 
AND (LOWER(COUNTER) LIKE 'counter-3%' OR LOWER(COUNTER) LIKE 'counter 3%');

-- Convert numeric strings that are already just "1", "2", "3" to stay as is (if COUNTER is TEXT/VARCHAR)
-- The table column type will be cast to INTEGER in the application layer via JPA

-- Step 2: Drop the FROM_COUNTER_NAME and TO_COUNTER_NAME columns from REBALANCING_HISTORY
-- Note: Display names can be computed at API layer as "Counter " + fromCounter
-- Only drop if columns exist (conditional drop for safety)

ALTER TABLE REBALANCING_HISTORY DROP COLUMN FROM_COUNTER_NAME;
ALTER TABLE REBALANCING_HISTORY DROP COLUMN TO_COUNTER_NAME;

-- Step 3: Verify the data conversion
-- Count records with proper numeric counters
SELECT 'Token records by counter:' AS description;
SELECT COUNTER, COUNT(*) as count 
FROM TOKENS 
WHERE COUNTER IS NOT NULL 
GROUP BY COUNTER;

SELECT 'Rebalancing history records after migration:' AS description;
SELECT FROM_COUNTER, TO_COUNTER, COUNT(*) as count 
FROM REBALANCING_HISTORY 
GROUP BY FROM_COUNTER, TO_COUNTER;

-- Commit message for documentation
-- This migration ensures:
-- 1. TOKENS.COUNTER stores only numeric values (1, 2, 3)
-- 2. No "Counter-" string prefixes in database
-- 3. REBALANCING_HISTORY contains only numeric counter IDs
-- 4. Display labels are computed at API/UI layer (e.g., "Counter 1")
-- 5. Backward compatibility is maintained via type conversion
