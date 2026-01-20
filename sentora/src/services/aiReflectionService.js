// AI Reflection Bot - Weekly reflection messages
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function analyzeWeeklyEmotions(entries) {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const recentEntries = entries.filter(e => {
    const entryDate = new Date(e.createdAt);
    return entryDate >= oneWeekAgo;
  });

  const emotionCounts = {};
  const emotionMentions = {};
  
  recentEntries.forEach(entry => {
    const emotions = entry.metadata?.emotions || [];
    emotions.forEach(emotion => {
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
      if (!emotionMentions[emotion]) emotionMentions[emotion] = [];
      emotionMentions[emotion].push(entry.metadata?.transcript || '');
    });
  });

  return { emotionCounts, emotionMentions, recentEntries };
}

function generateReflectionMessage(emotionCounts, emotionMentions) {
  const sorted = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]);
  const topEmotion = sorted[0];
  
  if (!topEmotion || topEmotion[1] < 2) {
    return null; 
  }

  const [emotion, count] = topEmotion;
  
  const messages = {
    anxious: `You mentioned being anxious ${count} times this week. Want to talk about what triggered it?`,
    stressed: `You mentioned stress ${count} times this week. What's been weighing on you?`,
    sad: `You mentioned feeling sad ${count} times this week. I'm here to listen.`,
    happy: `You mentioned being happy ${count} times this week! What's been bringing you joy?`,
    angry: `You mentioned feeling angry ${count} times this week. What's been frustrating you?`
  };

  return messages[emotion] || `You mentioned "${emotion}" ${count} times this week. How are you feeling about that?`;
}

exports.getWeeklyReflection = () => {
  const entries = readDb();
  const { emotionCounts, emotionMentions } = analyzeWeeklyEmotions(entries);
  const message = generateReflectionMessage(emotionCounts, emotionMentions);
  
  return {
    message,
    emotionCounts,
    weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  };
};

exports.scheduleWeeklyReflections = () => {
  // This would be called by a cron job
  const reflection = exports.getWeeklyReflection();
  return reflection;
};


