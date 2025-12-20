Param(
    [string]$Url = 'http://localhost:8080/api/db/tables',
    [int]$Retries = 20,
    [int]$DelaySeconds = 3
)

Write-Host "Checking backend endpoint: $Url"
for ($i=1; $i -le $Retries; $i++) {
    try {
        $resp = Invoke-RestMethod -Uri $Url -ErrorAction Stop
        Write-Host "Success (attempt $i):"
        $resp | ConvertTo-Json -Depth 5
        exit 0
    } catch {
        $msg = $_.Exception.Message -replace "\r|\n"," "
        Write-Host ([string]::Format("Attempt {0}: endpoint not ready yet ({1}). Waiting {2} seconds...", $i, $msg, $DelaySeconds))
        Start-Sleep -Seconds $DelaySeconds
    }
}

Write-Error "Endpoint did not respond after $Retries attempts."
exit 2
