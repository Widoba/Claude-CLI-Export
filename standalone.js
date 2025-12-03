// Standalone version - works without Chrome extension APIs
// Uses localStorage instead of chrome.storage

// ============================================================================
// DEFAULT ORGANIZATION ID - Replace this with your Organization ID
// ============================================================================
const DEFAULT_ORG_ID = 'f11e0bc0-cbe5-4b0b-aac1-6cfe104814a4'; // Paste your Organization ID here (e.g., 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx')
// ============================================================================

// Load saved settings on page load
document.addEventListener('DOMContentLoaded', () => {
  // Check localStorage first, then use default
  const savedOrgId = localStorage.getItem('claudeExporter_organizationId') || DEFAULT_ORG_ID;
  
  if (savedOrgId) {
    document.getElementById('orgId').value = savedOrgId;
    // If using default, save it to localStorage
    if (DEFAULT_ORG_ID && !localStorage.getItem('claudeExporter_organizationId')) {
      localStorage.setItem('claudeExporter_organizationId', DEFAULT_ORG_ID);
    }
    showStatus('status', 'Organization ID loaded', 'success');
    setTimeout(() => hideStatus('status'), 2000);
  }
  
  // Generate bookmarklet code
  generateBookmarklet();
});

// Save settings
document.getElementById('saveBtn').addEventListener('click', () => {
  const orgId = document.getElementById('orgId').value.trim();
  
  if (!orgId) {
    showStatus('status', 'Please enter an Organization ID', 'error');
    return;
  }
  
  // Validate UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(orgId)) {
    showStatus('status', 'Invalid Organization ID format. It should be a UUID like: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', 'error');
    return;
  }
  
  localStorage.setItem('claudeExporter_organizationId', orgId);
  showStatus('status', 'Settings saved successfully!', 'success');
  generateBookmarklet(); // Regenerate bookmarklet with new org ID
});

// Test connection
document.getElementById('testBtn').addEventListener('click', async () => {
  const orgId = document.getElementById('orgId').value.trim();
  
  if (!orgId) {
    showStatus('testStatus', 'Please save an Organization ID first', 'error');
    return;
  }
  
  showStatus('testStatus', 'Testing connection...', 'info');
  
  try {
    const response = await fetch(`https://claude.ai/api/organizations/${orgId}/chat_conversations`, {
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      showStatus('testStatus', `Success! Found ${data.length} conversations.`, 'success');
    } else if (response.status === 401) {
      showStatus('testStatus', 'Not authenticated. Please make sure you are logged into Claude.ai in another tab.', 'error');
    } else if (response.status === 403) {
      showStatus('testStatus', 'Access denied. The Organization ID might be incorrect.', 'error');
    } else {
      showStatus('testStatus', `Connection failed with status: ${response.status}`, 'error');
    }
  } catch (error) {
    if (error.message.includes('CORS') || error.message.includes('Failed to fetch')) {
      showStatus('testStatus', 'CORS error: This is normal when opening the file directly. The bookmarklet will work fine! If you want to test here, serve the file from a local web server (see instructions below).', 'info');
    } else {
      showStatus('testStatus', `Connection error: ${error.message}. Make sure you're logged into Claude.ai.`, 'error');
    }
  }
});

// Generate bookmarklet code
function generateBookmarklet() {
  // Use saved value, or default, or empty string
  const orgId = localStorage.getItem('claudeExporter_organizationId') || DEFAULT_ORG_ID || '';
  
  // Create a bookmarklet that loads the inject script
  // First try to load from the same directory, fallback to inline code
  const basePath = window.location.origin + window.location.pathname.replace('standalone.html', '');
  const injectScriptUrl = basePath + 'standalone-inject.js';
  
  // Simple bookmarklet that loads the script
  const bookmarkletCode = `javascript:(function(){var orgId='${orgId}';if(!orgId){alert('Please set your Organization ID first. Open standalone.html and configure it.');return;}if(window.claudeExporterInjected){return;}var s=document.createElement('script');s.src='${injectScriptUrl}';s.onerror=function(){alert('Could not load script. Make sure standalone-inject.js is in the same folder as standalone.html, or use the Browser Console method instead.');};document.body.appendChild(s);})();`;
  
  document.getElementById('bookmarkletCode').textContent = bookmarkletCode;
  document.getElementById('bookmarkletLink').href = bookmarkletCode;
}

// Helper functions
function showStatus(elementId, message, type) {
  const statusEl = document.getElementById(elementId);
  statusEl.textContent = message;
  statusEl.className = `status show ${type}`;
}

function hideStatus(elementId) {
  const statusEl = document.getElementById(elementId);
  statusEl.className = 'status';
}

