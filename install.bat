@echo off
REM Single-click install script for Claude Conversation Exporter (Windows)
REM This script checks dependencies, installs if needed, and starts the server

echo.
echo ========================================
echo Claude Conversation Exporter - Quick Install
echo ========================================
echo.

set PORT=8000
set URL=http://localhost:8000/standalone.html

REM Check for Python 3
python --version >nul 2>&1
if %errorlevel% == 0 (
    python -c "import sys; exit(0 if sys.version_info >= (3, 0) else 1)" >nul 2>&1
    if %errorlevel% == 0 (
        echo [OK] Python 3 found
        set PYTHON_FOUND=1
    ) else (
        set PYTHON_FOUND=0
    )
) else (
    set PYTHON_FOUND=0
)

REM Check for Node.js
node --version >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Node.js found
    set NODE_FOUND=1
    
    REM Check for http-server
    http-server --version >nul 2>&1
    if %errorlevel% == 0 (
        echo [OK] http-server found
        set HTTP_SERVER_FOUND=1
    ) else (
        echo [INFO] Installing http-server...
        call npm install -g http-server
        if %errorlevel% == 0 (
            echo [OK] http-server installed
            set HTTP_SERVER_FOUND=1
        ) else (
            echo [WARN] Could not install http-server
            set HTTP_SERVER_FOUND=0
        )
    )
) else (
    set NODE_FOUND=0
    set HTTP_SERVER_FOUND=0
)

REM Determine which server to use
if %PYTHON_FOUND% == 1 (
    set SERVER_TYPE=python
    goto :start_server
)

if %HTTP_SERVER_FOUND% == 1 (
    set SERVER_TYPE=node
    set PORT=8080
    set URL=http://localhost:8080/standalone.html
    goto :start_server
)

REM No server found
echo.
echo [ERROR] No suitable web server found
echo.
echo Please install one of the following:
echo.
echo   Option 1: Python 3
echo     Download from: https://www.python.org/downloads/
echo     Make sure to check "Add Python to PATH" during installation
echo.
echo   Option 2: Node.js
echo     Download from: https://nodejs.org/
echo     After installing, run this script again
echo.
pause
exit /b 1

:start_server
echo.
echo ========================================
echo Starting web server...
echo ========================================
echo.
echo [OK] Server will be available at: %URL%
echo.
echo Press Ctrl+C to stop the server
echo.

REM Try to open browser after a short delay
start "" "%URL%"

REM Start the appropriate server
if "%SERVER_TYPE%" == "python" (
    python -m http.server %PORT%
) else if "%SERVER_TYPE%" == "node" (
    REM http-server doesn't support opening a specific file with -o, so we'll open it manually
    start "" "%URL%"
    http-server -p %PORT%
)

pause

