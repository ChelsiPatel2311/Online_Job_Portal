@echo off
rem Double-click this to start MongoDB + backend + frontend with demo data.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-app.ps1"
echo.
echo Logs are in the "logs" folder. Backend: http://localhost:5000/api  Frontend: http://localhost:3000
pause
