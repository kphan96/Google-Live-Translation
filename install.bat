@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Live Translation - Installer

echo.
echo  ============================================
echo   Live Translation - Setup
echo  ============================================
echo.
echo  This installs Node.js (if needed) so you can
echo  run the local web server for this app.
echo  No Google API key is required.
echo.

call :EnsureNode
if errorlevel 1 goto :Failed

echo.
echo  Node.js is ready:
node -v
call npm -v
echo.
echo  Project folder: %~dp0
echo  Server URL:     http://localhost:5173
echo.
echo  Setup complete.
echo.
set /p STARTNOW="Start server now? (Y/N): "
if /I "%STARTNOW%"=="Y" (
  call "%~dp0start-server.bat"
  goto :End
)
echo.
echo  To start later, double-click: start-server.bat
goto :End

:EnsureNode
where node >nul 2>&1
if %errorlevel% equ 0 exit /b 0

if exist "%ProgramFiles%\nodejs\node.exe" (
  set "PATH=%ProgramFiles%\nodejs;%PATH%"
  exit /b 0
)
if exist "%LocalAppData%\Programs\nodejs\node.exe" (
  set "PATH=%LocalAppData%\Programs\nodejs;%PATH%"
  exit /b 0
)

echo  Node.js not found. Installing Node.js LTS...
echo.

where winget >nul 2>&1
if %errorlevel% neq 0 goto :ManualNode

echo  Using winget (may ask for Administrator approval)...
winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements
if errorlevel 1 (
  echo.
  echo  winget install did not complete successfully.
  goto :ManualNode
)

if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
if exist "%LocalAppData%\Programs\nodejs\node.exe" set "PATH=%LocalAppData%\Programs\nodejs;%PATH%"

where node >nul 2>&1
if %errorlevel% equ 0 exit /b 0

echo.
echo  Node.js was installed but this window cannot see it yet.
echo  Close this window, then run install.bat or start-server.bat again.
pause
exit /b 0

:ManualNode
echo.
echo  Automatic install is not available on this PC.
echo  Please install Node.js LTS manually, then run this file again:
echo  https://nodejs.org/
echo.
start "" "https://nodejs.org/"
pause
exit /b 1

:Failed
echo.
echo  Setup could not finish.
pause
exit /b 1

:End
echo.
pause
endlocal
