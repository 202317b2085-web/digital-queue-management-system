<#
PowerShell script to start backend and run Postman collections using npx/newman.
Usage (PowerShell):
  cd "C:\Users\alfi2\Digital Queue Management"
  .\scripts\run-api-check.ps1

Requirements:
- Java 21 + Maven on PATH
- Node.js + npm (for npx/newman) on PATH
- If Postman collections are present, the script will run them via npx newman

Notes:
- The backend is started with `mvn -DskipTests spring-boot:run` in background.
- Script polls http://localhost:8080/actuator/health (falls back to /) up to 60 attempts.
- Collections found under the repo (files ending with .postman_collection.json) are executed one-by-one.
- Outputs saved to `scripts/reports/<collection>.json` and printed to console.
#>

param(
    [string]$RepoRoot = "C:\Users\alfi2\Digital Queue Management",
    [string]$BackendDir = "C:\Users\alfi2\Digital Queue Management\digital-queue-management-backend",
    [string]$HostUrl = "http://localhost:8080"
)

Set-StrictMode -Version Latest
Push-Location -LiteralPath $RepoRoot

function Check-Command {
    param([string]$cmd)
    return (Get-Command $cmd -ErrorAction SilentlyContinue) -ne $null
}

if (-not (Check-Command mvn)) {
    Write-Host "Error: Maven (mvn) not found on PATH. Install Maven and retry." -ForegroundColor Red
    exit 2
}

if (-not (Check-Command node)) {
    Write-Host "Error: Node.js not found on PATH. Install Node.js (which includes npm) and retry." -ForegroundColor Red
    exit 2
}

# Create reports folder
$reportsDir = Join-Path $PSScriptRoot "reports"
if (-not (Test-Path $reportsDir)) { New-Item -ItemType Directory -Path $reportsDir | Out-Null }

# Start backend in background
Write-Host "Starting backend with Maven (spring-boot:run) in: $BackendDir"
$startInfo = New-Object System.Diagnostics.ProcessStartInfo
$startInfo.FileName = "mvn"
$startInfo.Arguments = "-DskipTests spring-boot:run"
$startInfo.WorkingDirectory = $BackendDir
$startInfo.RedirectStandardOutput = $true
$startInfo.RedirectStandardError = $true
$startInfo.UseShellExecute = $false
$startInfo.CreateNoWindow = $true

$process = New-Object System.Diagnostics.Process
$process.StartInfo = $startInfo
$process.Start() | Out-Null
Start-Sleep -Seconds 1
Write-Host "Backend process started (PID $($process.Id)). Logging will be available in console until you stop the script." -ForegroundColor Green

# Poll for server readiness
$up = $false
$maxAttempts = 60
for ($i = 1; $i -le $maxAttempts; $i++) {
    try {
        $healthUrl = "$HostUrl/actuator/health"
        $resp = Invoke-WebRequest -Uri $healthUrl -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        if ($resp.StatusCode -eq 200) { $up = $true; break }
    } catch {
        # try root
        try {
            $resp = Invoke-WebRequest -Uri $HostUrl -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
            if ($resp.StatusCode -eq 200) { $up = $true; break }
        } catch { }
    }
    Write-Host "Waiting for backend to be ready... ($i/$maxAttempts)"
    Start-Sleep -Seconds 2
}

if (-not $up) {
    Write-Host "Backend did not respond within timeout. Check logs. Aborting collection runs." -ForegroundColor Red
    Write-Host "To inspect backend output, run 'mvn spring-boot:run' manually in the backend directory." -ForegroundColor Yellow
    exit 3
}

Write-Host "Backend is responding at $HostUrl" -ForegroundColor Green

# Find Postman collections
$collections = Get-ChildItem -Path $RepoRoot -Filter "*.postman_collection.json" -Recurse -File
if ($collections.Count -eq 0) {
    Write-Host "No Postman collections (*.postman_collection.json) found under $RepoRoot" -ForegroundColor Yellow
    Write-Host "You can instead supply a collection path to npx newman directly." -ForegroundColor Yellow
    exit 0
}

# Run each collection with npx newman
$summary = @()
foreach ($col in $collections) {
    $colPath = $col.FullName
    $reportFile = Join-Path $reportsDir ($col.BaseName + ".json")
    Write-Host "Running collection: $colPath"

    $args = @("newman", "run", "$colPath", "--reporters", "cli,json", "--reporter-json-export", "$reportFile")
    # Use npx to avoid global install requirement
    $npxCmd = "npx"
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $npxCmd
    $psi.Arguments = $args -join ' '
    $psi.WorkingDirectory = $RepoRoot
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true

    $procRun = New-Object System.Diagnostics.Process
    $procRun.StartInfo = $psi
    $procRun.Start() | Out-Null

    # Stream output
    while (-not $procRun.HasExited) {
        $out = $procRun.StandardOutput.ReadLine()
        if ($out -ne $null) { Write-Host $out }
    }
    $err = $procRun.StandardError.ReadToEnd()
    if ($err) { Write-Host $err -ForegroundColor Red }

    $exitCode = $procRun.ExitCode
    Write-Host "Collection run exit code: $exitCode" -ForegroundColor Cyan

    # Read generated json report if present, and extract failures/summary
    $report = @{ name = $col.BaseName; exitCode = $exitCode; reportFile = $reportFile }
    if (Test-Path $reportFile) {
        try {
            $j = Get-Content -Raw -Path $reportFile | ConvertFrom-Json
            $runStats = $j.run.stats
            $report.total = $runStats.requests.completed
            $report.failed = $runStats.assertions.failed
        } catch {
            $report.parseError = $true
        }
    }
    $summary += $report
}

# Print summary
Write-Host "\n=== Collections Summary ===" -ForegroundColor Magenta
foreach ($s in $summary) {
    $line = "{0} => exit {1}" -f $s.name, $s.exitCode
    if ($s.total -ne $null) { $line += " | requests: $($s.total)" }
    if ($s.failed -ne $null) { $line += " | failed asserts: $($s.failed)" }
    Write-Host $line
}

Pop-Location
Write-Host "Done. Reports located in: $reportsDir" -ForegroundColor Green
Write-Host "If you want the script to stop the backend process it started, run: Stop-Process -Id $($process.Id)" -ForegroundColor Yellow
