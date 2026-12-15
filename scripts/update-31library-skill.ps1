[CmdletBinding()]
param([switch]$Apply, [switch]$SkipGlobal)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$updates = Get-Content -LiteralPath (Join-Path $PSScriptRoot '31library-skill-updates.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$utf8 = [System.Text.UTF8Encoding]::new($false)
$targets = @([pscustomobject]@{
    Label = 'project'
    Path = Join-Path $projectRoot '.agents\skills\31library-replicate-motion\SKILL.md'
})
if (-not $SkipGlobal) {
    $codexRoot = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $env:USERPROFILE '.codex' }
    $globalPath = Join-Path $codexRoot 'skills\31library-replicate-motion\SKILL.md'
    if (Test-Path -LiteralPath $globalPath) {
        $targets += [pscustomobject]@{ Label = 'installed'; Path = $globalPath }
    } else { Write-Warning "Installed copy not found: $globalPath" }
}

$plans = @()
foreach ($target in $targets) {
    $original = [System.IO.File]::ReadAllText($target.Path, $utf8)
    $next = $original.Replace("`r`n", "`n")
    if ($next -notmatch '(?m)^name:\s*31library-replicate-motion\s*$') { throw "Unexpected skill: $($target.Path)" }
    foreach ($change in $updates.changes) {
        if ($next.Contains([string]$change.new)) { continue }
        if (-not $next.Contains([string]$change.old)) { throw "Skill changed; manually review before applying: $($target.Path)" }
        $next = $next.Replace([string]$change.old, [string]$change.new)
    }
    if ($original.Contains("`r`n")) { $next = $next.Replace("`n", "`r`n") }
    $plans += [pscustomobject]@{ Label = $target.Label; Path = $target.Path; Original = $original; Next = $next }
    Write-Output "$($target.Label): $($updates.changes.Count) rule updates checked; changed=$($next -cne $original)"
}

if (-not $Apply) {
    Write-Output 'Check only. No skill files were written. Add -Apply to update both copies.'
    return
}

# Open all targets before changing any: permission or concurrent-edit failures stop here.
$streams = @()
try {
    foreach ($plan in $plans) {
        $stream = [System.IO.File]::Open($plan.Path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::Read)
        $streams += $stream
        $reader = [System.IO.StreamReader]::new($stream, $utf8, $true, 4096, $true)
        try { $lockedText = $reader.ReadToEnd() } finally { $reader.Dispose() }
        if ($lockedText -cne $plan.Original) { throw "Skill changed during preparation: $($plan.Path)" }
    }
    $backupRoot = Join-Path $projectRoot ('.cache\skill-update-backups\' + [DateTime]::Now.ToString('yyyyMMdd-HHmmss-ffff'))
    [System.IO.Directory]::CreateDirectory($backupRoot) | Out-Null
    for ($i = 0; $i -lt $plans.Count; $i++) {
        [System.IO.File]::WriteAllText((Join-Path $backupRoot ($plans[$i].Label + '-SKILL.md')), $plans[$i].Original, $utf8)
    }
    for ($i = 0; $i -lt $plans.Count; $i++) {
        if ($plans[$i].Next -ceq $plans[$i].Original) { continue }
        $bytes = $utf8.GetBytes($plans[$i].Next)
        $streams[$i].Position = 0
        $streams[$i].Write($bytes, 0, $bytes.Length)
        $streams[$i].SetLength($bytes.Length)
        $streams[$i].Flush()
    }
} finally { foreach ($stream in $streams) { $stream.Dispose() } }

foreach ($plan in $plans) {
    if ([System.IO.File]::ReadAllText($plan.Path, $utf8) -cne $plan.Next) { throw "Verification failed: $($plan.Path)" }
    Write-Output "Updated and verified: $($plan.Path)"
}
Write-Output "Previous copies preserved in: $backupRoot"
