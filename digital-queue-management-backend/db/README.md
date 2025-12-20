# Database scripts for Digital Queue Management Backend

This folder contains SQL scripts to create the application schema user and the initial schema for Oracle XE (PDB such as `XEPDB1`). Run these scripts in the order shown below.

Files
- `create_user_and_privs.sql` — create `dqms_user` and grant minimal object privileges. Run this as `SYSDBA` connected to the PDB.
- `init_schema.sql` — DDL for `branches`, `services`, `users`, `tokens` and a trigger to maintain `updated_at`. Run this as `dqms_user`.

Important: These scripts assume Oracle XE and the default `USERS` tablespace. Adjust tablespace names, quotas and privileges for production.

1) Determine the PDB/service name

Connect as SYSDBA and list pluggable databases to identify the right PDB (commonly `XEPDB1` on XE):

```powershell
sqlplus sys/YourSysPassword@//localhost:1521/XEPDB1 as sysdba
SELECT NAME, OPEN_MODE FROM V$PDBS;
```

If the PDB is not open, open it:

```sql
ALTER PLUGGABLE DATABASE XEPDB1 OPEN;
```

2) Create (or reset) the application user

Run the `create_user_and_privs.sql` script as SYSDBA while connected to the PDB:

```powershell
sqlplus sys/YourSysPassword@//localhost:1521/XEPDB1 as sysdba
@"C:/Users/alfi2/Digital Queue Management/digital-queue-management-backend/db/create_user_and_privs.sql"
```

If the user already exists, instead run the following to reset password and unlock:

```sql
ALTER USER dqms_user IDENTIFIED BY "dqms123456";
ALTER USER dqms_user ACCOUNT UNLOCK;
```

3) Run the schema DDL as `dqms_user`

Connect as the application user and run `init_schema.sql`:

```powershell
sqlplus dqms_user/dqms123456@//localhost:1521/XEPDB1
@"C:/Users/alfi2/Digital Queue Management/digital-queue-management-backend/db/init_schema.sql"
```

If your path contains spaces and `@"..."` causes issues, copy the SQL files to a simpler path (eg. `C:\scripts`) and run from there.

4) Verify connectivity

From command line:

```powershell
sqlplus dqms_user/dqms123456@//localhost:1521/XEPDB1
SELECT 1 FROM DUAL;
```

In SQL Developer set the connection to use `Service name`=`XEPDB1` (host `localhost`, port `1521`), username `dqms_user` and the password.

5) Spring Boot configuration

We updated `src/main/resources/application-local.yml` with an example Oracle datasource. Example snippet:

```yaml
spring:
  datasource:
    url: jdbc:oracle:thin:@//localhost:1521/XEPDB1
    username: dqms_user
    password: dqms123456
    driver-class-name: oracle.jdbc.OracleDriver
  jpa:
    hibernate:
      ddl-auto: none
    properties:
      hibernate:
        dialect: org.hibernate.dialect.Oracle12cDialect
```

Notes:
- `ddl-auto: none` prevents Hibernate from modifying schema. Use `update` only for quick local experiments.
- Use environment variables or a secrets store for passwords in non-local environments.

6) Oracle JDBC driver (ojdbc)

Oracle JDBC drivers are not always available on Maven Central. Options:

- Add dependency if your environment can access Oracle Maven repo (you must accept Oracle licenses).

Example `pom.xml` snippet (if the artifact is available to your build):

```xml
<dependency>
  <groupId>com.oracle.database.jdbc</groupId>
  <artifactId>ojdbc8</artifactId>
  <version>19.8.0.0</version>
</dependency>
```

- If Maven cannot download the driver, download `ojdbc8.jar` or `ojdbc11.jar` from Oracle and install to your local Maven repository:

```powershell
mvn install:install-file -Dfile=C:\path\to\ojdbc8.jar -DgroupId=com.oracle.database.jdbc -DartifactId=ojdbc8 -Dversion=19.8.0.0 -Dpackaging=jar
```

After installing, include the dependency in `pom.xml` as shown above.

7) Optional: Flyway

If you want the application to apply migrations automatically, add `org.flywaydb:flyway-core` to `pom.xml` and move `init_schema.sql` to `src/main/resources/db/migration/V1__init_schema.sql`. Flyway will run migrations on application startup.

8) Troubleshooting ORA-01017

- Ensure you created/reset the user inside the PDB (`XEPDB1`) not the CDB root; otherwise the PDB connection will not see the local user.
- Check account status:

```sql
SELECT USERNAME, ACCOUNT_STATUS FROM DBA_USERS WHERE USERNAME='DQMS_USER';
```

- Unlock/reset if `EXPIRED` or `LOCKED`:

```sql
ALTER USER dqms_user IDENTIFIED BY "dqms123456" ACCOUNT UNLOCK;
```

If you want, I can update `pom.xml` to add Flyway and optionally add the ojdbc dependency placeholder — tell me and I will patch `pom.xml` next.
