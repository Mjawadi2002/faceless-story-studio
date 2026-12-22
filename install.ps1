# Copies this folder to ~/.claude/skills/faceless-story-studio (skips generated output).
$ErrorActionPreference = 'Stop'
$src = Split-Path -Parent $MyInvocation.MyCommand.Path
$dst = Join-Path $env:USERPROFILE '.claude\skills\faceless-story-studio'
New-Item -ItemType Directory -Force $dst | Out-Null
robocopy $src $dst /E /XD out stories node_modules raw /XF .env *.silent.mp4 /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed ($LASTEXITCODE)" }
Write-Host "Installed to $dst"
Write-Host "Next: cd `"$dst`"; node scripts/doctor.mjs"
