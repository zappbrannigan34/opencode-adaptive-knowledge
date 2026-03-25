# install.ps1 — Install AKB to ~/.config/opencode/
# Usage: .\install.ps1 [-Force]
# -Force: overwrite existing files (default: skip existing skill entries)

param(
    [switch]$Force
)

$ErrorActionPreference = "Stop"

$configDir = Join-Path $env:USERPROFILE ".config" "opencode"
$srcDir = Join-Path $PSScriptRoot "src"

Write-Host "Installing Adaptive Knowledge Base to $configDir" -ForegroundColor Cyan

# Create directories
$dirs = @(
    (Join-Path $configDir "skills" "knowledge-errors"),
    (Join-Path $configDir "skills" "knowledge-libraries"),
    (Join-Path $configDir "skills" "knowledge-patterns"),
    (Join-Path $configDir "skills" "knowledge-preferences"),
    (Join-Path $configDir "skills" "knowledge-tools"),
    (Join-Path $configDir "commands"),
    (Join-Path $configDir "plugins"),
    (Join-Path $configDir "mem0")
)

foreach ($dir in $dirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "  Created: $dir" -ForegroundColor Green
    }
}

# Copy AGENTS.md (always overwrite — it's the index)
$agentsSrc = Join-Path $srcDir "AGENTS.md"
$agentsDst = Join-Path $configDir "AGENTS.md"
Copy-Item $agentsSrc $agentsDst -Force
Write-Host "  Copied: AGENTS.md" -ForegroundColor Green

# Copy commands (always overwrite — they're templates)
$commandsDir = Join-Path $srcDir "commands"
Get-ChildItem $commandsDir -Filter "*.md" | ForEach-Object {
    $dst = Join-Path $configDir "commands" $_.Name
    Copy-Item $_.FullName $dst -Force
    Write-Host "  Copied: commands/$($_.Name)" -ForegroundColor Green
}

# Copy skills (DON'T overwrite if existing has entries)
$skillCategories = @("knowledge-errors", "knowledge-libraries", "knowledge-patterns", "knowledge-preferences", "knowledge-tools")
foreach ($cat in $skillCategories) {
    $src = Join-Path $srcDir "skills" $cat "SKILL.md"
    $dst = Join-Path $configDir "skills" $cat "SKILL.md"

    if ((Test-Path $dst) -and -not $Force) {
        $content = Get-Content $dst -Raw
        if ($content -match "### \[") {
            Write-Host "  Skipped: skills/$cat/SKILL.md (has existing entries, use -Force to overwrite)" -ForegroundColor Yellow
            continue
        }
    }

    Copy-Item $src $dst -Force
    Write-Host "  Copied: skills/$cat/SKILL.md" -ForegroundColor Green
}

# Copy plugins
$pluginsSrc = Join-Path $srcDir "plugins"
Get-ChildItem $pluginsSrc -Filter "*.ts" | ForEach-Object {
    $dst = Join-Path $configDir "plugins" $_.Name
    Copy-Item $_.FullName $dst -Force
    Write-Host "  Copied: plugins/$($_.Name)" -ForegroundColor Green
}

# Copy mem0 core
$mem0Src = Join-Path $srcDir "mem0"
Get-ChildItem $mem0Src | ForEach-Object {
    $dst = Join-Path $configDir "mem0" $_.Name
    Copy-Item $_.FullName $dst -Force
    Write-Host "  Copied: mem0/$($_.Name)" -ForegroundColor Green
}

# Check for mem0.local.json
$mem0Config = Join-Path $configDir "mem0.local.json"
if (-not (Test-Path $mem0Config)) {
    Write-Host ""
    Write-Host "  NOTE: mem0.local.json not found!" -ForegroundColor Yellow
    Write-Host "  Create $mem0Config with your mem0 API key." -ForegroundColor Yellow
    Write-Host "  See README.md for the config format." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Installation complete!" -ForegroundColor Green
Write-Host "Restart OpenCode to activate the Adaptive Knowledge Base." -ForegroundColor Cyan
