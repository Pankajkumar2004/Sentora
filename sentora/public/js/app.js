// EchoMind - Voice Journal App

// ========== GLOBAL STATE ==========
const recordBtn = document.getElementById('recordBtn');
const stopBtn = document.getElementById('stopBtn');
const saveBtn = document.getElementById('saveBtn');
const autoTranscribe = document.getElementById('autoTranscribe');
const transcriptEl = document.getElementById('transcript');
const summaryEl = document.getElementById('summary');
const emotionsEl = document.getElementById('emotions');
const topicsEl = document.getElementById('topics');
const searchInput = document.getElementById('searchInput');
const player = document.getElementById('player');
const entriesDiv = document.getElementById('entries');
const allEntriesDiv = document.getElementById('allEntries');
const waveformCanvas = document.getElementById('waveformCanvas');
const selfDestructMode = document.getElementById('selfDestructMode');
const selfDestructDays = document.getElementById('selfDestructDays');
const timerEl = document.getElementById('timer');
const emotionTextEl = document.getElementById('currentEmotion');
const voiceAnalysisPanel = document.getElementById('voiceAnalysis');

let mediaRecorder;
let recordedChunks = [];
let lastBlob;
let activeStream;
let lastMimeType = 'audio/webm';
let currentWaveform = null;
let voiceCommandRecognition = null;
let recordingTimer = null;
let recordingStartTime = null;
let emotionTimelineChart = null;

const STORAGE_KEY = 'vd_user_key_v1';

// ========== NAVIGATION ==========
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const pages = document.querySelectorAll('.page');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      
      // Update active nav
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      
      // Show correct page
      pages.forEach(p => p.classList.remove('active'));
      const targetPage = document.getElementById(`${page}Page`);
      if (targetPage) {
        targetPage.classList.add('active');
        
        // Load data for specific pages
        if (page === 'record') {
          loadEntries();
          loadSidebarData();
        } else if (page === 'entries') {
          loadAllEntries();
        } else if (page === 'insights') {
          loadInsightsPage();
        }
      }
    });
  });
}

// ========== TIMER ==========
function startTimer() {
  recordingStartTime = Date.now();
  recordingTimer = setInterval(() => {
    const elapsed = Date.now() - recordingStartTime;
    const hours = Math.floor(elapsed / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    timerEl.textContent = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }, 100);
}

function stopTimer() {
  if (recordingTimer) {
    clearInterval(recordingTimer);
    recordingTimer = null;
  }
  recordingStartTime = null;
}

// ========== ENCRYPTION ==========
async function getOrCreateKey() {
  let raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const randomKey = crypto.getRandomValues(new Uint8Array(32));
    raw = Array.from(randomKey).map(b => b.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(STORAGE_KEY, raw);
  }
  return hexToBytes(raw);
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i*2, 2), 16);
  return bytes;
}

async function encryptBlob(blob, keyBytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['encrypt']);
  const buf = await blob.arrayBuffer();
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, buf);
  const ctBytes = new Uint8Array(ct);
  const combined = new Uint8Array(iv.byteLength + ctBytes.byteLength);
  combined.set(iv, 0);
  combined.set(ctBytes, iv.byteLength);
  return bytesToBase64(combined);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 0xff;
  return bytes;
}

async function decryptToBlob(encryptedBase64, keyBytes, mimeType) {
  const data = base64ToBytes(encryptedBase64);
  const iv = data.subarray(0, 12);
  const ctWithTag = data.subarray(12);
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt']);
  const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ctWithTag);
  const bytes = new Uint8Array(buf);
  const detected = detectAudioMime(bytes) || mimeType || 'audio/webm';
  return new Blob([buf], { type: detected });
}

function bytesToBase64(bytes) {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  return btoa(binary);
}

function detectAudioMime(bytes) {
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return 'audio/webm';
  }
  if (bytes.length >= 4 && bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
    return 'audio/ogg';
  }
  return '';
}

// ========== RECORDING ==========
function getSupportedMimeType() {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus'
  ];
  for (const type of candidates) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

