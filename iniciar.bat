@echo off
title Ffilmes Cinema - Servidor
color 0A
echo ==========================================
echo   Ffilmes Cinema - Iniciando servidor...
echo ==========================================
echo.
cd /d "%~dp0"
node server.js
echo.
echo O servidor foi encerrado.
pause
