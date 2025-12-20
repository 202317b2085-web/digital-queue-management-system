SET ECHO ON;
SET PAGESIZE 50;

SELECT USER FROM dual;

SELECT table_name FROM user_tables WHERE table_name IN ('USERS', 'BRANCHES', 'SERVICES', 'TOKENS');

DESC users;
DESC branches;
DESC services;  
DESC tokens;

SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM branches;
SELECT COUNT(*) FROM services;
SELECT COUNT(*) FROM tokens;

EXIT;
