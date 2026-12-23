@echo off
rem Review page launcher: starts the local review server (port 5213) and opens the page.
cd /d "%~dp0"
start "review1212" /min node tools\review1212.mjs 5213
timeout /t 2 >nul
start "" http://localhost:5213
