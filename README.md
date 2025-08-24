# YouTube Transcript Summarizer

A Chrome extension that extracts YouTube video transcripts and generates AI-powered summaries using Google's Gemini AI.

## Features

- **Automatic Transcript Extraction**: Extracts transcripts from YouTube videos with captions
- **AI-Powered Summaries**: Uses Google's Gemini Pro model to generate comprehensive summaries
- **Clean Interface**: Modern, user-friendly popup interface
- **Secure API Key Storage**: Safely stores your Gemini API key locally
- **Real-time Processing**: Displays loading states and progress updates

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension directory
5. The extension will appear in your Chrome toolbar

## Setup

1. Get a Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click the extension icon while on any YouTube video
3. Enter your API key in the provided field
4. The API key will be stored securely for future use

## Usage

1. Navigate to any YouTube video with captions/transcripts
2. Click the extension icon in your Chrome toolbar
3. Click "Extract & Summarize Transcript"
4. Wait for the extension to:
   - Extract the video transcript
   - Generate an AI summary using Gemini
5. View the structured summary with:
   - Main topic overview
   - Key points (3-5 most important)
   - Conclusions and takeaways

## File Structure

```
├── manifest.json          # Extension configuration and permissions
├── popup.html             # Extension popup interface
├── popup.js              # Popup logic and user interactions
├── content.js            # YouTube page interaction and transcript extraction
├── background.js         # Gemini AI integration and API calls
└── README.md            # This file
```

## Permissions

The extension requires the following permissions:
- `activeTab`: Access to the current YouTube tab
- `storage`: Store API key securely
- `https://generativelanguage.googleapis.com/*`: Access to Gemini API
- `https://www.youtube.com/*`: Access to YouTube pages

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension format)
- **AI Model**: Google Gemini Pro
- **Supported Sites**: YouTube video pages (`youtube.com/watch*`)
- **Requirements**: Videos must have available captions/transcripts

## Privacy

- API keys are stored locally in Chrome's storage
- No user data is transmitted except to Google's Gemini API
- Transcripts are processed only for summarization and not stored

## Troubleshooting

**"Could not extract transcript" error:**
- Ensure the video has captions/transcripts available
- Try refreshing the YouTube page
- Some videos may not have extractable transcripts

**API key issues:**
- Verify your Gemini API key is valid
- Check your Google AI Studio account status
- Ensure the API key has proper permissions

**Extension not loading:**
- Refresh the YouTube page
- Disable and re-enable the extension
- Check Chrome's extension permissions

## Development

To modify or extend this extension:

1. Edit the relevant files (`popup.js`, `content.js`, `background.js`)
2. Reload the extension in Chrome extensions page
3. Test on YouTube videos with captions

## License

This project is open source. Feel free to modify and distribute according to your needs.