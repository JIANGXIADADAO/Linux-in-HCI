@echo off
title Linux_in_HCI
echo === Linux_in_HCI ===
echo.

echo Starting backend...
start "Backend" /min cmd /c "cd /d %~dp0backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo Starting frontend...
start "Frontend" /min cmd /c "cd /d %~dp0frontend && npm run dev"

echo.
echo Backend  : http://localhost:8000
echo Frontend : http://localhost:5173
echo.
echo Both services started. Close the backend/frontend windows to stop.
echo.

timeout /t 3 >nul
start http://localhost:5173
