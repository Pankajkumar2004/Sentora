// Daily AI Prompts - Custom reflection questions
const prompts = [
  "What's one thing that made you smile today?",
  "What's something you're grateful for this week?",
  "What challenge did you overcome today?",
  "Who made a positive impact on your day?",
  "What's a small win you had today?",
  "What are you looking forward to?",
  "What did you learn about yourself today?",
  "What's one thing you'd like to improve?",
  "What made you feel proud today?",
  "What's a moment of peace you experienced?",
  "What's something that surprised you today?",
  "What are you grateful for right now?",
  "What's a goal you're working towards?",
  "What made you laugh today?",
  "What's something beautiful you noticed?",
  "What's a relationship you're grateful for?",
  "What's a skill you're developing?",
  "What's something that inspired you?",
  "What's a memory that made you happy?",
  "What's something you're excited about?"
];

function getDailyPrompt() {
  // Use date as seed for consistent daily prompts
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const index = dayOfYear % prompts.length;
  return prompts[index];
}

function getContextualPrompt(entries) {
  // Analyze recent entries to generate contextual prompts
  const recent = entries.slice(0, 5);
  const recentEmotions = new Set();
  recent.forEach(e => {
    (e.metadata?.emotions || []).forEach(em => recentEmotions.add(em));
  });
  
  // If user has been stressed, suggest gratitude
  if (recentEmotions.has('stressed') || recentEmotions.has('anxious')) {
    return "What's something you're grateful for that helped you through a tough time?";
  }
  
  // If user has been happy, suggest reflection on what's working
  if (recentEmotions.has('happy') || recentEmotions.has('calm')) {
    return "What's contributing to your positive mood lately?";
  }
  
  // Default to daily prompt
  return getDailyPrompt();
}

exports.getDailyPrompt = (entries = []) => {
  if (entries.length > 0) {
    return getContextualPrompt(entries);
  }
  return getDailyPrompt();
};

exports.getAllPrompts = () => prompts;


