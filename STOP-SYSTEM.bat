@echo off
title DCS-SFMS - System Stopper
color 0C
cd /d "%~dp0"

echo ===================================================
echo  DCS-SFMS - Stakeholder Feedback Management System
echo  Stopping Server, Ngrok Tunnel & Node Processes...
echo ===================================================
echo.

:: Kill ngrok processes
taskkill /IM ngrok.exe /F >nul 2>&1

:: Kill node processes running on port 3000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo Stopping process ID %%a listening on port 3000...
    taskkill /PID %%a /F >nul 2>&1
)

echo.
echo ===================================================
echo  ALL DCS-SFMS PROCESSES & TUNNELS HAVE BEEN STOPPED.
echo ===================================================
echo.
pause
