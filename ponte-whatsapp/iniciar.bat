@echo off
title Ponte do WhatsApp do SAGA
cd /d "%~dp0"
:volta
node ponte.mjs >> ponte.log 2>&1
echo Ponte parou. Volta em 15 segundos...>> ponte.log
timeout /t 15 /nobreak >nul
goto volta
