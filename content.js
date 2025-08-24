function extractTranscript() {
  const transcript = [];
  
  const transcriptElements = document.querySelectorAll('ytd-transcript-segment-renderer');
  
  if (transcriptElements.length === 0) {
    return null;
  }
  
  transcriptElements.forEach(element => {
    const textElement = element.querySelector('.segment-text');
    if (textElement) {
      transcript.push(textElement.textContent.trim());
    }
  });
  
  return transcript.join(' ');
}

function getVideoTitle() {
  const titleElement = document.querySelector('h1.ytd-watch-metadata yt-formatted-string');
  return titleElement ? titleElement.textContent.trim() : 'Unknown Video';
}

function getVideoId() {
  const url = new URL(window.location.href);
  return url.searchParams.get('v');
}

function openTranscriptPanel() {
  const moreActionsButton = document.querySelector('[aria-label="More actions"]');
  if (moreActionsButton) {
    moreActionsButton.click();
    
    setTimeout(() => {
      const transcriptButton = document.querySelector('[role="menuitem"] tp-yt-paper-item:has([aria-label*="transcript" i])');
      if (transcriptButton) {
        transcriptButton.click();
      } else {
        const showTranscriptButton = Array.from(document.querySelectorAll('[role="menuitem"]')).find(
          item => item.textContent.toLowerCase().includes('transcript')
        );
        if (showTranscriptButton) {
          showTranscriptButton.click();
        }
      }
    }, 500);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'extractTranscript') {
    let transcript = extractTranscript();
    
    if (!transcript) {
      openTranscriptPanel();
      
      setTimeout(() => {
        transcript = extractTranscript();
        sendResponse({
          success: !!transcript,
          transcript: transcript,
          title: getVideoTitle(),
          videoId: getVideoId()
        });
      }, 2000);
      
      return true;
    }
    
    sendResponse({
      success: true,
      transcript: transcript,
      title: getVideoTitle(),
      videoId: getVideoId()
    });
  }
});

let lastVideoId = getVideoId();
const observer = new MutationObserver(() => {
  const currentVideoId = getVideoId();
  if (currentVideoId && currentVideoId !== lastVideoId) {
    lastVideoId = currentVideoId;
    chrome.runtime.sendMessage({
      action: 'videoChanged',
      videoId: currentVideoId,
      title: getVideoTitle()
    });
  }
});

observer.observe(document.body, { childList: true, subtree: true });