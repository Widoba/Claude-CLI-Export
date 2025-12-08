#!/bin/bash
# Single-click install script for Claude Conversation Exporter
# This script checks dependencies, installs if needed, and starts the server

set -e

echo "🚀 Claude Conversation Exporter - Quick Install"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to open browser
open_browser() {
    local url=$1
    if command_exists open; then
        # macOS
        open "$url" 2>/dev/null || true
    elif command_exists xdg-open; then
        # Linux
        xdg-open "$url" 2>/dev/null || true
    elif command_exists start; then
        # Windows (Git Bash)
        start "$url" 2>/dev/null || true
    fi
}

# Check for Python 3
if command_exists python3; then
    PYTHON_CMD="python3"
    echo -e "${GREEN}✓${NC} Python 3 found: $(python3 --version)"
elif command_exists python; then
    # Check if it's Python 3
    if python -c "import sys; exit(0 if sys.version_info >= (3, 0) else 1)" 2>/dev/null; then
        PYTHON_CMD="python"
        echo -e "${GREEN}✓${NC} Python 3 found: $(python --version)"
    else
        PYTHON_CMD=""
    fi
else
    PYTHON_CMD=""
fi

# Check for Node.js
if command_exists node; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✓${NC} Node.js found: $NODE_VERSION"
    
    # Check for http-server
    if command_exists http-server; then
        HTTP_SERVER_CMD="http-server"
        echo -e "${GREEN}✓${NC} http-server found"
    else
        echo -e "${YELLOW}⚠${NC} http-server not found. Installing..."
        if command_exists npm; then
            npm install -g http-server
            HTTP_SERVER_CMD="http-server"
            echo -e "${GREEN}✓${NC} http-server installed"
        else
            HTTP_SERVER_CMD=""
            echo -e "${RED}✗${NC} npm not found. Cannot install http-server."
        fi
    fi
else
    HTTP_SERVER_CMD=""
fi

# Determine which server to use
if [ -n "$PYTHON_CMD" ]; then
    SERVER_TYPE="python"
    PORT=8000
    URL="http://localhost:8000/standalone.html"
elif [ -n "$HTTP_SERVER_CMD" ]; then
    SERVER_TYPE="node"
    PORT=8080
    URL="http://localhost:8080/standalone.html"
else
    echo ""
    echo -e "${RED}❌ Error: No suitable web server found${NC}"
    echo ""
    echo "Please install one of the following:"
    echo ""
    echo "  Option 1: Python 3"
    echo "    macOS: Already installed or install via Homebrew: brew install python3"
    echo "    Linux: sudo apt-get install python3 (Ubuntu/Debian) or sudo yum install python3 (RHEL/CentOS)"
    echo ""
    echo "  Option 2: Node.js"
    echo "    Visit: https://nodejs.org/"
    echo "    After installing, run this script again"
    echo ""
    exit 1
fi

echo ""
echo -e "${BLUE}📦 Starting web server...${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${GREEN}✓${NC} Server will be available at: ${BLUE}$URL${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Press ${YELLOW}Ctrl+C${NC} to stop the server"
echo ""

# Try to open browser after a short delay
(sleep 2 && open_browser "$URL" && echo -e "\n${GREEN}✓${NC} Browser opened automatically") &

# Start the appropriate server
if [ "$SERVER_TYPE" = "python" ]; then
    $PYTHON_CMD -m http.server $PORT
elif [ "$SERVER_TYPE" = "node" ]; then
    $HTTP_SERVER_CMD -p $PORT
fi

