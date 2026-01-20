// Waveform visualization with emotion coloring
class EmotionWaveform {
  constructor(canvas, audioElement, emotions = []) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audioElement;
    this.emotions = emotions; // Array of {time, emotion} objects
    this.audioContext = null;
    this.analyser = null;
    this.dataArray = null;
    this.animationFrame = null;
    
    this.setupCanvas();
  }
  
  setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
  }
  
  getEmotionAtTime(currentTime, duration) {
    if (!this.emotions || this.emotions.length === 0) return 'neutral';
    
    const progress = currentTime / duration;
    // Find closest emotion
    let closest = this.emotions[0];
    let minDist = Math.abs(progress - (closest.time || 0));
    
    for (const emo of this.emotions) {
      const dist = Math.abs(progress - (emo.time || 0));
      if (dist < minDist) {
        minDist = dist;
        closest = emo;
      }
    }
    
    return closest.emotion || 'neutral';
  }
  
  getColorForEmotion(emotion) {
    const colors = {
      happy: '#2563eb',      // blue (EchoMind theme)
      sad: '#ef4444',        // red
      anxious: '#f59e0b',    // orange
      stressed: '#dc2626',   // dark red
      angry: '#991b1b',      // very dark red
      calm: '#2563eb',       // blue
      grateful: '#2563eb',   // blue
      hopeful: '#2563eb',    // blue
      focused: '#2563eb',    // blue
      neutral: '#2563eb'     // blue (default)
    };
    return colors[emotion] || colors.neutral;
  }
  
  async visualize() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = this.audioContext.createMediaElementSource(this.audio);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    }
    
    const draw = () => {
      if (this.audio.paused && this.audio.ended) {
        this.animationFrame = null;
        return;
      }
      
      this.analyser.getByteFrequencyData(this.dataArray);
      
      const width = this.canvas.width / (window.devicePixelRatio || 1);
      const height = this.canvas.height / (window.devicePixelRatio || 1);
      const barWidth = width / this.dataArray.length;
      
      this.ctx.clearRect(0, 0, width, height);
      
      const currentTime = this.audio.currentTime;
      const duration = this.audio.duration || 1;
      const emotion = this.getEmotionAtTime(currentTime, duration);
      const color = this.getColorForEmotion(emotion);
      
      for (let i = 0; i < this.dataArray.length; i++) {
        const barHeight = (this.dataArray[i] / 255) * height;
        const x = i * barWidth;
        
        // Create gradient based on emotion
        const gradient = this.ctx.createLinearGradient(0, height, 0, height - barHeight);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, this.lightenColor(color, 0.3));
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
      }
      
      // Draw progress indicator
      const progress = (currentTime / duration) * width;
      this.ctx.strokeStyle = '#2563eb';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(progress, 0);
      this.ctx.lineTo(progress, height);
      this.ctx.stroke();
      
      this.animationFrame = requestAnimationFrame(draw);
    };
    
    draw();
  }
  
  lightenColor(color, amount) {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + amount * 255);
    const g = Math.min(255, ((num >> 8) & 0x00FF) + amount * 255);
    const b = Math.min(255, (num & 0x0000FF) + amount * 255);
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  stop() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }
}

// Export for use in app.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EmotionWaveform;
}

