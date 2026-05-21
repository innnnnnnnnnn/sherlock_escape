class AudioManager {
  constructor() {
    this.ctx = null;
    this.tickingInterval = null;
    this.tickingState = false;
    this.musicInterval = null;
    this.musicState = false;
    this.isMuted = false;
  }
  
  init() {
    try {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          this.ctx = new AudioContextClass();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(err => console.warn("AudioContext resume failed:", err));
      }
    } catch (e) {
      console.error("AudioContext initialization failed or blocked by browser:", e);
      this.ctx = null; // Mark as failed, safe fallback
    }
  }

  startClock() {
    try {
      this.init();
      if (this.tickingInterval) clearInterval(this.tickingInterval);
      let isTick = true;
      this.tickingInterval = setInterval(() => {
        if (this.isMuted || !this.ctx) return;
        this.playTick(isTick);
        isTick = !isTick;
      }, 1000);
    } catch(e) {
      console.warn("Failed to start clock ticking interval:", e);
    }
  }

  stopClock() {
    try {
      if (this.tickingInterval) {
        clearInterval(this.tickingInterval);
        this.tickingInterval = null;
      }
    } catch(e) {}
  }

  playTick(isTick) {
    try {
      if (this.isMuted || !this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isTick ? 180 : 140, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.05);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch(e) {}
  }

  playTypewriter() {
    try {
      this.init();
      if (this.isMuted || !this.ctx) return;

      const osc = this.ctx.createOscillator();
      const noise = this.ctx.createBufferSource();
      const gainOsc = this.ctx.createGain();
      const gainNoise = this.ctx.createGain();

      osc.connect(gainOsc);
      gainOsc.connect(this.ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, this.ctx.currentTime);
      gainOsc.gain.setValueAtTime(0.02, this.ctx.currentTime);
      gainOsc.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.02);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.03);

      const bufferSize = this.ctx.sampleRate * 0.02;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      filter.Q.value = 3;

      noise.connect(filter);
      filter.connect(gainNoise);
      gainNoise.connect(this.ctx.destination);

      gainNoise.gain.setValueAtTime(0.015, this.ctx.currentTime);
      gainNoise.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.02);

      noise.start();
    } catch(e) {}
  }

  playPaper() {
    try {
      this.init();
      if (this.isMuted || !this.ctx) return;

      const bufferSize = this.ctx.sampleRate * 0.15;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2000;
      filter.Q.value = 1.5;

      const gain = this.ctx.createGain();
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.15);

      noise.start();
    } catch(e) {}
  }

  playUnlock() {
    try {
      this.init();
      if (this.isMuted || !this.ctx) return;

      const playClick = (time, freq, vol) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.1);

        osc.start(time);
        osc.stop(time + 0.11);
      };

      const now = this.ctx.currentTime;
      playClick(now, 300, 0.15);
      playClick(now + 0.08, 450, 0.12);
      playClick(now + 0.16, 250, 0.10);
    } catch(e) {}
  }

  playError() {
    try {
      this.init();
      if (this.isMuted || !this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, now);
      osc.frequency.linearRampToValueAtTime(80, now + 0.15);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      osc.start();
      osc.stop(now + 0.21);
    } catch(e) {}
  }

  playSuccess() {
    try {
      this.init();
      if (this.isMuted || !this.ctx) return;

      const notes = [261.63, 329.63, 392.00, 523.25];
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0.08, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.3);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.31);
      });
    } catch(e) {}
  }

  playWinTheme() {
    try {
      this.init();
      if (this.isMuted || !this.ctx) return;

      const now = this.ctx.currentTime;
      const playNote = (freq, time, duration, vol = 0.06) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.start(time);
        osc.stop(time + duration + 0.05);
      };
      
      const theme = [440.00, 523.25, 659.25, 880.00, 493.88, 659.25, 830.61, 987.77];
      theme.forEach((freq, idx) => {
        playNote(freq, now + idx * 0.15, 0.6, 0.05);
      });
    } catch(e) {}
  }

  startMusic() {
    try {
      this.init();
      if (!this.ctx) return;

      this.musicState = true;
      if (this.musicInterval) clearInterval(this.musicInterval);
      
      const progressions = [
        [220.00, 261.63, 329.63, 440.00], // Am
        [146.83, 349.23, 440.00, 587.33], // Dm
        [164.81, 415.30, 493.88, 587.33], // E7
        [220.00, 261.63, 329.63, 440.00]  // Am
      ];
      let progIdx = 0;
      
      const playChord = () => {
        if (this.isMuted || !this.musicState || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const chord = progressions[progIdx];
          progIdx = (progIdx + 1) % progressions.length;
          
          chord.forEach((freq, idx) => {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);
            
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.015, now + 1.5 + idx * 0.1);
            gain.gain.setValueAtTime(0.015, now + 4);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 7.5);
            
            osc.start(now);
            osc.stop(now + 7.8);
          });
        } catch(e) {}
      };
      
      playChord();
      this.musicInterval = setInterval(playChord, 8000);
    } catch(e) {
      console.warn("Failed to start music loop:", e);
    }
  }

  stopMusic() {
    try {
      this.musicState = false;
      if (this.musicInterval) {
        clearInterval(this.musicInterval);
        this.musicInterval = null;
      }
    } catch(e) {}
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }
}

export const audio = new AudioManager();
