chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'summarizeTranscript') {
    summarizeWithGemini(message.transcript, message.apiKey, message.title)
      .then(summary => {
        sendResponse({ success: true, summary: summary });
      })
      .catch(error => {
        console.error('Summarization error:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
});

async function summarizeWithGemini(transcript, apiKey, videoTitle) {
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;
  
  const prompt = `Please provide a comprehensive summary of the following YouTube video transcript. The video title is: "${videoTitle}"

Structure your summary as follows:
1. **Main Topic**: What is the video primarily about?
2. **Key Points**: List the 3-5 most important points discussed
3. **Conclusion**: What are the main takeaways or conclusions?

Keep the summary clear, concise, and well-organized. Focus on the most valuable information for someone who wants to quickly understand the video's content.

Transcript:
${transcript}`;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates || data.candidates.length === 0) {
      throw new Error('No summary generated');
    }

    const summary = data.candidates[0].content.parts[0].text;
    return summary;
  } catch (error) {
    console.error('Gemini API error:', error);
    throw new Error(`Failed to generate summary: ${error.message}`);
  }
}