const express = require('express');
const router = express.Router();
const aiReflectionService = require('../services/aiReflectionService');
const emotionTrendService = require('../services/emotionTrendService');
const voiceAnalysisService = require('../services/voiceAnalysisService');
const personTopicGraphService = require('../services/personTopicGraphService');
const memoryModeService = require('../services/memoryModeService');
const dailyPromptService = require('../services/dailyPromptService');
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

// Weekly Reflection
router.get('/reflection/weekly', (req, res) => {
  try {
    const reflection = aiReflectionService.getWeeklyReflection();
    res.json(reflection);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Emotion Trend Prediction
router.get('/trend/emotion', (req, res) => {
  try {
    const days = parseInt(req.query.days) || 4;
    const trend = emotionTrendService.getEmotionTrend(days);
    res.json(trend);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Voice Analysis
router.post('/analyze/voice', (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Missing text' });
    }
    const analysis = voiceAnalysisService.analyzeVoiceFromText(text);
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Person-Topic Graph
router.get('/graph/person-topic', (req, res) => {
  try {
    const graph = personTopicGraphService.getPersonTopicGraph();
    res.json(graph);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Memory Mode (Monthly Summary)
router.get('/memory/monthly', (req, res) => {
  try {
    const monthOffset = parseInt(req.query.offset) || 0;
    const summary = memoryModeService.getMemoryMode(monthOffset);
    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daily Prompt
router.get('/prompt/daily', (req, res) => {
  try {
    const entries = readDb();
    const prompt = dailyPromptService.getDailyPrompt(entries);
    res.json({ prompt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Emotion Dashboard Data
router.get('/dashboard/emotions', (req, res) => {
  try {
    const entries = readDb();
    const period = req.query.period || 'week'; // week, month, all
    
    let filtered = entries;
    const now = new Date();
    
    if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = entries.filter(e => new Date(e.createdAt) >= weekAgo);
    } else if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = entries.filter(e => new Date(e.createdAt) >= monthAgo);
    }
    
    const emotionCounts = {};
    const emotionByDay = {};
    
    filtered.forEach(entry => {
      const day = new Date(entry.createdAt).toISOString().split('T')[0];
      if (!emotionByDay[day]) emotionByDay[day] = {};
      
      (entry.metadata?.emotions || []).forEach(emotion => {
        emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
        emotionByDay[day][emotion] = (emotionByDay[day][emotion] || 0) + 1;
      });
    });
    
    const topEmotions = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emotion, count]) => ({ emotion, count }));
    
    res.json({
      period,
      totalEntries: filtered.length,
      emotionCounts,
      topEmotions,
      emotionByDay,
      chartData: {
        labels: topEmotions.map(e => e.emotion),
        data: topEmotions.map(e => e.count)
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

