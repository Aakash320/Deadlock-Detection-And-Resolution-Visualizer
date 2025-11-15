@echo off
echo ==========================================
echo Deadlock Visualizer - Setup and Run
echo ==========================================

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed!
    echo Please install Python 3 and try again.
    pause
    exit /b 1
)

echo.
echo Installing Python dependencies...
pip install -r requirements.txt

if errorlevel 1 (
    echo.
    echo Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo Dependencies installed successfully!
echo.
echo ==========================================
echo Starting Backend Server...
echo ==========================================
echo.

cd backend
start "Deadlock Backend" python app.py
cd ..

timeout /t 3 /nobreak >nul

echo.
echo ==========================================
echo Backend server is running!
echo ==========================================
echo.
echo Now open frontend\index.html in your browser
echo.
echo URLs:
echo   - Backend API: http://localhost:5000
echo   - Frontend: Open frontend\index.html
echo.
echo Press any key to stop the server and exit...
pause >nul

taskkill /FI "WINDOWTITLE eq Deadlock Backend*" /F >nul 2>&1
echo Server stopped.
exit