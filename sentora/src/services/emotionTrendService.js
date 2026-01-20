// Emotion Trend Prediction - Predicts emotional trajectory
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function calculateEmotionScore(emotion) {
  const scores = {
    happy: 5,
    calm: 4,
    focused: 4,
    grateful: 5,
    hopeful: 4,
    sad: 1,
    anxious: 1,
    stressed: 1,
    angry: 1,
    depressed: 0
  };
  return scores[emotion] || 2.5;
}

function analyzeTrend(entries, days = 4) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  
  const recent = entries
    .filter(e => new Date(e.createdAt) >= cutoff)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  if (recent.length < 2) return null;

  const scores = recent.map(entry => {
    const emotions = entry.metadata?.emotions || [];
    if (emotions.length === 0) return 2.5;
    const avg = emotions.reduce((sum, e) => sum + calculateEmotionScore(e), 0) / emotions.length;
    return avg;
  });

  // Simple linear regression
  const n = scores.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = scores.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * scores[i], 0);
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const trend = slope > 0.1 ? 'rising' : slope < -0.1 ? 'falling' : 'stable';

  return {
    trend,
    slope: slope.toFixed(2),
    currentScore: scores[scores.length - 1],
    daysAnalyzed: days,
    prediction: trend === 'rising' 
      ? 'Your stress levels have been rising over the past few days.'
      : trend === 'falling'
      ? 'Your mood has been improving over the past few days.'
      : 'Your emotional state has been relatively stable.'
  };
}

function detectPatterns(entries) {
  const byTimeOfDay = { morning: [], afternoon: [], evening: [], night: [] };
  
  entries.forEach(entry => {
    const date = new Date(entry.createdAt);
    const hour = date.getHours();
    let period = 'afternoon';
    if (hour >= 5 && hour < 12) period = 'morning';
    else if (hour >= 12 && hour < 17) period = 'afternoon';
    else if (hour >= 17 && hour < 21) period = 'evening';
    else period = 'night';
    
    byTimeOfDay[period].push(entry);
  });

  const periodScores = {};
  Object.keys(byTimeOfDay).forEach(period => {
    const periodEntries = byTimeOfDay[period];
    if (periodEntries.length === 0) return;
    const avgScore = periodEntries.reduce((sum, e) => {
      const emotions = e.metadata?.emotions || [];
      if (emotions.length === 0) return sum + 2.5;
      return sum + emotions.reduce((s, em) => s + calculateEmotionScore(em), 0) / emotions.length;
    }, 0) / periodEntries.length;
    periodScores[period] = avgScore;
  });

  const bestPeriod = Object.entries(periodScores)
    .sort((a, b) => b[1] - a[1])[0];

  if (bestPeriod && bestPeriod[1] > 3.5) {
    return `You tend to feel more positive after ${bestPeriod[0]} reflections.`;
  }

  return null;
}

exports.getEmotionTrend = (days = 4) => {
  const entries = readDb();
  const trend = analyzeTrend(entries, days);
  const pattern = detectPatterns(entries);
  
  return {
    trend: trend?.trend || 'stable',
    prediction: trend?.prediction || 'Not enough data to predict trends.',
    pattern,
    slope: trend?.slope || '0',
    daysAnalyzed: days
  };
};


