# Live Translation - Setup (Node.js + server)
# Run: powershell -ExecutionPolicy Bypass -File install.ps1
$ErrorActionPreference = 'Stop'

function Write-Title($msg) { Write-Host "`n=== $msg ===" -ForegroundColor Cyan }

Write-Title 'Live Translation - Setup'
Write-Host 'No Google API key is required.' -ForegroundColor Green

function Find-NodeExe {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  foreach ($path in @(
    "$env:ProgramFiles\nodejs\node.exe",
    "$env:LocalAppData\Programs\nodejs\node.exe"
  )) {
    if (Test-Path $path) { return $path }
  }
  return $null
}

$nodeExe = Find-NodeExe
if (-not $nodeExe) {
  Write-Title 'Installing Node.js LTS'
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if (-not $winget) {
    Write-Host 'winget not found. Open https://nodejs.org/ and install Node.js LTS, then run install.bat again.' -ForegroundColor Yellow
    Start-Process 'https://nodejs.org/'
    Read-Host 'Press Enter to close'
    exit 1
  }
  & winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
  $nodeExe = Find-NodeExe
  if (-not $nodeExe) {
    Write-Host 'Node.js install started or finished, but node is not in PATH yet. Close this window and run install.bat again.' -ForegroundColor Yellow
    Read-Host 'Press Enter to close'
    exit 0
  }
}

$env:PATH = "$(Split-Path $nodeExe -Parent);$env:PATH"
Write-Host "Node.js: $(& $nodeExe -v)" -ForegroundColor Green
Write-Host "npm:     $(npm -v)" -ForegroundColor Green
Write-Host "`nServer URL: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Project:    $PSScriptRoot"

$start = Read-Host "`nStart server now? (Y/N)"
if ($start -match '^[Yy]') {
  & "$PSScriptRoot\start-server.bat"
} else {
  Write-Host 'Double-click start-server.bat when you are ready.' -ForegroundColor Cyan
  Read-Host 'Press Enter to close'
}