recordBtn.onclick = async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Recording not supported in this browser.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: { ideal: 2 },
        sampleRate: { ideal: 48000 },
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });
    activeStream = stream;
    recordedChunks = [];
    const mimeType = getSupportedMimeType();
    const mrOptions = mimeType
      ? { mimeType, audioBitsPerSecond: 192000 }
      : { audioBitsPerSecond: 192000 };
    mediaRecorder = new MediaRecorder(stream, mrOptions);
    lastMimeType = mimeType || 'audio/webm';
    
    mediaRecorder.onstart = () => {
      startTimer();
      if (typeof EmotionWaveform !== 'undefined' && waveformCanvas) {
        if (currentWaveform) currentWaveform.stop();
        currentWaveform = new EmotionWaveform(waveformCanvas, player, []);
        currentWaveform.visualize();
      }
    };
    
    mediaRecorder.ondataavailable = e => { 
      if (e.data && e.data.size > 0) recordedChunks.push(e.data); 
    };
    
    mediaRecorder.onstop = () => {
      stopTimer();
      const type = mimeType || 'audio/webm';
      lastBlob = new Blob(recordedChunks, { type });
      player.src = URL.createObjectURL(lastBlob);
      saveBtn.disabled = false;
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop());
        activeStream = null;
      }
      if (currentWaveform) {
        currentWaveform.stop();
        currentWaveform = null;
      }
    };
    
    mediaRecorder.start(1000);
    recordBtn.disabled = true;
    stopBtn.disabled = false;
    beginSpeechToText();
  } catch (err) {
    console.error(err);
    if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
      alert('Microphone permission denied.');
    } else {
      alert('Failed to start recording.');
    }
  }
};

stopBtn.onclick = () => {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  recordBtn.disabled = false;
  stopBtn.disabled = true;
  endSpeechToText();
  stopTimer();
};

// ========== SAVE ENTRY ==========
saveBtn.onclick = async () => {
  if (!lastBlob) return;
  saveBtn.disabled = true;
  const key = await getOrCreateKey();
  const encryptedBlobBase64 = await encryptBlob(lastBlob, key);
  
  let voiceAnalysis = null;
  if (transcriptEl.value.trim()) {
    try {
      const resp = await fetch('/api/ai/analyze/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: transcriptEl.value })
      });
      if (resp.ok) {
        voiceAnalysis = await resp.json();
      }
    } catch (e) {
      console.error('Voice analysis failed:', e);
    }
  }
  
  let detectedLanguage = 'en';
  if (transcriptEl.value.trim() && autoTranscribe.checked) {
    try {
      const form = new FormData();
      form.append('audio', lastBlob, 'note.webm');
      const transResp = await fetch('/api/transcribe', { method: 'POST', body: form });
      if (transResp.ok) {
        const transData = await transResp.json();
        if (transData.language) detectedLanguage = transData.language;
        if (transData.text && !transcriptEl.value) {
          transcriptEl.value = transData.text;
          runLightNlp();
        }
      }
    } catch (e) {
      console.error('Transcription failed:', e);
    }
  }
  
  const metadata = buildMetadata();
  metadata.mimeType = lastMimeType;
  metadata.language = detectedLanguage;
  metadata.voiceAnalysis = voiceAnalysis;
  
  if (selfDestructMode && selfDestructMode.checked && selfDestructDays && selfDestructDays.value) {
    metadata.selfDestructEnabled = true;
    metadata.selfDestructDays = parseInt(selfDestructDays.value);
  }
  
  await fetch('/api/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ encryptedBlobBase64, metadata })
  });
  
  await loadEntries();
  await loadSidebarData();
  saveBtn.disabled = false;
  lastBlob = null;
  transcriptEl.value = '';
  summaryEl.value = '';
  emotionsEl.value = '';
  topicsEl.value = '';
  player.src = '';
  timerEl.textContent = '00:00:00';
  if (emotionTextEl) emotionTextEl.textContent = '-';
  if (voiceAnalysisPanel) {
    voiceAnalysisPanel.innerHTML = '<p class="voice-analysis-placeholder">Tone insights will appear here.</p>';
  }
};

// ========== TRANSCRIPTION & NLP ==========
let recognition;
function beginSpeechToText() {
  if (!autoTranscribe || !autoTranscribe.checked) return;
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.continuous = true;
  let interim = '';
  recognition.onresult = (e) => {
    let finalText = transcriptEl.value;
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) finalText += res[0].transcript;
      else interim = res[0].transcript;
    }
    transcriptEl.value = finalText + (interim ? ' ' + interim : '');
    runLightNlp();
  };
  recognition.onerror = () => {};
  recognition.onend = () => {
    if (autoTranscribe && autoTranscribe.checked && mediaRecorder && mediaRecorder.state === 'recording') {
      try { recognition.start(); } catch {}
    }
  };
  try { recognition.start(); } catch (e) { console.warn('Speech start failed', e); }
}

