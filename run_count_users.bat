SET ORACLE_HOME=C:\oracle\instantclient_19_17
SET PATH=%ORACLE_HOME%;%PATH%
SET SQLPATH=c:\Users\alfi2\Digital Queue Management

cd /d c:\Users\alfi2\Digital Queue Management

sqlplus -S /nolog @count_users_by_role.sql
