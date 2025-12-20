param(
    [string]$Profile = "local",
    [switch]$Build
)

# Script to build and start the backend as a detached process on Windows PowerShell 5.1
# Usage:
#   .\start-backend-detached.ps1 -Build              # build and start
#   .\start-backend-detached.ps1                     # start using existing jar
#   .\start-backend-detached.ps1 -Profile prod       # start with specific profile

$root = Resolve-Path "$PSScriptRoot\.." | Select-Object -ExpandProperty Path
$backendDir = Join-Path $root "digital-queue-management-backend"
$targetJar = Join-Path $backendDir "target\digital-queue-management-1.0-SNAPSHOT.jar"
$logFile = Join-Path $root "backend.log"

if ($Build) {
    Write-Host "Building backend (maven)..."
    Push-Location $backendDir
    & mvn -DskipTests clean package
    $buildExit = $LASTEXITCODE
    Pop-Location
    if ($buildExit -ne 0) {
        Write-Error "Build failed (exit $buildExit). Aborting start."
        exit $buildExit
    }
}

if (-not (Test-Path $targetJar)) {
    Write-Error "Jar not found: $targetJar. Run the script with -Build or run 'mvn package' first."
    exit 1
}

# Compose command to run in a new detached cmd.exe process and redirect output to log
# use backtick-escaped quotes so PowerShell builds a single cmd.exe argument correctly
$cmd = "java -jar `"$targetJar`" --spring.profiles.active=$Profile > `"$logFile`" 2>&1"
Write-Host "Starting backend detached with profile '$Profile' (logs -> $logFile)"
Start-Process -FilePath "cmd.exe" -ArgumentList "/c", $cmd -WorkingDirectory $backendDir
Write-Host "Backend start command issued. Use 'Get-Content -Wait \"$logFile\"' to tail logs."