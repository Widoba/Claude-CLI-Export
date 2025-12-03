#!/bin/bash
# Simple script to start a local web server for the standalone version

echo "🚀 Starting local web server..."
echo ""
echo "📝 Open your browser and go to:"
echo "   http://localhost:8000/standalone.html"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Try Python 3 first, then Python 2, then suggest alternatives
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    python -m http.server 8000
else
    echo "❌ Python not found. Please install Python or use Node.js:"
    echo "   npm install -g http-server"
    echo "   http-server"
    exit 1
fi

