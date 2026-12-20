@echo off
cd /d "%~dp0"
echo.
echo  Live Translation - local server
echo  Open in Chrome or Edge: http://localhost:5173
echo  No Google API key is required.
echo.
echo  Press Ctrl+C to stop.
echo.
npx --yes serve -l 5173
if errorlevel 1 (
  echo.
  echo Server failed to start.
  pause
)
