# Claude Conversation Exporter

A standalone tool that allows you to export your Claude.ai conversations in various formats (JSON, Markdown, Plain Text) with support for bulk exports.

## Table of Contents

- [Features](#features)
- **[Installation](#installation)**
  - [Quick Install (Recommended)](#quick-install-recommended)
  - [Restart Server (After Initial Install)](#restart-server-after-initial-install)
- **[How to Use](#how-to-use)**
  - [Initial Setup](#initial-setup)
  - [Export Conversations](#export-conversations)
- [Detailed Documentation](#detailed-documentation)
  - [Export Formats](#export-formats)
  - [Why Export Your Claude.ai Conversations?](#why-export-your-claudeai-conversations)
  - [Advantages Over Official Claude.ai Export](#advantages-over-official-claudeai-export)
  - [How It Works](#how-it-works)
  - [Troubleshooting](#troubleshooting)
  - [Privacy & Security](#privacy--security)
  - [Known Limitations](#known-limitations)
- [Manual Installation](#manual-installation)
- [Chrome Extension Installation](#chrome-extension-installation)
- [File Structure](#file-structure)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#acknowledgments)

## Features

- 📥 **Export Individual Conversations** - Export any conversation directly from Claude.ai
- 📚 **Bulk Export** - Export all or filtered conversations as a ZIP file
- 🔍 **Browse & Search** - View all your conversations in a searchable table
- 🌳 **Branch-Aware Export** - Correctly handles conversation branches (exports only the current branch)
- 📝 **Multiple Formats** - JSON (full data), Markdown, or Plain Text
- 🗂️ **ZIP Archives** - Bulk exports create organized ZIP files with all conversations
- 🏷️ **Metadata Options** - Include or exclude timestamps, models, and other metadata
- 🤖 **Complete Model Information** - Preserves and displays model information for all conversations (unlike official Claude.ai exports)
- 🔮 **Smart Model Inference** - Automatically infers the correct model for conversations that used the default model at the time
- 🔒 **Privacy First** - All processing happens locally in your browser

## Installation

### Quick Install (Recommended)

Open Terminal (press `Cmd + Space`, type "Terminal", press Enter), then copy and paste this entire command:

```bash
cd ~/Documents && git clone https://github.com/Widoba/Claude-CLI-Export.git && cd Claude-CLI-Export && chmod +x install.sh && ./install.sh
```

This will:
1. Navigate to your Documents folder
2. Clone the repository from GitHub
3. Enter the project folder
4. Make the install script executable
5. Start the server (your browser will open automatically)

**That's it!** The setup page will open in your browser where you can configure your Organization ID.

> **💡 Where to Put This Project**
> 
> The command above installs it in `~/Documents/Claude-CLI-Export`, which is recommended. However, you can run this project from **anywhere** on your Mac - Downloads, Desktop, or any folder you prefer. There's no special installation location required! Just make sure you keep all the files together in the same folder.

**Need help?** See [Manual Installation](#manual-installation) or [Chrome Extension Installation](#chrome-extension-installation) for alternative methods.

### Restart Server (After Initial Install)

If you've already installed the project and want to restart the server, use this command:

```bash
cd ~/Documents/Claude-CLI-Export && (lsof -ti:8000 | xargs kill -9 2>/dev/null || true) && (lsof -ti:8080 | xargs kill -9 2>/dev/null || true) && chmod +x start-server.sh && ./start-server.sh
```

This will:
1. Navigate to the project folder
2. Check for and kill any processes using port 8000 (Python server)
3. Check for and kill any processes using port 8080 (Node.js server)
4. Ensure the startup script is executable
5. Start the server (your browser will open automatically)

> **💡 Note:** If you installed the project in a different location, replace `~/Documents/Claude-CLI-Export` with your actual project path.

## How to Use

### Initial Setup

1. **Configure Your Organization ID**
   - After running the install command, your browser will open to the setup page
   - Go to [https://claude.ai/settings/account](https://claude.ai/settings/account) in another tab
   - Copy your Organization ID (UUID format)
   - Paste it into the standalone page and click "Save Settings"
   - Click "Test Connection" to verify it works

2. **Create the Bookmarklet**
   - Drag the bookmarklet button from the standalone page to your bookmarks bar
   - Or copy the bookmarklet code and create a bookmark manually

### Export Conversations

**Export Current Conversation:**
1. Navigate to any conversation on Claude.ai
2. Click the bookmarklet in your bookmarks bar
3. A floating control panel will appear
4. Choose your export format (JSON, Markdown, or Plain Text) and metadata preferences
5. Click "Export Current Conversation"
6. The file will download automatically

**Bulk Export All Conversations:**
1. Navigate to any Claude.ai page (main page or conversation page)
2. Click the bookmarklet in your bookmarks bar
3. Click "Export All Conversations (ZIP)"
4. A progress dialog will show the export status
5. Once complete, a ZIP file will download containing all conversations

**Alternative: Browser Console Method**
- If bookmarklets don't work, open Developer Tools (`Cmd+Option+I`), go to Console, and paste the contents of `standalone-inject.js`

## Detailed Documentation

### Export Formats

**JSON**
- Complete data including all branches and metadata
- Best for data preservation and programmatic use
- Includes all message versions and conversation branches

**Markdown**
- Human-readable format with formatting
- Shows only the current conversation branch
- Includes optional metadata (timestamps, model info)
- Great for documentation or sharing

**Plain Text**
- Simple format following Claude's prompt style
- Uses "Human:" and "Assistant:" prefixes (abbreviated to H:/A: after first occurrence)
- Shows only the current conversation branch
- Ideal for copying into other LLMs or text editors

### Why Export Your Claude.ai Conversations?

Beyond just backing up your data, there are compelling reasons to export your conversations:

**1. Access to Discontinued Models**
Some older Claude models (like Claude 3 Sonnet and Claude 3.5 Sonnet) are no longer available on Claude.ai but remain accessible through APIs. By exporting your conversations, you can continue them using these models through other interfaces.

**2. Overcome Context Limitations**
Claude.ai doesn't allow you to continue conversations after hitting context length limits. Other applications can implement rolling context windows, context compression, or selective context management.

**3. Escape Platform Restrictions**
Claude.ai uses a fixed system prompt and injects "reminders" that include certain behavioral rules. With exported conversations, you can continue them in environments with different or customizable system prompts.

**4. Enhanced Features in Other Apps**
Many third-party applications offer features not available on Claude.ai: custom system prompts, multi-model conversations, and integration with external tools and APIs.

**5. Data Ownership and Portability**
Your conversations are valuable intellectual property. Exporting ensures you own and control your data, can migrate between platforms, and won't lose access if policies change.

### Advantages Over Official Claude.ai Export

1. **Model Information Preserved**: The official export doesn't include which model was used for each conversation. This tool preserves and displays this crucial information.

2. **Historical Model Inference**: For conversations that used the default model (which shows as `null` in the data), the tool intelligently infers which model was actually used based on when the conversation occurred.

3. **Instant Export**: No waiting for email delivery - export conversations immediately.

4. **Flexible Formats**: Choose between JSON, Markdown, or Plain Text formats based on your needs.

5. **Selective Export**: Export individual conversations or filter by model, date, or search terms.

6. **Better Organization**: Conversations are exported with meaningful filenames and can be bulk exported into organized ZIP files.

### How It Works

- Uses `localStorage` to store your Organization ID
- Works directly on Claude.ai pages without extension permissions
- All processing happens in your browser - no external servers
- Uses your existing Claude.ai session for authentication
- No data leaves your browser - everything is processed locally

### Troubleshooting

**"Organization ID not configured"**
- Make sure you've saved your Organization ID in the standalone.html page
- The ID is stored in your browser's localStorage, so it persists between sessions
- Verify you're copying the complete UUID from `https://claude.ai/settings/account`

**"Not authenticated" error**
- Make sure you're logged into Claude.ai in the same browser
- Try refreshing the Claude.ai page
- Make sure you're on a conversation page (URL should contain `/chat/`)

**"Could not load script" error**
- Make sure `standalone-inject.js` is in the same folder as `standalone.html`
- If using the bookmarklet, both files need to be accessible from the same URL path
- If this doesn't work, use the Browser Console method instead

**Export fails for some conversations**
- Some very old conversations might have different data structures
- Check the browser console for specific error messages
- The ZIP export includes a summary file listing any failed exports

**CORS errors when testing connection**
- This is normal when opening `standalone.html` directly (file:// protocol)
- The bookmarklet will work fine because it runs on claude.ai pages
- To test the connection, serve the file from a local web server instead

**"Permission denied" error (install script)**
- Make sure you ran `chmod +x install.sh` first, then try `./install.sh` again

**"No suitable web server found" error**
- This means you need to install Python 3 or Node.js
- Usually already installed on macOS. If not, visit https://www.python.org/downloads/
- After installing, close and reopen Terminal, then run the install script again

**"Command not found" error**
- Make sure you're in the correct folder (the one containing `install.sh`)
- Try typing `ls` to see the files in the current folder
- You should see `install.sh` in the list

**The browser doesn't open automatically**
- That's okay! Just manually open your browser and go to:
  - `http://localhost:8000/standalone.html` (if using Python)
  - `http://localhost:8080/standalone.html` (if using Node.js)

### Privacy & Security

- **Local Processing**: All data processing happens in your browser
- **No External Servers**: The tool doesn't send data anywhere
- **Your Authentication**: Uses your existing Claude.ai session
- **Open Source**: You can review all code before use
- **No Installation Required**: Works without browser extensions or permissions

### Known Limitations

- Plaintext and markdown formats only export the currently selected branch in conversations with multiple branches
- Large bulk exports may take several minutes
- Some special content types (like artifacts) may not export perfectly
- Rate limiting: The tool processes conversations in small batches to avoid overwhelming the API

## Manual Installation

If the install script doesn't work for you, you can set things up manually:

**Step 1: Clone or Download the Repository**
```bash
cd ~/Documents
git clone https://github.com/Widoba/Claude-CLI-Export.git
cd Claude-CLI-Export
```

**Step 2: Start a Web Server**

Choose one of these options:

**Option A: Using Python 3 (Recommended - Usually Already Installed)**
```bash
python3 -m http.server 8000
```
If you see "command not found", Python isn't installed - visit https://www.python.org/downloads/

**Option B: Using Node.js**
```bash
npx http-server -p 8000
```
If you see "command not found", Node.js isn't installed - visit https://nodejs.org/ to install it

**Option C: Using the Simple Server Script**
```bash
chmod +x start-server.sh
./start-server.sh
```

**Step 3: Open in Your Browser**
- The server will show a message like "Serving HTTP on 0.0.0.0 port 8000"
- Open your web browser (Chrome, Firefox, Safari, Edge, etc.)
- Type this in the address bar: `http://localhost:8000/standalone.html`
- Press Enter

**Step 4: Configure Your Organization ID**
- Go to [https://claude.ai/settings/account](https://claude.ai/settings/account)
- Copy your Organization ID (UUID format)
- Paste it into the standalone page and click "Save Settings"
- Click "Test Connection" to verify it works

**Step 5: Create the Bookmarklet**
- Drag the bookmarklet button from the standalone page to your bookmarks bar
- Or copy the bookmarklet code and create a bookmark manually

**Step 6: Export Conversations**
- Navigate to any Claude.ai conversation page
- Click the bookmarklet in your bookmarks bar
- A floating control panel will appear
- Choose your format and export!

## Chrome Extension Installation

**Perfect for non-workday laptops or users who prefer browser extensions!**

If you prefer to install this as a Chrome extension instead of using the standalone version, follow these instructions:

### Installation Steps

**Prerequisites:**
- Google Chrome browser (or Chromium-based browser)
- A Claude.ai account

**Step 1: Download or Clone the Repository**
```bash
cd ~/Documents
git clone https://github.com/Widoba/Claude-CLI-Export.git
cd Claude-CLI-Export
```

**Step 2: Open Chrome Extensions Page**
- Navigate to `chrome://extensions/`
- Or click the three dots menu → More Tools → Extensions

**Step 3: Enable Developer Mode**
- Toggle the "Developer mode" switch in the top right corner

**Step 4: Load the Extension**
- Click "Load unpacked"
- Select the repository folder
- The extension icon should appear in your toolbar

**Step 5: Configure Your Organization ID**
- Click the extension icon
- You'll see a notice about configuring your Organization ID
- Click "Click here to set it up" or right-click the extension icon → Options
- Go to `https://claude.ai/settings/account`
- Copy your Organization ID
- Paste it in the extension options and click Save
- Click "Test Connection" to verify it works

### Extension Usage

**Export Current Conversation:**
1. Navigate to any conversation on Claude.ai
2. Click the extension icon
3. Choose your export format and metadata preferences
4. Click "Export Current Conversation"

**Browse All Conversations:**
1. Click the extension icon
2. Click "Browse All Conversations" (green button)
3. In the browse page, you can:
   - Search conversations by name
   - Filter by model
   - Sort by date or name
   - Export individual conversations
   - Export all filtered conversations as ZIP

**Bulk Export:**
1. In the browse page, select your format and filters
2. Click "Export All"
3. A progress dialog will show the export status
4. Once complete, a ZIP file will download containing all conversations

### Extension File Structure

```
claude-exporter/
├── manifest.json          # Extension configuration
├── background.js          # Background service worker
├── content.js            # Content script for Claude.ai pages
├── content.css           # Styles for content script
├── popup.html            # Extension popup interface
├── popup.js              # Popup functionality
├── options.html          # Options page for configuration
├── options.js            # Options page logic
├── browse.html           # Conversation browser interface
├── browse.js             # Browser page functionality
├── utils.js              # Shared utility functions
├── jszip.min.js          # Library for creating ZIP files
├── icon16.png            # Extension icon (16x16)
├── icon48.png            # Extension icon (48x48)
└── icon128.png           # Extension icon (128x128)
```

---

## File Structure

```
Claude-CLI-Export/
├── standalone.html          # Main setup page
├── standalone.js            # Setup page logic
├── standalone-inject.js     # Script injected into Claude.ai pages
├── install.sh               # One-click install script (macOS)
├── start-server.sh          # Simple server starter (macOS)
├── utils.js                 # Shared utility functions
├── jszip.min.js            # Library for creating ZIP files
└── README.md               # This file
```

## Contributing

Feel free to submit issues or pull requests if you find bugs or have suggestions for improvements!

## License

[Add your chosen license here]

## Acknowledgments

- **Code Development**: Written by Claude Opus 4.1 in collaboration with a human developer
- **ZIP Library**: Uses [JSZip](https://stuk.github.io/jszip/) for creating ZIP archives
- **Motivation**: Inspired by the need for better Claude.ai conversation management and the limitations of official exports

---

**Note**: This tool is not officially affiliated with Anthropic or Claude.ai. It's a community tool that uses the web interface's API endpoints.
