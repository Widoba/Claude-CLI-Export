# Standalone Version Quick Start Guide

This guide will help you use the Claude Conversation Exporter **without installing it as a Chrome extension**. Perfect for users whose browsers are controlled by administrators!

## 🚀 Quick Setup (5 minutes)

### Step 1: Get Your Organization ID

1. Go to [https://claude.ai/settings/account](https://claude.ai/settings/account)
2. You'll see your Organization ID (it looks like: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)
3. Copy it - you'll need it in the next step

### Step 2: Configure the Tool

1. Open `standalone.html` in your browser:
   - **Option A**: Double-click the file
   - **Option B**: Drag and drop it into your browser window
   - **Option C**: Right-click → Open With → Your Browser

2. Paste your Organization ID into the input field
3. Click "Save Settings"
4. Click "Test Connection" to verify it works (you should see "Success! Found X conversations")

### Step 3: Create the Bookmarklet

1. On the `standalone.html` page, you'll see a bookmarklet button
2. **Drag the button** to your bookmarks bar
3. That's it! The bookmarklet is now ready to use

## 📥 How to Export Conversations

### Method 1: Using the Bookmarklet (Easiest)

1. Go to any Claude.ai page (conversation page or main page - both work!)
2. Click the bookmarklet in your bookmarks bar
3. A floating control panel will appear on the page
4. Choose your format (JSON, Markdown, or Plain Text)
5. Toggle metadata if desired
6. **Single Export**: Click "Export Current Conversation" (must be on a conversation page)
7. **Bulk Export**: Click "Export All Conversations (ZIP)" to export all conversations as a ZIP file
8. Files will download automatically!

**Note**: For bulk export, you can run the bookmarklet from any Claude.ai page - it will fetch all your conversations.

### Method 2: Using Browser Console

If bookmarklets don't work for you:

1. Go to any Claude.ai conversation page
2. Press `F12` (Windows/Linux) or `Cmd+Option+I` (Mac) to open Developer Tools
3. Click the "Console" tab
4. Open `standalone-inject.js` in a text editor and copy all its contents
5. Paste it into the console and press Enter
6. The control panel will appear!

## 🔧 Troubleshooting

### "Organization ID not found"
- Make sure you've saved your Organization ID in `standalone.html` first
- The ID is stored in your browser's localStorage, so it persists between sessions

### "Could not load script"
- Make sure `standalone-inject.js` is in the same folder as `standalone.html`
- If using the bookmarklet, both files need to be accessible from the same URL path
- If this doesn't work, use Method 2 (Browser Console) instead

### "Not authenticated" error
- Make sure you're logged into Claude.ai in the same browser
- Try refreshing the Claude.ai page
- Make sure you're on a conversation page (URL should contain `/chat/`)

### "Could not detect conversation ID"
- Make sure you're on a Claude.ai conversation page
- The URL should look like: `https://claude.ai/chat/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`
- If you're on the main Claude.ai page, navigate to a conversation first

## 💡 Tips

- **Organization ID is saved locally**: Once you set it, you don't need to set it again unless you clear your browser data
- **Works on any browser**: Chrome, Firefox, Edge, Safari - all modern browsers work!
- **No internet required after setup**: The tool works entirely in your browser
- **Privacy**: All data stays in your browser - nothing is sent to external servers

## 🎯 What Gets Exported?

- **JSON**: Complete conversation data including all branches and metadata
- **Markdown**: Human-readable format with formatting (exports current branch only)
- **Plain Text**: Simple text format (exports current branch only)

All formats include:
- Full conversation history
- Model information (inferred if not available)
- Optional metadata (timestamps, etc.)

## 📝 Notes

- The standalone version exports **individual conversations only**
- For bulk exports and browsing all conversations, you'll need the full Chrome extension
- The tool uses your existing Claude.ai session for authentication
- No data leaves your browser - everything is processed locally

## 🆘 Need Help?

If you run into issues:
1. Check the browser console (F12) for error messages
2. Make sure you're logged into Claude.ai
3. Verify your Organization ID is correct
4. Try the Browser Console method if the bookmarklet doesn't work

---

**Enjoy exporting your Claude conversations!** 🎉

