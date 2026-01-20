require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const morgan = require('morgan');

const entriesRouter = require('./routes/entries');
const aiRouter = require('./routes/ai');
const multer = require('multer');
const upload = multer();
let openaiClient = null;

// Initialize self-destruct service
require('./services/selfDestructService');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "media-src": ["'self'", "blob:"],
      "img-src": ["'self'", "data:", "blob:"],
      "script-src": ["'self'", "https://cdn.jsdelivr.net"],
      "style-src": ["'self'", "'unsafe-inline'"],
      "connect-src": ["'self'"]
    }
  }
}));
app.use(cors());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/public', express.static(path.join(__dirname, '..', 'public')));
app.use('/public/manifest.json', express.static(path.join(__dirname, '..', 'public', 'manifest.json')));
// Disable etags and caching for API responses to prevent 304/empty body issues in fetch
app.set('etag', false);
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

app.get('/', (req, res) => {
  res.render('index', { title: 'Voice Diary' });
});

app.use('/api/entries', entriesRouter);
app.use('/api/ai', aiRouter);

// High-quality server transcription via OpenAI Whisper (requires OPENAI_API_KEY)
// Supports multi-language detection
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Missing audio file' });
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(501).json({ error: 'Server transcription disabled. Set OPENAI_API_KEY in .env' });
    if (!openaiClient) {
      const OpenAI = require('openai');
      openaiClient = new OpenAI({ apiKey });
    }
    const { toFile } = require('openai/uploads');
    const file = await toFile(req.file.buffer, req.file.originalname || 'audio.webm');
    const resp = await openaiClient.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      language: req.body.language || undefined // Auto-detect if not specified
    });
    res.json({ 
      text: resp.text || '',
      language: resp.language || 'en' // Whisper returns detected language
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Transcription failed' });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`\n${signal} received. Closing server...`);
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
  // Fallback in case close hangs
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});


