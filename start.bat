@echo off
title Yashwant Portfolio – Local Server
echo.
echo  ============================================
echo   Yashwant Walmik Mahajan – Portfolio
echo   Starting local server on port 8080...
echo  ============================================
echo.
cd /d "%~dp0"
start "" "http://localhost:8080"
python -m http.server 8080
pause
