// Voice Tone + Sentiment Analysis from audio
// Note: This is a simplified version. For production, use pyAudioAnalysis or speechbrain on server
// For now, we'll analyze on client-side using Web Audio API and provide server-side sentiment

const Sentiment = require('sentiment');
const sentiment = new Sentiment();

function analyzeSentiment(text) {
  if (!text || text.trim().length === 0) {
    return { score: 0, comparative: 0, tokens: [], words: [], positive: [], negative: [] };
  }
  return sentiment.analyze(text);
}

function detectToneFromText(text) {
  const analysis = analyzeSentiment(text);
  const { score, comparative } = analysis;
  
  let tone = 'neutral';
  let energy = 'medium';
  
  
  if (comparative > 0.3) tone = 'positive';
  else if (comparative < -0.3) tone = 'negative';
  
  
  const exclamations = (text.match(/!/g) || []).length;
  const questions = (text.match(/\?/g) || []).length;
  const caps = (text.match(/[A-Z]{3,}/g) || []).length;
  
  if (exclamations > 2 || caps > 1) energy = 'high';
  else if (exclamations === 0 && questions === 0) energy = 'low';
  
  
  const tiredWords = ['tired', 'exhausted', 'sleepy', 'drained', 'worn out'];
  const isTired = tiredWords.some(word => text.toLowerCase().includes(word));
  
  
  const sarcasmIndicators = ['sure', 'yeah right', 'obviously', 'totally'];
  const isSarcastic = sarcasmIndicators.some(phrase => 
    text.toLowerCase().includes(phrase)
  ) && comparative < 0;
  
  return {
    tone,
    energy,
    sentiment: {
      score,
      comparative,
      positive: analysis.positive || [],
      negative: analysis.negative || []
    },
    detected: {
      tired: isTired,
      sarcastic: isSarcastic,
      excited: exclamations > 3 && comparative > 0.2
    }
  };
}

exports.analyzeVoiceFromText = (text) => {
  return detectToneFromText(text);
};

exports.analyzeSentiment = analyzeSentiment;


