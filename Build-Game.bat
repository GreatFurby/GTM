@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js LTS from https://nodejs.org/ and reopen this file.
  pause
  exit /b 1
)
node build.mjs
if errorlevel 1 (
  echo Build failed. See the error above.
  pause
  exit /b 1
)
pause
