@echo off
chcp 65001 >nul
title Open Windows Firewall TCP 8080

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8080"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0open-firewall-8080.ps1" -Port %PORT%
echo.
pause
