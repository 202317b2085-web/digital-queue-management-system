SET PAGESIZE 200
SET LINESIZE 200
SELECT owner, table_name FROM all_tables WHERE table_name IN ('BRANCHES','SERVICES','USERS','TOKENS') ORDER BY owner, table_name;
SELECT owner, synonym_name, table_owner, table_name FROM all_synonyms WHERE synonym_name IN ('BRANCHES','SERVICES','USERS','TOKENS') ORDER BY owner, synonym_name;
EXIT;
