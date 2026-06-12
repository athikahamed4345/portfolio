@echo off
title Reserve — Local Dev Server

:: Add portable Node.js to PATH for this session
set "NODE_DIR=%LOCALAPPDATA%\nodejs"
set "PATH=%NODE_DIR%;%PATH%"

:: Verify Node is available
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found at %NODE_DIR%
    echo Please re-run the setup or install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo.
echo  Reserve ^| Local Dev Server
echo  ==============================
echo  Node : & node --version
echo  npm  : & npm --version
echo.

:: Initialize local D1 database on first run
if not exist ".wrangler\state\v3\d1" (
    echo  [SETUP] Initialising local D1 database...
    call npx wrangler d1 execute reserve-db --local --file=schema.sql
    echo  [SETUP] Database ready.
    echo.
)

echo  Starting dev server...
echo  App  ^> http://localhost:8787
echo  API  ^> http://localhost:8787/api/health
echo.
echo  Press Ctrl+C to stop.
echo.

npx wrangler dev

pause
