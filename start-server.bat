@echo off
REM Simple script to start a local web server for the standalone version (Windows)

echo Starting local web server...
echo.
echo Open your browser and go to:
echo    http://localhost:8000/standalone.html
echo.
echo Press Ctrl+C to stop the server
echo.

REM Try Python 3 first, then Python 2
python -m http.server 8000 2>nul
if errorlevel 1 (
    echo Python not found. Please install Python or use Node.js:
    echo    npm install -g http-server
    echo    http-server
    pause
)

