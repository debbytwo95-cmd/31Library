# The familiar preview command uses Vite for this Vue project.
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$serverArguments = @($args)
$noBrowser = $serverArguments -contains '--no-browser'
$viteArguments = @($serverArguments | Where-Object { $_ -ne '--no-browser' })
$port = 8080
for ($index = 0; $index -lt $viteArguments.Count; $index++) {
    if ($viteArguments[$index] -match '^--port=(\d+)$') { $port = [int]$Matches[1] }
    elseif ($viteArguments[$index] -eq '--port' -and $index + 1 -lt $viteArguments.Count) {
        $port = [int]$viteArguments[$index + 1]
    }
}
if ($port -lt 1 -or $port -gt 65535) { throw 'Port must be between 1 and 65535.' }
$previewUrl = "http://127.0.0.1:$port/"
$running = $false
try {
    $response = Invoke-WebRequest -Uri $previewUrl -UseBasicParsing -TimeoutSec 2
    $running = $response.Content -match '/@vite/client' -and $response.Content -match '31Library'
} catch {
    # Let Vite report startup or port errors if no matching server responds.
}
if ($running) {
    Write-Host "31Library is already running: $previewUrl"
    if (-not $noBrowser) { Start-Process $previewUrl }
    return
}

Push-Location -LiteralPath $projectRoot
try {
    if (-not (Test-Path -LiteralPath 'node_modules/vite/bin/vite.js')) {
        & npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw 'Could not install project dependencies.' }
    }
    if (-not $noBrowser) { $viteArguments += '--open' }
    & npm.cmd run dev -- @viteArguments
    if ($LASTEXITCODE -ne 0) { throw "Vite exited with code $LASTEXITCODE." }
} finally {
    Pop-Location
}
