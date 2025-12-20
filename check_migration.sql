SET HEADING OFF FEEDBACK OFF PAGESIZE 0 LINESIZE 1000 ECHO OFF VERIFY OFF TRIMSPOOL ON
SELECT installed_rank, version, description, success FROM dqms_users.flyway_schema_history ORDER BY installed_rank;
SELECT table_name FROM user_tables;
EXIT;
