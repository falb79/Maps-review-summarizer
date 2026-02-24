# Taqeem (تقييم)
### AI-Powered Google Maps Review Summarizer

Get the essence of Google Maps reviews with a single click. Taqeem uses AI to condense hundreds of comments into a concise summary in a friendly Saudi dialect, helping you make faster and better decisions.

## Features

- Adds a (summary button) directly to Google Maps reviews.

- Delivers AI summaries in a structured Saudi Dialect.

- Clean and simple UI inside the page.


## Built with

- Frontend: Vanilla JavaScript, CSS (Flexbox), Chrome Extension API.

- Backend: Node.js, Express.js.

- AI: Google Gemini 2.0 Flash API.

## 🚀Quick Start 
### 1| Clone Repository
```
git clone https://github.com/falb79/Maps-review-summarizer.git
cd Maps-review-summarizer 
```
### 2| Set the API key 
1. Get an API key from https://aistudio.google.com/api-keys 
2. Create a file named .env in the **server** folder
3. Add the following to your .env and paste your API: 
```
GEMINI_API_KEY=your_api_key_here
```

### 3| Start the Server

```
cd server
npm install
node server.js
```
Server will run at: 
http://localhost:3000

### 4| Load the Extension in Chrome

1. Open `chrome://extensions`. 

2. Enable Developer Mode (top right).

3. Click Load unpacked.

4. Select the extension folder.

### 5| How to Use

- Open a place page in Google Maps

- Open the Reviews section (important)

- Click the “زبدة التقييمات” button

- Wait for the AI summary 

## ⚠️Notes

- The server must be running before using the extension.

- An API Key is required for the AI service.

## Future Improvements

🧈 Multi-language support.

🧈 Custom UI: Choose the summary tone (Professional, Concise).

🧈 Enhanced text extraction and handling.

## Feedback & Suggestions

I’d love to hear your ideas to improve this project! 
If you have any suggestions, please open an [Issue](https://github.com/falb79/Maps-review-summarizer/issues) or send a message with your feedback.