function endSpeechToText() {
  if (recognition) recognition.stop();
}

function runLightNlp() {
  const text = transcriptEl.value || '';
  if (summaryEl) summaryEl.value = summarize(text);
  const emotions = extractEmotions(text);
  const topics = extractTopics(text);
  if (emotionsEl) emotionsEl.value = emotions.join(', ');
  if (topicsEl) topicsEl.value = topics.join(', ');
  
  // Update emotion tag
  if (emotionTextEl && emotions.length > 0) {
    emotionTextEl.textContent = emotions[0].charAt(0).toUpperCase() + emotions[0].slice(1);
  } else if (emotionTextEl && !text.trim()) {
    emotionTextEl.textContent = '-';
  }
  
  if (voiceAnalysisPanel) {
    if (!text.trim()) {
      voiceAnalysisPanel.innerHTML = '<p class="voice-analysis-placeholder">Tone insights will appear here.</p>';
    } else {
      voiceAnalysisPanel.innerHTML = '<p class="voice-analysis-placeholder">Analyzing tone...</p>';
    }
  }

  if (text.trim()) {
    fetch('/api/ai/analyze/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    })
    .then(r => r.json())
    .then(analysis => {
      if (emotionTextEl && analysis.tone) {
        emotionTextEl.textContent = analysis.tone.charAt(0).toUpperCase() + analysis.tone.slice(1);
      }
      if (voiceAnalysisPanel) {
        voiceAnalysisPanel.innerHTML = `
          <div>
            <p><strong>Tone:</strong> ${analysis.tone || 'neutral'}</p>
            <p><strong>Energy:</strong> ${analysis.energy || 'medium'}</p>
            <p><strong>Sentiment:</strong> ${analysis.sentiment?.score ?? 0} (comparative ${analysis.sentiment?.comparative ?? 0})</p>
            <p><strong>Signals:</strong> ${
              [
                analysis.detected?.tired ? 'tired' : null,
                analysis.detected?.sarcastic ? 'sarcastic' : null,
                analysis.detected?.excited ? 'excited' : null
              ].filter(Boolean).join(', ') || 'none'
            }</p>
          </div>
        `;
      }
    })
    .catch(e => console.error('Voice analysis error:', e));
  } else if (voiceAnalysisPanel) {
    voiceAnalysisPanel.innerHTML = '<p class="voice-analysis-placeholder">Tone insights will appear here.</p>';
  }
}

function summarize(text) {
  if (!text) return '';
  const sentences = text.split(/[.!?]\s+/).filter(Boolean);
  return sentences.slice(0, 2).join('. ') + (sentences.length > 2 ? '...' : '');
}

function extractEmotions(text) {
  const map = {
    happy: ['happy', 'joy', 'glad', 'excited', 'grateful', 'pleased'],
    sad: ['sad', 'down', 'unhappy', 'depressed', 'melancholy'],
    stressed: ['stress', 'stressed', 'overwhelmed', 'anxious', 'anxiety', 'worried'],
    angry: ['angry', 'mad', 'frustrated', 'irritated', 'annoyed'],
    calm: ['calm', 'peaceful', 'relaxed', 'serene'],
    focused: ['focused', 'concentrated', 'determined'],
    hopeful: ['hopeful', 'optimistic', 'positive']
  };
  const found = new Set();
  const lower = text.toLowerCase();
  for (const [emotion, words] of Object.entries(map)) {
    if (words.some(w => lower.includes(w))) found.add(emotion);
  }
  return Array.from(found);
}

function extractTopics(text) {
  const map = {
    work: ['work', 'office', 'meeting', 'deadline', 'project', 'boss', 'colleague'],
    family: ['family', 'kids', 'parents', 'wife', 'husband', 'partner', 'mom', 'dad'],
    health: ['health', 'exercise', 'gym', 'doctor', 'diet', 'fitness'],
    study: ['study', 'exam', 'school', 'course', 'learn', 'homework'],
    friends: ['friend', 'friends', 'party', 'hangout', 'social']
  };
  const found = new Set();
  const lower = text.toLowerCase();
  for (const [topic, words] of Object.entries(map)) {
    if (words.some(w => lower.includes(w))) found.add(topic);
  }
  return Array.from(found);
}

function buildMetadata() {
  const summary = summaryEl ? summaryEl.value.trim() : '';
  const emotions = emotionsEl ? emotionsEl.value.split(',').map(s => s.trim()).filter(Boolean) : [];
  const topics = topicsEl ? topicsEl.value.split(',').map(s => s.trim()).filter(Boolean) : [];
  const transcript = transcriptEl ? transcriptEl.value.trim() : '';
  return { summary, emotions, topics, transcript, mimeType: lastMimeType };
}

// ========== LOAD ENTRIES ==========
async function loadEntries() {
  if (!entriesDiv) return;
  const res = await fetch('/api/entries', { cache: 'no-store' });
  const data = await res.json();
  const recent = data.entries.slice(0, 5); // Show only recent 5 on record page
  entriesDiv.innerHTML = '';
  
  for (const e of recent) {
    const el = createEntryElement(e);
    entriesDiv.appendChild(el);
  }
}

async function loadAllEntries() {
  if (!allEntriesDiv) return;
  const res = await fetch('/api/entries', { cache: 'no-store' });
  const data = await res.json();
  const filtered = filterEntries(data.entries);
  allEntriesDiv.innerHTML = '';
  
  for (const e of filtered) {
    const el = createEntryElement(e);
    allEntriesDiv.appendChild(el);
  }
}

function createEntryElement(e) {
  const el = document.createElement('div');
  el.className = 'entry-item';
  
  const emotions = e.metadata?.emotions || [];
  const emotion = emotions.length > 0 ? emotions[0] : 'none';
  const summary = e.metadata?.summary || e.metadata?.transcript || '';
  const desc = summary.length > 50 ? summary.substring(0, 50) + '...' : summary;
  
  // Calculate duration (approximate)
  const sizeKB = Math.ceil((e.encryptedBlobBase64.length * 3) / 4 / 1024);
  const estimatedMinutes = Math.floor(sizeKB / 100); // Rough estimate
  const estimatedSeconds = Math.floor((sizeKB % 100) / 1.67);
  
  el.innerHTML = `
    <div class="entry-info">
      <div class="entry-title">${getEntryTitle(e)}</div>
      <div class="entry-duration">${estimatedMinutes}m ${estimatedSeconds}s</div>
      <div class="entry-description">${escapeHtml(desc)}</div>
    </div>
    <div class="entry-actions">
      <button class="action-icon play" data-id="${e.id}" title="Play">▶</button>
      <button class="action-icon edit" data-id="${e.id}" title="Edit">✎</button>
      <button class="action-icon delete" data-id="${e.id}" title="Delete">🗑</button>
    </div>
  `;
  
  // Play button
  el.querySelector('.play').onclick = async () => {
    try {
      const r = await fetch(`/api/entries/${e.id}`, { cache: 'no-store' });
      const { entry } = await r.json();
      const key = await getOrCreateKey();
      const mime = entry.metadata?.mimeType || 'audio/webm;codecs=opus';
      const blob = await decryptToBlob(entry.encryptedBlobBase64, key, mime);
      
      player.src = URL.createObjectURL(blob);
      player.play();
    } catch (err) {
      console.error('Playback error:', err);
      alert(`Failed to play entry: ${err?.message || err}`);
    }
  };
  
  // Delete button
  el.querySelector('.delete').onclick = async () => {
    if (confirm('Delete this entry?')) {
      await fetch(`/api/entries/${e.id}`, { method: 'DELETE' });
      await loadEntries();
      await loadAllEntries();
      await loadSidebarData();
    }
  };
  
  return el;
}

function getEntryTitle(entry) {
  const date = new Date(entry.createdAt);
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Morning reflection';
  if (hour >= 12 && hour < 17) return 'Afternoon thoughts';
  if (hour >= 17 && hour < 21) return 'Evening thoughts';
  return 'Night reflection';
}

function filterEntries(entries) {
  if (!searchInput) return entries;
  const q = (searchInput.value || '').toLowerCase().trim();
  if (!q) return entries;
  return entries.filter(e => {
    const t = e.metadata?.transcript || '';
    const s = e.metadata?.summary || '';
    const emo = (e.metadata?.emotions || []).join(' ');
    const topics = (e.metadata?.topics || []).join(' ');
    return [t,s,emo,topics].some(v => (v || '').toLowerCase().includes(q));
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}

// ========== SIDEBAR ==========
async function loadSidebarData() {
  loadEmotionTimeline();
  loadQuickStats();
}
async function loadEmotionTimeline() {
  try {
    const res = await fetch('/api/ai/dashboard/emotions?period=week');
    const data = await res.json();
    
    const ctx = document.getElementById('emotionTimelineChart');
    if (!ctx) return;
    
    if (emotionTimelineChart) emotionTimelineChart.destroy();
    
    // Get last 7 days
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const emotionScores = days.map(() => 50); // Default 50%
    
    // Calculate average emotion score per day
    Object.entries(data.emotionByDay || {}).forEach(([day, emotions]) => {
      const dayIndex = new Date(day).getDay();
      const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1; // Convert to Mon-Sun
      if (adjustedIndex >= 0 && adjustedIndex < 7) {
        const emotionValues = { happy: 80, calm: 70, grateful: 75, hopeful: 65, sad: 30, stressed: 25, anxious: 20, angry: 15 };
        const scores = Object.entries(emotions).map(([em, count]) => emotionValues[em] || 50);
        emotionScores[adjustedIndex] = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 50;
      }
    });
    
    emotionTimelineChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Emotion Level',
          data: emotionScores,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              callback: function(value) {
                return value + '%';
              }
            }
          }
        },
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  } catch (err) {
    console.error('Timeline error:', err);
  }
}

