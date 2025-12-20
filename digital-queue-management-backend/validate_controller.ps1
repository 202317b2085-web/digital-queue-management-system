#!/usr/bin/env pwsh
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Continue'

$workDir = Get-Location
Write-Host "Working directory: $workDir`n" -ForegroundColor Yellow

# 1. Check tables in DB
Write-Host "=== STEP 1: Check table owners ===" -ForegroundColor Cyan
Write-Host "Running: sqlplus check_tables.sql`n"
& sqlplus -s dqms_users/dqms_password@localhost:1521/XEPDB1 "@check_tables.sql" 2>&1 | ForEach-Object { Write-Host $_ }

# 2. Insert sample data
Write-Host "`n=== STEP 2: Insert sample data ===" -ForegroundColor Cyan
Write-Host "Running: insert_data.sql`n"
& sqlplus dqms_users/dqms_password@localhost:1521/XEPDB1 "@'C:\Users\alfi2\Digital Queue Management\insert_data.sql'" 2>&1 | Select-Object -Last 30

# 3. Test live endpoints
Write-Host "`n=== STEP 3: Call live endpoints ===" -ForegroundColor Cyan
$baseUrl = 'http://localhost:8080'

Write-Host "GET /api/branches" -ForegroundColor Green
try {
  $r = Invoke-WebRequest -Uri "$baseUrl/api/branches" -Method GET -UseBasicParsing -ErrorAction Stop
  Write-Host "Status: $($r.StatusCode)`n$($r.Content)" -ForegroundColor White
} catch {
  Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nGET /api/services" -ForegroundColor Green
try {
  $r = Invoke-WebRequest -Uri "$baseUrl/api/services" -Method GET -UseBasicParsing -ErrorAction Stop
  Write-Host "Status: $($r.StatusCode)`n$($r.Content)" -ForegroundColor White
} catch {
  Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Print controller sysouts
Write-Host "`n=== STEP 4: Controller sysouts from app.log ===" -ForegroundColor Green
Get-Content "app.log" | Select-String "GET ALL BRANCHES INVOKED|GET ALL SERVICES INVOKED|CREATE BRANCH INVOKED|CREATE SERVICE INVOKED|Successfully retrieved|saved successfully|Received (branch|service)" | ForEach-Object { Write-Host $_.Line }

Write-Host "`n=== Done ===" -ForegroundColor Yellow
