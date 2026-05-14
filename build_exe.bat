@echo off
echo === Building Linux_in_HCI .exe ===
echo.

echo [1/3] Building frontend...
cd /d "%~dp0frontend"
call npm run build
if %ERRORLEVEL% neq 0 (
    echo Frontend build failed!
    exit /b 1
)

echo.
echo [2/3] Copying frontend to backend...
cd /d "%~dp0backend"
if exist "frontend\dist" rmdir /s /q "frontend\dist"
xcopy /e /i /q "..\frontend\dist" "frontend\dist"

echo.
echo [3/3] Building .exe with PyInstaller...
pyinstaller --onefile ^
  --add-data "frontend\dist;frontend\dist" ^
  --name Linux_in_HCI ^
  --hidden-import uvicorn.logging ^
  --hidden-import uvicorn.loops.auto ^
  --hidden-import uvicorn.protocols.http.auto ^
  --clean ^
  main.py

if %ERRORLEVEL% neq 0 (
    echo PyInstaller build failed!
    exit /b 1
)

echo.
echo Copying .exe to project root...
copy /y "dist\Linux_in_HCI.exe" "..\Linux_in_HCI.exe"

echo.
echo === Done! ===
echo Launch: Linux_in_HCI.exe
echo Location: %~dp0..\Linux_in_HCI.exe