async function loadQuickStats() {
  try {
    const res = await fetch('/api/entries');
    const data = await res.json();
    const entries = data.entries || [];
    
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekEntries = entries.filter(e => new Date(e.createdAt) >= weekAgo);
    
    const emotionCounts = {};
    entries.forEach(e => {
      (e.metadata?.emotions || []).forEach(em => {
        emotionCounts[em] = (emotionCounts[em] || 0) + 1;
      });
    });
    
    const topEmotion = Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])[0];
    
    const totalEl = document.getElementById('totalEntries');
    const weekEl = document.getElementById('weekEntries');
    const topEmotionEl = document.getElementById('topEmotion');
    
    if (totalEl) totalEl.textContent = entries.length;
    if (weekEl) weekEl.textContent = weekEntries.length;
    if (topEmotionEl) topEmotionEl.textContent = topEmotion ? topEmotion[0] : '-';
  } catch (err) {
    console.error('Stats error:', err);
  }
}

// ========== INSIGHTS PAGE ==========
async function loadInsightsPage() {
  await loadDashboard('week');
  await loadMemoryMode(0);
  await loadAIInsights();
  await loadPersonTopicGraph();
}

let emotionPieChart = null;

async function loadDashboard(period = 'week') {
  try {
    const res = await fetch(`/api/ai/dashboard/emotions?period=${period}`);
    const data = await res.json();
    
    document.querySelectorAll('.period-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.period === period);
    });
    
    const pieCtx = document.getElementById('emotionPieChart');
    if (pieCtx && data.chartData) {
      if (emotionPieChart) emotionPieChart.destroy();
      
      const colors = {
        happy: '#4ade80', sad: '#ef4444', anxious: '#f59e0b', stressed: '#dc2626',
        angry: '#991b1b', calm: '#60a5fa', grateful: '#34d399', hopeful: '#a78bfa',
        focused: '#818cf8', neutral: '#6b7280'
      };
      
      emotionPieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
          labels: data.chartData.labels,
          datasets: [{
            data: data.chartData.data,
            backgroundColor: data.chartData.labels.map(l => colors[l] || colors.neutral)
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    }
  } catch (err) {
    console.error('Dashboard error:', err);
  }
}

document.querySelectorAll('.period-btn').forEach(btn => {
  btn.onclick = () => loadDashboard(btn.dataset.period);
});

async function loadMemoryMode(offset = 0) {
  try {
    const res = await fetch(`/api/ai/memory/monthly?offset=${offset}`);
    const data = await res.json();
    
    if (!data) return;
    
    document.querySelectorAll('.month-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.offset) === offset);
    });
    
    const summaryDiv = document.getElementById('memorySummary');
    if (summaryDiv) {
      summaryDiv.innerHTML = `
        <p><strong>${data.month}</strong></p>
        <p>Total Entries: ${data.totalEntries}</p>
        <p>Total Words: ${data.totalWords}</p>
        <p>Most Frequent Emotion: ${data.mostFrequentEmotion}</p>
        <p>Most Talked About: ${data.mostTalkedAboutTopic} (${data.mostTalkedAboutCount} times)</p>
      `;
    }
  } catch (err) {
    console.error('Memory mode error:', err);
  }
}

