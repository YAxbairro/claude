@echo off
title Robo E-VISA - instalar
cd /d "%~dp0"
call npm install
call npx playwright install chromium
if not exist dados.json copy dados.exemplo.json dados.json
echo.
echo Instalado. Agora abre o dados.json no Bloco de Notas e preenche.
pause
