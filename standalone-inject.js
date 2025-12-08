// This script is injected into Claude.ai pages via bookmarklet
// It creates a floating control panel for exporting conversations

(function() {
  // Prevent multiple injections
  if (window.claudeExporterInjected) {
    return;
  }
  window.claudeExporterInjected = true;
  
  // ============================================================================
  // DEFAULT ORGANIZATION ID - Leave empty, users must configure their own
  // ============================================================================
  const DEFAULT_ORG_ID = ''; // Users must set their Organization ID via the UI
  // ============================================================================
  
  // Get organization ID from URL parameter, localStorage, or default
  const urlParams = new URLSearchParams(window.location.search);
  let orgId = urlParams.get('orgId') || localStorage.getItem('claudeExporter_organizationId') || DEFAULT_ORG_ID;
  
  if (!orgId) {
    alert('Organization ID not found. Please:\n1. Go to the standalone.html page\n2. Set your Organization ID\n3. Try again');
    return;
  }
  
  // Save orgId to localStorage if it's not already saved (persist for future use)
  // This ensures the orgId is saved after first use, even if it came from URL parameter
  if (orgId && orgId !== localStorage.getItem('claudeExporter_organizationId')) {
    localStorage.setItem('claudeExporter_organizationId', orgId);
  }
  
  // Default model timeline for null models
  const DEFAULT_MODEL_TIMELINE = [
    { date: new Date('2024-01-01'), model: 'claude-3-sonnet-20240229' },
    { date: new Date('2024-06-20'), model: 'claude-3-5-sonnet-20240620' },
    { date: new Date('2024-10-22'), model: 'claude-3-5-sonnet-20241022' },
    { date: new Date('2025-02-29'), model: 'claude-3-7-sonnet-20250219' },
    { date: new Date('2025-05-14'), model: 'claude-sonnet-4-20250514' },
    { date: new Date('2025-09-29'), model: 'claude-sonnet-4-5-20250929' }
  ];
  
  // Infer model for conversations with null model based on date
  function inferModel(conversation) {
    if (conversation.model) {
      return conversation.model;
    }
    
    const conversationDate = new Date(conversation.created_at);
    
    for (let i = DEFAULT_MODEL_TIMELINE.length - 1; i >= 0; i--) {
      if (conversationDate >= DEFAULT_MODEL_TIMELINE[i].date) {
        return DEFAULT_MODEL_TIMELINE[i].model;
      }
    }
    
    return DEFAULT_MODEL_TIMELINE[0].model;
  }
  
  // Get current conversation ID from URL
  function getCurrentConversationId() {
    const match = window.location.pathname.match(/\/chat\/([a-f0-9-]+)/);
    return match ? match[1] : null;
  }
  
  // Fetch conversation data
  async function fetchConversation(conversationId) {
    const url = `https://claude.ai/api/organizations/${orgId}/chat_conversations/${conversationId}?tree=True&rendering_mode=messages&render_all_tools=true`;
    
    const response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch conversation: ${response.status}`);
    }
    
    return await response.json();
  }
  
  // Fetch all conversations
  async function fetchAllConversations() {
    const url = `https://claude.ai/api/organizations/${orgId}/chat_conversations`;
    
    const response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch conversations: ${response.status}`);
    }
    
    return await response.json();
  }
  
  // Helper function to reconstruct the current branch from the message tree
  function getCurrentBranch(data) {
    if (!data.chat_messages || !data.current_leaf_message_uuid) {
      return [];
    }
    
    const messageMap = new Map();
    data.chat_messages.forEach(msg => {
      messageMap.set(msg.uuid, msg);
    });
    
    const branch = [];
    let currentUuid = data.current_leaf_message_uuid;
    
    while (currentUuid && messageMap.has(currentUuid)) {
      const message = messageMap.get(currentUuid);
      branch.unshift(message);
      currentUuid = message.parent_message_uuid;
      
      if (!messageMap.has(currentUuid)) {
        break;
      }
    }
    
    return branch;
  }
  
  // Convert to markdown format
  function convertToMarkdown(data, includeMetadata) {
    let markdown = `# ${data.name || 'Untitled Conversation'}\n\n`;
    
    if (includeMetadata) {
      markdown += `**Created:** ${new Date(data.created_at).toLocaleString()}\n`;
      markdown += `**Updated:** ${new Date(data.updated_at).toLocaleString()}\n`;
      markdown += `**Model:** ${data.model}\n\n`;
      markdown += '---\n\n';
    }
    
    const branchMessages = getCurrentBranch(data);
    
    for (const message of branchMessages) {
      const sender = message.sender === 'human' ? '**You**' : '**Claude**';
      markdown += `${sender}:\n\n`;
      
      if (message.content) {
        for (const content of message.content) {
          if (content.text) {
            markdown += `${content.text}\n\n`;
          }
        }
      } else if (message.text) {
        markdown += `${message.text}\n\n`;
      }
      
      if (includeMetadata && message.created_at) {
        markdown += `*${new Date(message.created_at).toLocaleString()}*\n\n`;
      }
      
      markdown += '---\n\n';
    }
    
    return markdown;
  }
  
  // Convert to plain text
  function convertToText(data, includeMetadata) {
    let text = '';
    
    if (includeMetadata) {
      text += `${data.name || 'Untitled Conversation'}\n`;
      text += `Created: ${new Date(data.created_at).toLocaleString()}\n`;
      text += `Updated: ${new Date(data.updated_at).toLocaleString()}\n`;
      text += `Model: ${data.model}\n\n`;
      text += '---\n\n';
    }
    
    const branchMessages = getCurrentBranch(data);
    
    let humanSeen = false;
    let assistantSeen = false;
    
    branchMessages.forEach((message) => {
      let messageText = '';
      if (message.content) {
        for (const content of message.content) {
          if (content.text) {
            messageText += content.text;
          }
        }
      } else if (message.text) {
        messageText = message.text;
      }
      
      let senderLabel;
      if (message.sender === 'human') {
        senderLabel = humanSeen ? 'H' : 'Human';
        humanSeen = true;
      } else {
        senderLabel = assistantSeen ? 'A' : 'Assistant';
        assistantSeen = true;
      }
      
      text += `${senderLabel}: ${messageText}\n\n`;
    });
    
    return text.trim();
  }
  
  // Download file utility
  function downloadFile(content, filename, type = 'application/json') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  
  // Show status message
  function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('claudeExporterStatus');
    if (!statusEl) return;
    
    statusEl.className = `claude-exporter-status ${type}`;
    statusEl.textContent = message;
    statusEl.style.display = 'block';
    
    if (type === 'success') {
      setTimeout(() => {
        statusEl.style.display = 'none';
      }, 3000);
    }
  }
  
  // Export conversation
  async function exportConversation(format, includeMetadata) {
    const conversationId = getCurrentConversationId();
    
    if (!conversationId) {
      showStatus('Could not detect conversation ID. Make sure you are on a Claude.ai conversation page.', 'error');
      return;
    }
    
    showStatus('Fetching conversation...', 'info');
    
    try {
      const data = await fetchConversation(conversationId);
      data.model = inferModel(data);
      
      let content, filename, type;
      
      switch (format) {
        case 'markdown':
          content = convertToMarkdown(data, includeMetadata);
          filename = `claude-conversation-${(data.name || conversationId).replace(/[<>:"/\\|?*]/g, '_')}.md`;
          type = 'text/markdown';
          break;
        case 'text':
          content = convertToText(data, includeMetadata);
          filename = `claude-conversation-${(data.name || conversationId).replace(/[<>:"/\\|?*]/g, '_')}.txt`;
          type = 'text/plain';
          break;
        default:
          content = JSON.stringify(data, null, 2);
          filename = `claude-conversation-${(data.name || conversationId).replace(/[<>:"/\\|?*]/g, '_')}.json`;
          type = 'application/json';
      }
      
      downloadFile(content, filename, type);
      showStatus('Conversation exported successfully!', 'success');
    } catch (error) {
      console.error('Export error:', error);
      showStatus(`Error: ${error.message}`, 'error');
    }
  }
  
  // Export all conversations to ZIP
  async function exportAllConversations(format, includeMetadata) {
    // Load JSZip from CDN if not available
    if (typeof JSZip === 'undefined') {
      showStatus('Loading ZIP library...', 'info');
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Failed to load JSZip library'));
        document.head.appendChild(script);
      });
    }
    
    const button = document.getElementById('claudeExporterExportAllBtn');
    if (button) {
      button.disabled = true;
      button.textContent = 'Exporting...';
    }
    
    // Show progress modal
    const progressModal = document.getElementById('claudeExporterProgressModal');
    if (progressModal) {
      progressModal.style.display = 'block';
    }
    
    try {
      showStatus('Fetching all conversations...', 'info');
      const conversations = await fetchAllConversations();
      
      if (conversations.length === 0) {
        showStatus('No conversations found.', 'error');
        if (progressModal) progressModal.style.display = 'none';
        if (button) {
          button.disabled = false;
          button.textContent = 'Export All Conversations';
        }
        return;
      }
      
      // Infer models for all conversations
      conversations.forEach(conv => {
        conv.model = inferModel(conv);
      });
      
      const zip = new JSZip();
      const total = conversations.length;
      let completed = 0;
      let failed = 0;
      const failedConversations = [];
      
      const progressText = document.getElementById('claudeExporterProgressText');
      const progressBar = document.getElementById('claudeExporterProgressBar');
      const progressStats = document.getElementById('claudeExporterProgressStats');
      
      if (progressText) progressText.textContent = `Exporting ${total} conversations...`;
      
      // Process conversations in batches
      const batchSize = 3;
      for (let i = 0; i < total; i += batchSize) {
        const batch = conversations.slice(i, Math.min(i + batchSize, total));
        const promises = batch.map(async (conv) => {
          try {
            const data = await fetchConversation(conv.uuid);
            data.model = inferModel(data);
            
            let content, filename;
            const safeName = (conv.name || conv.uuid).replace(/[<>:"/\\|?*]/g, '_');
            
            switch (format) {
              case 'markdown':
                content = convertToMarkdown(data, includeMetadata);
                filename = `${safeName}.md`;
                break;
              case 'text':
                content = convertToText(data, includeMetadata);
                filename = `${safeName}.txt`;
                break;
              default:
                content = JSON.stringify(data, null, 2);
                filename = `${safeName}.json`;
            }
            
            zip.file(filename, content);
            completed++;
          } catch (error) {
            console.error(`Failed to export ${conv.name}:`, error);
            failed++;
            failedConversations.push(conv.name || conv.uuid);
          }
        });
        
        await Promise.all(promises);
        
        // Update progress
        const progress = Math.round((completed + failed) / total * 100);
        if (progressBar) progressBar.style.width = `${progress}%`;
        if (progressStats) progressStats.textContent = `${completed} succeeded, ${failed} failed out of ${total}`;
        
        // Small delay between batches
        if (i + batchSize < total) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }
      
      // Add summary file
      const summary = {
        export_date: new Date().toISOString(),
        total_conversations: total,
        successful_exports: completed,
        failed_exports: failed,
        failed_conversations: failedConversations,
        format: format,
        include_metadata: includeMetadata
      };
      zip.file('export_summary.json', JSON.stringify(summary, null, 2));
      
      // Generate and download ZIP
      if (progressText) progressText.textContent = 'Creating ZIP file...';
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 }
      }, (metadata) => {
        if (progressBar) {
          const zipProgress = Math.round(metadata.percent);
          progressBar.style.width = `${zipProgress}%`;
        }
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `claude-all-conversations-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      if (progressModal) progressModal.style.display = 'none';
      
      if (failed > 0) {
        showStatus(`Exported ${completed} of ${total} conversations (${failed} failed). Check export_summary.json in the ZIP.`, 'info');
      } else {
        showStatus(`Successfully exported all ${completed} conversations!`, 'success');
      }
      
    } catch (error) {
      console.error('Bulk export error:', error);
      showStatus(`Export failed: ${error.message}`, 'error');
      const progressModal = document.getElementById('claudeExporterProgressModal');
      if (progressModal) progressModal.style.display = 'none';
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = 'Export All Conversations';
      }
    }
  }
  
  // Create floating control panel
  function createControlPanel() {
    // Remove existing panel if present
    const existing = document.getElementById('claudeExporterPanel');
    if (existing) {
      existing.remove();
    }
    
    const panel = document.createElement('div');
    panel.id = 'claudeExporterPanel';
    panel.innerHTML = `
      <div style="background: white; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.3); padding: 20px; min-width: 300px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; position: relative;">
        <button id="claudeExporterClose" style="position: absolute; top: 10px; right: 10px; background: none; border: none; font-size: 24px; cursor: pointer; color: #999; line-height: 1;">&times;</button>
        <h3 style="margin: 0 0 15px 0; color: #5436DA; font-size: 18px;">📥 Export Conversation</h3>
        
        <label style="display: block; margin-bottom: 8px; font-size: 14px; font-weight: 500;">Format:</label>
        <select id="claudeExporterFormat" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 6px; margin-bottom: 15px; font-size: 14px;">
          <option value="json">JSON (Full Data)</option>
          <option value="markdown">Markdown</option>
          <option value="text">Plain Text</option>
        </select>
        
        <label style="display: flex; align-items: center; margin-bottom: 15px; font-size: 14px; cursor: pointer;">
          <input type="checkbox" id="claudeExporterMetadata" checked style="margin-right: 8px;">
          Include metadata (timestamps, model, etc.)
        </label>
        
        <button id="claudeExporterExportBtn" style="width: 100%; padding: 12px; background: #5436DA; color: white; border: none; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.3s; margin-bottom: 10px;">
          Export Current Conversation
        </button>
        
        <button id="claudeExporterExportAllBtn" style="width: 100%; padding: 12px; background: #28a745; color: white; border: none; border-radius: 6px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.3s;">
          Export All Conversations (ZIP)
        </button>
        
        <div id="claudeExporterStatus" style="margin-top: 15px; padding: 10px; border-radius: 6px; display: none; font-size: 13px;"></div>
      </div>
    `;
    
    // Create progress modal
    const progressModal = document.createElement('div');
    progressModal.id = 'claudeExporterProgressModal';
    progressModal.style.cssText = 'display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 999999;';
    progressModal.innerHTML = `
      <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 30px; border-radius: 8px; min-width: 400px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <h3 style="margin-top: 0; color: #5436DA;">Exporting Conversations</h3>
        <div style="margin: 20px 0;">
          <div id="claudeExporterProgressText" style="margin-bottom: 10px;">Preparing export...</div>
          <div style="background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden;">
            <div id="claudeExporterProgressBar" style="background: #5436DA; height: 100%; width: 0%; transition: width 0.3s;"></div>
          </div>
          <div id="claudeExporterProgressStats" style="margin-top: 10px; font-size: 14px; color: #666;"></div>
        </div>
        <button id="claudeExporterCancelBtn" style="padding: 8px 16px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
      </div>
    `;
    document.body.appendChild(progressModal);
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      #claudeExporterPanel {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 99999;
        animation: slideUp 0.3s ease;
      }
      
      @keyframes slideUp {
        from {
          transform: translateY(20px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      
      #claudeExporterClose:hover {
        color: #333;
      }
      
      #claudeExporterExportBtn:hover {
        background: #4329B8 !important;
      }
      
      #claudeExporterExportAllBtn:hover {
        background: #218838 !important;
      }
      
      #claudeExporterExportAllBtn:disabled {
        background: #ccc !important;
        cursor: not-allowed;
      }
      
      .claude-exporter-status {
        display: block !important;
      }
      
      .claude-exporter-status.success {
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
      }
      
      .claude-exporter-status.error {
        background: #f8d7da;
        color: #721c24;
        border: 1px solid #f5c6cb;
      }
      
      .claude-exporter-status.info {
        background: #d1ecf1;
        color: #0c5460;
        border: 1px solid #bee5eb;
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(panel);
    
    // Close button
    document.getElementById('claudeExporterClose').addEventListener('click', () => {
      panel.remove();
      window.claudeExporterInjected = false;
    });
    
    // Export button
    document.getElementById('claudeExporterExportBtn').addEventListener('click', () => {
      const format = document.getElementById('claudeExporterFormat').value;
      const includeMetadata = document.getElementById('claudeExporterMetadata').checked;
      exportConversation(format, includeMetadata);
    });
    
    // Export all button
    document.getElementById('claudeExporterExportAllBtn').addEventListener('click', () => {
      const format = document.getElementById('claudeExporterFormat').value;
      const includeMetadata = document.getElementById('claudeExporterMetadata').checked;
      exportAllConversations(format, includeMetadata);
    });
    
    // Close progress modal button
    document.getElementById('claudeExporterCancelBtn').addEventListener('click', () => {
      progressModal.style.display = 'none';
    });
  }
  
  // Always create the control panel - it works from any Claude.ai page
  // Single export requires a conversation page, but bulk export works from anywhere
  createControlPanel();
})();