document.querySelectorAll('.month-btn').forEach(btn => {
  btn.onclick = () => loadMemoryMode(parseInt(btn.dataset.offset));
});

async function loadPersonTopicGraph() {
  try {
    const res = await fetch('/api/ai/graph/person-topic');
    const data = await res.json();
    const graphDiv = document.getElementById('personTopicGraph');
    if (graphDiv) {
      graphDiv.innerHTML = `
        <p><strong>Nodes:</strong> ${data.graph.nodes.length}</p>
        <p><strong>Connections:</strong> ${data.graph.edges.length}</p>
        <div style="margin-top: 12px;">
          ${data.insights.slice(0, 5).map(i => `<p>${i.connection}: ${i.strength}</p>`).join('')}
        </div>
      `;
    }
  } catch (err) {
    console.error('Graph error:', err);
  }
}

async function loadAIInsights() {
  try {
    const reflectionRes = await fetch('/api/ai/reflection/weekly');
    const reflectionData = await reflectionRes.json();
    const reflectionDiv = document.getElementById('weeklyReflection');
    if (reflectionDiv) {
      reflectionDiv.innerHTML = reflectionData.message 
        ? `<p>${reflectionData.message}</p>`
        : '<p>Not enough data for weekly reflection yet.</p>';
    }
    
    const trendRes = await fetch('/api/ai/trend/emotion?days=4');
    const trendData = await trendRes.json();
    const trendDiv = document.getElementById('emotionTrend');
    if (trendDiv) {
      trendDiv.innerHTML = `
        <p><strong>Trend:</strong> ${trendData.trend}</p>
        <p>${trendData.prediction}</p>
      `;
    }
  } catch (err) {
    console.error('AI insights error:', err);
  }
}

