document.addEventListener('DOMContentLoaded', async () => {
  const apiKeyInput = document.getElementById('apiKeyInput');
  const extractBtn = document.getElementById('extractBtn');
  const videoInfo = document.getElementById('videoInfo');
  const videoTitle = document.getElementById('videoTitle');
  const notYoutube = document.getElementById('notYoutube');
  const loading = document.getElementById('loading');
  const loadingText = document.getElementById('loadingText');
  const summary = document.getElementById('summary');
  const summaryText = document.getElementById('summaryText');
  const error = document.getElementById('error');
  const apiKeySection = document.getElementById('apiKeySection');

  let currentTab = null;

  const storedApiKey = await chrome.storage.local.get(['geminiApiKey']);
  if (storedApiKey.geminiApiKey) {
    apiKeyInput.value = storedApiKey.geminiApiKey;
  }

  apiKeyInput.addEventListener('change', async () => {
    const apiKey = apiKeyInput.value.trim();
    await chrome.storage.local.set({ geminiApiKey: apiKey });
    updateExtractButtonState();
  });

  async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  function isYouTubeVideo(url) {
    return url && url.includes('youtube.com/watch');
  }

  function showElement(element) {
    element.style.display = 'block';
  }

  function hideElement(element) {
    element.style.display = 'none';
  }

  function showError(message) {
    error.textContent = message;
    showElement(error);
    hideElement(loading);
    hideElement(summary);
  }

  function updateExtractButtonState() {
    const hasApiKey = apiKeyInput.value.trim().length > 0;
    extractBtn.disabled = !hasApiKey;
    
    if (!hasApiKey) {
      extractBtn.textContent = 'Enter API Key First';
    } else {
      extractBtn.textContent = 'Extract & Summarize Transcript';
    }
  }

  async function initializePopup() {
    try {
      currentTab = await getCurrentTab();
      
      hideElement(error);
      hideElement(loading);
      hideElement(summary);
      
      if (!isYouTubeVideo(currentTab.url)) {
        hideElement(videoInfo);
        showElement(notYoutube);
        return;
      }

      hideElement(notYoutube);
      showElement(videoInfo);
      
      const response = await chrome.tabs.sendMessage(currentTab.id, { 
        action: 'getVideoInfo' 
      }).catch(() => null);
      
      if (response && response.title) {
        videoTitle.textContent = response.title;
      } else {
        const titleMatch = currentTab.title.match(/^(.+) - YouTube$/);
        videoTitle.textContent = titleMatch ? titleMatch[1] : 'Current Video';
      }
      
      updateExtractButtonState();
      
    } catch (err) {
      console.error('Initialization error:', err);
      showError('Failed to initialize extension. Please refresh the page.');
    }
  }

  extractBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      showError('Please enter your Gemini API key first.');
      return;
    }

    if (!currentTab || !isYouTubeVideo(currentTab.url)) {
      showError('Please navigate to a YouTube video first.');
      return;
    }

    try {
      hideElement(error);
      hideElement(summary);
      showElement(loading);
      loadingText.textContent = 'Extracting transcript...';
      
      extractBtn.disabled = true;

      const transcriptResponse = await chrome.tabs.sendMessage(currentTab.id, {
        action: 'extractTranscript'
      });

      if (!transcriptResponse.success || !transcriptResponse.transcript) {
        throw new Error('Could not extract transcript. Make sure the video has captions available.');
      }

      loadingText.textContent = 'Generating summary with Gemini AI...';

      const summaryResponse = await chrome.runtime.sendMessage({
        action: 'summarizeTranscript',
        transcript: transcriptResponse.transcript,
        title: transcriptResponse.title || videoTitle.textContent,
        apiKey: apiKey
      });

      hideElement(loading);

      if (!summaryResponse.success) {
        throw new Error(summaryResponse.error || 'Failed to generate summary');
      }

      summaryText.innerHTML = formatSummary(summaryResponse.summary);
      showElement(summary);

    } catch (err) {
      console.error('Extract error:', err);
      showError(err.message || 'An unexpected error occurred');
    } finally {
      extractBtn.disabled = false;
      updateExtractButtonState();
    }
  });

  function formatSummary(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n\n/g, '<br><br>')
      .replace(/\n/g, '<br>')
      .replace(/(\d+\.\s)/g, '<br>$1');
  }

  await initializePopup();
});