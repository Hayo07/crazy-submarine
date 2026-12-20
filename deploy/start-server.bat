@echo off
chcp 65001 >nul
title MJ Ocean Salvage - Static Game Server (Port 8080)

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8080"

echo ========================================================
echo   MJ Ocean Salvage - Windows One-Click Server
echo   Port: %PORT%  (Usage: start-server.bat 8080)
echo ========================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-windows-server.ps1" -Port %PORT%
if errorlevel 1 (
  echo.
  echo [ERROR] Server stopped with an error. Check the message above.
  pause
)
