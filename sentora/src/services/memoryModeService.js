// Memory Mode - Monthly summary like Spotify Wrapped
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'entries.json');

function readDb() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try { return JSON.parse(raw || '[]'); } catch { return []; }
}

function getMonthlySummary(monthOffset = 0) {
  const entries = readDb();
  const now = new Date();
  const targetMonth = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);
  const nextMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 1);
  
  const monthEntries = entries.filter(e => {
    const entryDate = new Date(e.createdAt);
    return entryDate >= targetMonth && entryDate < nextMonth;
  });
  
  if (monthEntries.length === 0) {
    return null;
  }
  
  // Count emotions
  const emotionCounts = {};
  monthEntries.forEach(entry => {
    const emotions = entry.metadata?.emotions || [];
    emotions.forEach(emotion => {
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });
  });
  
  // Count topics
  const topicCounts = {};
  monthEntries.forEach(entry => {
    const topics = entry.metadata?.topics || [];
    topics.forEach(topic => {
      topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    });
  });
  
  // Find most frequent
  const topEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([emotion, count]) => ({ emotion, count }));
  
  const topTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic, count]) => ({ topic, count }));
  
  // Calculate total words
  const totalWords = monthEntries.reduce((sum, e) => {
    const transcript = e.metadata?.transcript || '';
    return sum + transcript.split(/\s+/).length;
  }, 0);
  
  // Find most talked about topic
  const mostTalkedAbout = topTopics[0];
  
  return {
    month: targetMonth.toLocaleString('default', { month: 'long', year: 'numeric' }),
    totalEntries: monthEntries.length,
    totalWords,
    topEmotions,
    topTopics,
    mostFrequentEmotion: topEmotions[0]?.emotion || 'N/A',
    mostTalkedAboutTopic: mostTalkedAbout?.topic || 'N/A',
    mostTalkedAboutCount: mostTalkedAbout?.count || 0,
    insights: generateInsights(monthEntries, topEmotions, topTopics)
  };
}

function generateInsights(entries, topEmotions, topTopics) {
  const insights = [];
  
  if (topEmotions.length > 0) {
    insights.push(`Most frequent emotion: ${topEmotions[0].emotion} (${topEmotions[0].count} times)`);
  }
  
  if (topTopics.length > 0) {
    insights.push(`You talked about ${topTopics[0].topic} ${topTopics[0].count} times`);
  }
  
  // Find day with most entries
  const entriesByDay = {};
  entries.forEach(entry => {
    const day = new Date(entry.createdAt).toDateString();
    entriesByDay[day] = (entriesByDay[day] || 0) + 1;
  });
  
  const busiestDay = Object.entries(entriesByDay)
    .sort((a, b) => b[1] - a[1])[0];
  
  if (busiestDay && busiestDay[1] > 1) {
    insights.push(`Most active day: ${busiestDay[0]} (${busiestDay[1]} entries)`);
  }
  
  return insights;
}

exports.getMemoryMode = (monthOffset = 0) => {
  return getMonthlySummary(monthOffset);
};


