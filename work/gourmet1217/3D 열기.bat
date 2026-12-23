@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "" "http://localhost:5216/?view"
node start.mjs 5216
pause
