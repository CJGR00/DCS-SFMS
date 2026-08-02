@echo off
title DCS-SFMS - Public Tunnel Launcher (Ngrok)
color 0B
cd /d "%~dp0"

echo ===================================================
echo  DCS-SFMS - Public Internet Tunnel (Ngrok)
echo ===================================================
echo.
echo Starting Ngrok tunnel to expose http://localhost:3000 to the internet...
echo.
echo ---------------------------------------------------
echo INSTRUCTIONS FOR MOBILE PHONES ON DIFFERENT NETWORKS:
echo 1. Copy the "Forwarding" HTTPS URL generated below
echo    (e.g., https://xxxx-xx-xx.ngrok-free.app).
echo 2. Go to Admin Panel -> QR Access tab.
echo 3. Paste the URL into "Public Server / Tunnel URL Configurator"
echo    and click "Save Public URL".
echo 4. Now any mobile phone on mobile data, home Wi-Fi, or
echo    different networks can scan and submit feedback!
echo ---------------------------------------------------
echo.

ngrok http 3000
pause
