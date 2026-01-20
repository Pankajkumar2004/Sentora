# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn

## Installation Steps

1. **Install dependencies:**
```bash
npm install
```

2. **Create data directory (if it doesn't exist):**
```bash
# Windows PowerShell
New-Item -ItemType Directory -Force -Path data

# Linux/Mac
mkdir -p data
```

3. **Create .env file (optional, for OpenAI transcription):**
```env
PORT=3000
OPENAI_API_KEY=your_key_here
```

4. **Start the server:**
```bash
npm start
```

5. **Open browser:**
Navigate to `http://localhost:3000`

## First Use

1. Allow microphone access when prompted
2. Click "Start Recording"
3. Speak your thoughts
4. Click "Stop"
5. Click "Encrypt & Save"

## Features to Try

- **Voice Commands**: Click "Voice Commands" and say "Start a new entry"
- **Dashboard**: Click "Dashboard" tab to see emotion charts
- **Memory Mode**: Click "Memory Mode" for monthly summary
- **Self-Destruct**: Check the box when saving to auto-delete entries

## Troubleshooting

### Microphone not working
- Check browser permissions
- Use HTTPS or localhost (required for getUserMedia)

### Transcription not working
- Set OPENAI_API_KEY in .env file
- Or use browser's built-in Web Speech API (auto-transcribe checkbox)

### Charts not showing
- Check browser console for errors
- Ensure Chart.js CDN is accessible

### PWA not installing
- Use HTTPS or localhost
- Icons are optional (app will work without them)

## Notes

- All data is encrypted client-side
- Works offline (entries queued in IndexedDB)
- No database required (uses JSON file for demo)


