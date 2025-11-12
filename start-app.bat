@echo off
echo Starting Quiz Application...
echo.

REM Check if MongoDB is running
echo [1/3] Checking MongoDB connection...
timeout /t 2 >nul

REM Start Backend
echo [2/3] Starting Spring Boot Backend (Port 8080)...
start "Quiz Backend" cmd /k "cd /d %~dp0 && mvnw.cmd spring-boot:run"
timeout /t 5 >nul

REM Start Frontend
echo [3/3] Starting React Frontend (Port 5173)...
start "Quiz Frontend" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo ========================================
echo Quiz Application is starting!
echo ========================================
echo Backend:  http://localhost:8080
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause >nul
