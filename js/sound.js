/**
 * Web Audio Engine — Nitin Mishra Portfolio
 * Real-time Procedural Lo-Fi Synth & Ambient Generator + Retro UI Sound FX + AnalyserNode Visualizer
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isUnlocked = false;
    this.isPlaying = false;
    this.isMuted = false;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.analyser = null;
    this.currentTrackIndex = 0;
    this.volume = 0.65;
    this.lofiTimer = null;
    this.step = 0;

    // Track state
    this.tracks = (window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.musicTracks) || [
      { title: "01. Midnight Coffee & Solder", bpm: 78, baseFreq: 220 },
      { title: "02. Snowy Window Oscilloscope", bpm: 64, baseFreq: 196 },
      { title: "03. Silicon Valley Dusk", bpm: 82, baseFreq: 261.63 },
      { title: "04. 8-Bit Stargazing in Tokyo", bpm: 72, baseFreq: 174.61 }
    ];

    // Vinyl crackle buffer
    this.noiseNode = null;
  }

  initContext() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    this.ctx = new AudioContext();

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Visualizer Analyser Node
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.analyser.smoothingTimeConstant = 0.8;
    this.analyser.connect(this.masterGain);

    // Music Sub-gain
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    this.musicGain.connect(this.analyser);

    // SFX Sub-gain
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    this.sfxGain.connect(this.masterGain);

    this.isUnlocked = true;
  }

  unlock() {
    this.initContext();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // --- Sound FX ---
  playKeyClick(isSpecial = false) {
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = isSpecial ? "triangle" : "sine";
      const freq = isSpecial ? 580 + Math.random() * 80 : 800 + Math.random() * 200;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {}
  }

  playBeep(freq = 880, duration = 0.08) {
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  playChime(isSuccess = true) {
    if (this.isMuted || !this.ctx) return;
    try {
      const notes = isSuccess ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 349.23];
      notes.forEach((f, i) => {
        setTimeout(() => {
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
          osc.connect(gain);
          gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.3);
        }, i * 75);
      });
    } catch (e) {}
  }

  // --- Lo-Fi & User Audio Music Player ---
  togglePlay() {
    this.unlock();
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  play() {
    this.unlock();
    this.isPlaying = true;
    const track = this.getCurrentTrack();

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = "anonymous";
      this.audioEl.preload = "auto";
      this.audioEl.addEventListener("ended", () => this.nextTrack());
      this.audioEl.addEventListener("error", () => this.scheduleLofiLoop());
      if (this.ctx && this.musicGain && !this.sourceNode) {
        try {
          this.sourceNode = this.ctx.createMediaElementSource(this.audioEl);
          this.sourceNode.connect(this.musicGain);
        } catch (e) {}
      }
    }

    if (track && track.url) {
      if (this.audioEl.src !== window.location.origin + encodeURI(track.url) && !this.audioEl.src.endsWith(encodeURI(track.url))) {
        this.audioEl.src = encodeURI(track.url);
      }
      this.audioEl.volume = this.volume;
      this.audioEl.muted = this.isMuted;
      this.audioEl.play().catch(() => this.scheduleLofiLoop());
    } else {
      this.scheduleLofiLoop();
    }
  }

  pause() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.lofiTimer) {
      clearInterval(this.lofiTimer);
      this.lofiTimer = null;
    }
  }

  nextTrack() {
    this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
    this.step = 0;
    this.playKeyClick(true);
    if (this.isPlaying) {
      this.playCurrentTrackFile();
    }
    return this.getCurrentTrack();
  }

  prevTrack() {
    this.currentTrackIndex = (this.currentTrackIndex - 1 + this.tracks.length) % this.tracks.length;
    this.step = 0;
    this.playKeyClick(true);
    if (this.isPlaying) {
      this.playCurrentTrackFile();
    }
    return this.getCurrentTrack();
  }

  selectTrack(index) {
    if (index >= 0 && index < this.tracks.length) {
      this.currentTrackIndex = index;
      this.step = 0;
      this.playKeyClick(true);
      if (this.isPlaying) {
        this.playCurrentTrackFile();
      }
    }
    return this.getCurrentTrack();
  }

  playCurrentTrackFile() {
    this.unlock();
    const track = this.getCurrentTrack();
    if (this.audioEl && track && track.url) {
      this.audioEl.src = encodeURI(track.url);
      this.audioEl.volume = this.volume;
      this.audioEl.muted = this.isMuted;
      this.audioEl.play().catch(() => this.scheduleLofiLoop());
    } else {
      this.scheduleLofiLoop();
    }
  }

  getCurrentTrack() {
    return this.tracks[this.currentTrackIndex];
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  scheduleLofiLoop() {
    if (this.lofiTimer) clearInterval(this.lofiTimer);
    const track = this.getCurrentTrack();
    const intervalMs = (60 / (track.bpm || 72)) * 500; // 8th note steps

    // Lo-Fi scale degrees (Pentatonic Minor & Jazzy 7ths)
    const chords = [
      [0, 3, 7, 10], // i7
      [5, 8, 12, 15], // iv7
      [3, 7, 10, 14], // IIImaj7
      [7, 10, 14, 17] // v7
    ];

    this.lofiTimer = setInterval(() => {
      if (!this.isPlaying || !this.ctx || this.isMuted) return;
      this.step++;

      const chordIdx = Math.floor((this.step / 8) % chords.length);
      const chord = chords[chordIdx];
      const root = track.baseFreq || 220;

      // Bass note on downbeats
      if (this.step % 4 === 0) {
        this.triggerLofiSynth(root * Math.pow(2, (chord[0] - 12) / 12), "triangle", 0.45, 0.18);
      }

      // Soft electric piano chord
      if (this.step % 8 === 0) {
        chord.forEach((semitone, i) => {
          const freq = root * Math.pow(2, semitone / 12);
          setTimeout(() => {
            if (this.isPlaying) this.triggerLofiSynth(freq, "sine", 0.8, 0.08 - i * 0.015);
          }, i * 25);
        });
      }

      // Melody arpeggiation
      if (Math.random() > 0.4) {
        const randNote = chord[Math.floor(Math.random() * chord.length)] + 12;
        const freq = root * Math.pow(2, randNote / 12);
        this.triggerLofiSynth(freq, "triangle", 0.35, 0.05);
      }

      // Soft filtered lo-fi kick / hi-hat
      if (this.step % 4 === 0) {
        this.triggerLofiKick();
      } else if (this.step % 2 === 0) {
        this.triggerLofiHat();
      }
    }, intervalMs);
  }

  triggerLofiSynth(freq, type = "sine", decay = 0.5, volume = 0.08) {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + decay);

      osc.type = type;
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 1.5, now); // subtle lofi flutter

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + decay + 0.05);
    } catch (e) {}
  }

  triggerLofiKick() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.12);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.13);
    } catch (e) {}
  }

  triggerLofiHat() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      filter.type = "highpass";
      filter.frequency.setValueAtTime(7000, now);

      osc.type = "square";
      osc.frequency.setValueAtTime(450, now);

      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }
}

window.soundEngine = new SoundEngine();
