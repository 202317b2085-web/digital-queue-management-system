Start-all script

Purpose
- Run Flyway migrations and start backend and frontend dev servers in separate PowerShell windows.

Usage
1. Open PowerShell.
2. (Optional) set execution policy for this session if scripts are blocked:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

3. Run the script from the workspace root:

```powershell
cd 'C:\Users\alfi2\Digital Queue Management'
powershell -ExecutionPolicy Bypass -File .\scripts\start-all.ps1
```

Notes
- Requires `mvn` and `npm` on PATH.
- Oracle DB must be running and reachable at the URL configured in `application-local.yml` (default: `jdbc:oracle:thin:@//localhost:1521/XEPDB1`).
- The script uses the Flyway Maven plugin defined in `pom.xml`. If you need to override credentials, run `mvn flyway:migrate` manually with `-Dflyway.*` properties before running the script.
