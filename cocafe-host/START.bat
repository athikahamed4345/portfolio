@echo off
echo ========================================
echo     CoCafe Host - Starting App
echo ========================================
echo.
echo Checking dependencies...
if not exist node_modules (
    echo Installing npm packages...
    call npm install
)
echo.
echo Starting development server...
echo The app will open at: http://localhost:3001
echo.
echo Press Ctrl+C to stop the server
echo.
timeout /t 2
npm run dev
pause
