Param(
    [string]$BackendPath = "C:\Users\alfi2\Digital Queue Management\digital-queue-management-backend",
    [string]$FrontendPath = "C:\Users\alfi2\Digital Queue Management\digital-queue-management-frontend\digital-queue-management-frontend",
    [ValidateSet('mvn','jar')][string]$RunMode = 'mvn',
    [string]$Profile = "local"
)

Write-Host "Starting automated dev environment..."

# Check prerequisites
if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
    Write-Error "Maven (mvn) not found in PATH. Install Maven or add it to PATH before running this script."
    exit 1
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Warning "npm not found in PATH. Frontend start will fail if npm is not installed."
}


# Run Flyway migrations using the Maven plugin (uses pom.xml plugin config)
Write-Host "Running Flyway migrations (mvn flyway:migrate)..."
Push-Location $BackendPath
try {
    & mvn flyway:migrate -DskipTests
} catch {
    Write-Warning "Flyway migrate returned an error. Check the output above. You can retry with:`n  mvn -Dflyway.url=jdbc:oracle:thin:@//localhost:1521/XEPDB1 -Dflyway.user=dqms_users -Dflyway.password=dqms_password flyway:migrate"
}
Pop-Location

# Start backend in a new PowerShell window so logs remain visible
Write-Host "Starting backend in a new PowerShell window (run mode: $RunMode)..."
if ($RunMode -eq 'mvn') {
    $backendCmd = "cd '$BackendPath'; mvn '-Dspring-boot.run.profiles=$Profile' spring-boot:run"
    Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit","-Command",$backendCmd -WorkingDirectory $BackendPath
} else {
    # Build jar if missing then run jar
    Push-Location $BackendPath
    try {
        & mvn -DskipTests package
    } catch {
        Write-Warning "Maven package failed. You can inspect the output above. Attempting to continue if jar exists."
    }
    Pop-Location

    # find the jar in target
    $jar = Get-ChildItem -Path (Join-Path $BackendPath 'target') -Filter '*.jar' | Where-Object { $_.Name -like '*digital-queue-management*' } | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if (-not $jar) {
        Write-Error "Could not find built jar in $BackendPath\target. Ensure the project builds successfully."
    } else {
        $jarPath = $jar.FullName
        # Launch java in a new PowerShell window so the console stays visible
        $jarCmd = "& { Set-Location -LiteralPath '$BackendPath'; & java -jar `"$jarPath`" --spring.profiles.active=$Profile }"
        Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit","-Command",$jarCmd -WorkingDirectory $BackendPath
    }
}

# Start frontend in a new PowerShell window
Write-Host "Starting frontend in a new PowerShell window..."
$frontendCmd = "cd '$FrontendPath'; npm start"
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit","-Command",$frontendCmd -WorkingDirectory $FrontendPath

Write-Host "Automation script launched backend and frontend.\nCheck the new windows for logs. If something fails, read logs and retry the Flyway step manually."