// ========== VOICE COMMANDS ==========
function initVoiceCommands() {
  const voiceCommandBtn = document.getElementById('voiceCommandBtn');
  if (!voiceCommandBtn) return;
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return;
  
  voiceCommandRecognition = new SpeechRecognition();
  voiceCommandRecognition.lang = 'en-US';
  voiceCommandRecognition.continuous = false;
  
  voiceCommandBtn.onclick = () => {
    if (voiceCommandRecognition.state === 'listening') {
      voiceCommandRecognition.stop();
      return;
    }
    
    voiceCommandRecognition.start();
    voiceCommandRecognition.onresult = (e) => {
      const command = e.results[0][0].transcript.toLowerCase();
      if (command.includes('start') && command.includes('entry')) {
        recordBtn.click();
      } else if (command.includes('stop')) {
        stopBtn.click();
      } else if (command.includes('save')) {
        saveBtn.click();
      }
    };
  };
}

// ========== SELF-DESTRUCT ==========
if (selfDestructMode) {
  selfDestructMode.addEventListener('change', (e) => {
    if (selfDestructDays) {
      selfDestructDays.style.display = e.target.checked ? 'inline-block' : 'none';
    }
  });
}

// ========== DAILY PROMPT ==========
async function loadDailyPrompt() {
  try {
    const res = await fetch('/api/ai/prompt/daily');
    const data = await res.json();
    const promptDiv = document.getElementById('dailyPrompt');
    if (promptDiv) {
      promptDiv.textContent = data.prompt;
    }
  } catch (err) {
    console.error('Daily prompt error:', err);
  }
}

// ========== SEARCH ==========
if (searchInput) {
  searchInput.addEventListener('input', loadAllEntries);
}

// ========== INITIALIZATION ==========
window.addEventListener('load', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/public/js/sw.js').catch(()=>{});
  }
  
  initNavigation();
  initVoiceCommands();
  loadEntries();
  loadSidebarData();
  loadDailyPrompt();
});
