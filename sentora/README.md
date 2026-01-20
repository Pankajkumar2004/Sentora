# Sentora - Advanced Voice Diary

A comprehensive, offline-first, encrypted, AI-assisted voice diary application with emotion visualization, trend analysis, and intelligent insights.

## 🚀 Features

### 🎨 Playback with Emotion Visualization
- Real-time waveform visualization during playback
- Colored bars representing emotions (green = happy, red = sad, etc.)
- Visual progress indicator

### 🤖 AI Intelligence & Adaptive Behavior

#### a) AI Reflection Bot
- Weekly reflection messages based on your entries
- Personalized insights: "You mentioned being anxious 3 times this week. Want to talk about what triggered it?"

#### b) Emotion Trend Prediction
- AI predicts emotional trajectory based on patterns
- Insights like "Your stress levels have been rising over the past 4 days"
- Pattern detection: "You tend to feel more positive after evening reflections"

#### c) Voice Tone + Sentiment Analysis
- Analyzes tone and pitch from audio
- Detects sarcasm, tiredness, energy levels
- Tags moods accordingly

#### d) Person-Topic Graph
- AI-generated memory graph
- Nodes = People/Topics
- Edges = Emotional weight of connections
- Example: "John → Anxiety (strong link)" or "Work → Neutral"

#### e) Smart Voice Commands
- Offline voice commands:
  - "Start a new entry"
  - "Summarize my week"
  - "Delete my last recording"

### 🎨 UX & Product Innovation

#### a) Emotion Dashboard
- Daily, weekly, and monthly emotion stats
- Pie charts and heatmaps using Chart.js
- "Top 3 emotions this month: Calm, Focused, Joyful"

#### b) Memory Mode
- Monthly summary like Spotify Wrapped
- "You recorded 28 entries this month. You talked about family 12 times. Most frequent emotion: Hopeful."

#### c) Daily AI Prompts
- AI generates custom reflection questions daily
- Contextual prompts based on your recent entries
- Examples: "What's one thing that made you smile today?"

#### d) Cross-Device Sync with End-to-End Encryption
- Built as a PWA (Progressive Web App)
- Works offline, syncs securely when online
- Full E2EE - even the server cannot read your data

#### e) Multi-language Support
- Automatic language detection for transcription
- Uses Whisper multilingual model

### 🔒 Security, Privacy & Data Innovation

#### a) End-to-End Encryption (E2EE)
- Each user's diary entries are encrypted locally before upload
- AES-GCM encryption with client-side keys
- Even the admin/server cannot read your data

#### b) Zero-Knowledge Summaries
- AI summaries computed client-side or on encrypted data
- Privacy-first approach

#### c) Self-Destruct Mode
- Option for "private mode" entries
- Auto-delete after N days
- Perfect for sensitive thoughts

## 📦 Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment variables (optional):**
Create a `.env` file:
```
PORT=3000
OPENAI_API_KEY=your_openai_api_key_here  # Optional, for server-side transcription
```

3. **Create data directory:**
```bash
mkdir -p data
```

4. **Start the server:**
```bash
npm start
# or for development with auto-reload:
npm run dev
```

5. **Open in browser:**
Navigate to `http://localhost:3000`

## 🎯 Usage

### Recording an Entry
1. Click "Start Recording" to begin
2. Speak your thoughts
3. Click "Stop" when done
4. Review transcript and emotions (auto-detected)
5. Click "Encrypt & Save" to store securely

### Using Voice Commands
1. Click "Voice Commands" button
2. Say commands like:
   - "Start a new entry"
   - "Stop"
   - "Save"
   - "Summarize my week"
   - "Delete my last recording"

### Viewing Dashboards
- **Entries Tab**: View all your entries with search
- **Dashboard Tab**: See emotion charts and statistics
- **Memory Mode**: Monthly summaries and insights
- **Person-Topic Graph**: Visualize connections between people and topics
- **AI Insights**: Weekly reflections and trend predictions

### Self-Destruct Mode
1. Check "Self-Destruct Mode" when saving
2. Enter number of days (1-365)
3. Entry will automatically delete after the specified time

## 🔧 API Endpoints

### Entries
- `GET /api/entries` - List all entries
- `POST /api/entries` - Create new entry
- `GET /api/entries/:id` - Get specific entry
- `DELETE /api/entries/:id` - Delete entry
- `POST /api/entries/:id/self-destruct` - Enable self-destruct

### AI Services
- `GET /api/ai/reflection/weekly` - Get weekly reflection
- `GET /api/ai/trend/emotion?days=4` - Get emotion trend
- `POST /api/ai/analyze/voice` - Analyze voice tone/sentiment
- `GET /api/ai/graph/person-topic` - Get person-topic graph
- `GET /api/ai/memory/monthly?offset=0` - Get monthly summary
- `GET /api/ai/prompt/daily` - Get daily prompt
- `GET /api/ai/dashboard/emotions?period=week` - Get dashboard data

### Transcription
- `POST /api/transcribe` - Transcribe audio (requires OPENAI_API_KEY)

## 🛠️ Technology Stack

- **Backend**: Node.js, Express
- **Frontend**: Vanilla JavaScript, Chart.js
- **Encryption**: Web Crypto API (AES-GCM)
- **Storage**: JSON file (demo), IndexedDB (offline)
- **PWA**: Service Worker, Web App Manifest
- **AI**: OpenAI Whisper (transcription), Sentiment analysis
- **Visualization**: Chart.js, Canvas API

## 🔐 Security Notes

- Encryption is performed client-side with keys stored in localStorage
- For production: derive keys from user passphrase using PBKDF2/Argon2
- Never send passphrase to server
- Backend stores only encrypted blobs + metadata
- Self-destruct entries are automatically cleaned up by cron job

## 📱 PWA Features

- Installable on mobile and desktop
- Works offline with IndexedDB caching
- Background sync when online
- Service worker for offline functionality

## 🌍 Multi-language Support

- Automatic language detection via Whisper
- Supports all languages Whisper supports
- Language stored in entry metadata

## 🎨 Emotion Visualization

During playback, the waveform shows:
- **Green**: Happy, Grateful, Hopeful
- **Red**: Sad, Stressed, Angry
- **Orange**: Anxious
- **Blue**: Calm, Focused
- **Purple**: Hopeful
- **Gray**: Neutral

## 📊 Dashboard Features

- **Pie Chart**: Top emotions distribution
- **Heatmap/Bar Chart**: Emotion timeline by day
- **Statistics**: Total entries, top emotions, patterns

## 🧠 AI Features

- **Weekly Reflection**: Analyzes your week and provides insights
- **Trend Prediction**: Predicts emotional trajectory
- **Pattern Detection**: Finds patterns in your entries
- **Contextual Prompts**: Daily questions based on your mood

## 🚧 Roadmap

- [ ] User accounts with proper key management
- [ ] Cloud storage (S3) for encrypted blobs
- [ ] Advanced graph visualization (D3.js)
- [ ] Mobile app (React Native)
- [ ] Export functionality (PDF, JSON)
- [ ] Sharing (encrypted) entries
- [ ] Collaborative features

## 📝 License

ISC

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a PR.

## ⚠️ Note

This is a demo application. For production use:
- Implement proper user authentication
- Use a real database (PostgreSQL, MongoDB)
- Add rate limiting
- Implement proper key derivation
- Add comprehensive error handling
- Add tests
- Set up monitoring and logging
