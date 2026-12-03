# Compatibility entry for the previously installed PowerShell shortcut.
& node (Join-Path $PSScriptRoot 'live-server.cjs') @args
if ($LASTEXITCODE -ne 0) { throw "Preview exited with code $LASTEXITCODE." }
