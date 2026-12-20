# Install Chinese (Simplified) TTS on Windows 11 — run as Administrator
$ErrorActionPreference = 'Stop'

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }

Write-Step 'Checking admin...'
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
  Write-Host 'Re-launching with Administrator rights (approve the UAC prompt)...' -ForegroundColor Yellow
  Start-Process powershell.exe -Verb RunAs -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File', ('"' + $PSCommandPath + '"')
  exit
}

Write-Step 'Installing Chinese Text-to-Speech capability (may take several minutes)...'
$tts = 'Language.TextToSpeech~~~zh-CN~0.0.1.0'
$cap = Get-WindowsCapability -Online -Name $tts -ErrorAction SilentlyContinue
if ($cap -and $cap.State -eq 'Installed') {
  Write-Host "Already installed: $tts" -ForegroundColor Green
} else {
  Add-WindowsCapability -Online -Name $tts
  Write-Host "Installed: $tts" -ForegroundColor Green
}

Write-Step 'Installing Chinese Speech capability (optional, for recognition)...'
$speech = 'Language.Speech~~~zh-CN~0.0.1.0'
$cap2 = Get-WindowsCapability -Online -Name $speech -ErrorAction SilentlyContinue
if ($cap2 -and $cap2.State -eq 'Installed') {
  Write-Host "Already installed: $speech" -ForegroundColor Green
} else {
  try {
    Add-WindowsCapability -Online -Name $speech
    Write-Host "Installed: $speech" -ForegroundColor Green
  } catch {
    Write-Host "Speech pack skipped (TTS is the important one): $($_.Exception.Message)" -ForegroundColor Yellow
  }
}

Write-Step 'Adding zh-CN to your language list...'
$list = Get-WinUserLanguageList
if (-not ($list | Where-Object LanguageTag -eq 'zh-CN')) {
  $list.Add('zh-CN')
  Set-WinUserLanguageList -LanguageList $list -Force
  Write-Host 'Added zh-CN to user languages.' -ForegroundColor Green
} else {
  Write-Host 'zh-CN already in user languages.' -ForegroundColor Green
}

Write-Step 'Installed speech voices:'
Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\Speech_OneCore\Voices\Tokens\*' -ErrorAction SilentlyContinue |
  ForEach-Object { $_.PSChildName } |
  Where-Object { $_ -match 'zh' } |
  ForEach-Object { Write-Host "  $_" -ForegroundColor Green }

Write-Host "`nDone. Fully quit Chrome/Edge, reopen http://localhost:5173, set Speech engine to This device (Windows TTS), pick Chinese." -ForegroundColor Cyan
Read-Host 'Press Enter to close'
