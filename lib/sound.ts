/**
 * Audio Engine & Visualizer for Nitin Mishra Portfolio
 * Real audio media playback connected to Web Audio AnalyserNode for live FFT beat sync.
 * Completely eliminates dummy placeholder synths, stops immediately when paused, and syncs equalizer bars.
 */

import { PORTFOLIO_DATA, TrackItem } from "./data";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;

  public isPlaying = false;
  public isMuted = false;
  public currentTrackIndex = 0;
  public volume = 0.75;
  public currentTime = 0;
  public duration = 0;

  public tracks: TrackItem[] = PORTFOLIO_DATA.musicTracks;

  public init() {
    if (typeof window === "undefined") return;

    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = "metadata";

      this.audioEl.addEventListener("timeupdate", () => {
        if (this.audioEl) {
          this.currentTime = this.audioEl.currentTime || 0;
          this.duration = this.audioEl.duration || 0;
        }
      });

      this.audioEl.addEventListener("ended", () => {
        this.nextTrack();
      });

      this.audioEl.addEventListener("pause", () => {
        this.isPlaying = false;
      });

      this.audioEl.addEventListener("play", () => {
        this.isPlaying = true;
      });
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
          this.masterGain.connect(this.ctx.destination);

          this.analyser = this.ctx.createAnalyser();
          this.analyser.fftSize = 64;
          this.analyser.smoothingTimeConstant = 0.75;
          this.analyser.connect(this.masterGain);

          this.musicGain = this.ctx.createGain();
          this.musicGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
          this.musicGain.connect(this.analyser);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
          this.sfxGain.connect(this.masterGain);

          if (this.audioEl && !this.sourceNode) {
            try {
              this.sourceNode = this.ctx.createMediaElementSource(this.audioEl);
              this.sourceNode.connect(this.musicGain);
            } catch {
              // MediaElementSource fallback
            }
          }
        } catch {
          // AudioContext setup fallback
        }
      }
    }
  }

  public unlock() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public getAudioElement(): HTMLAudioElement | null {
    return this.audioEl;
  }

  public playKeyClick(isSpecial = false) {
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = isSpecial ? "triangle" : "sine";
      const freq = isSpecial ? 580 + Math.random() * 80 : 800 + Math.random() * 200;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.035);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      osc.connect(gain);
      if (this.sfxGain) gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch {}
  }

  public playBeep(freq = 880, duration = 0.08) {
    if (this.isMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      if (this.sfxGain) gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  }

  public playChime(isSuccess = true) {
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
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
          osc.connect(gain);
          if (this.sfxGain) gain.connect(this.sfxGain);
          osc.start(now);
          osc.stop(now + 0.3);
        }, i * 75);
      });
    } catch {}
  }

  public togglePlay(): boolean {
    this.unlock();
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  public play() {
    this.unlock();
    this.isPlaying = true;
    const track = this.getCurrentTrack();

    if (this.audioEl && track?.url) {
      const targetSrc = encodeURI(track.url);
      if (!this.audioEl.src.endsWith(targetSrc)) {
        this.audioEl.src = targetSrc;
      }
      this.audioEl.volume = this.volume;
      this.audioEl.muted = this.isMuted;
      this.audioEl.play().catch(() => {});
    }
  }

  public pause() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  public nextTrack(): TrackItem {
    this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
    this.playKeyClick(true);
    this.loadAndPlayCurrent();
    return this.getCurrentTrack();
  }

  public prevTrack(): TrackItem {
    this.currentTrackIndex = (this.currentTrackIndex - 1 + this.tracks.length) % this.tracks.length;
    this.playKeyClick(true);
    this.loadAndPlayCurrent();
    return this.getCurrentTrack();
  }

  public selectTrack(index: number): TrackItem {
    if (index >= 0 && index < this.tracks.length) {
      this.currentTrackIndex = index;
      this.playKeyClick(true);
      this.loadAndPlayCurrent();
    }
    return this.getCurrentTrack();
  }

  private loadAndPlayCurrent() {
    this.unlock();
    const track = this.getCurrentTrack();
    if (this.audioEl && track?.url) {
      this.audioEl.src = encodeURI(track.url);
      this.audioEl.volume = this.volume;
      this.audioEl.muted = this.isMuted;
      if (this.isPlaying) {
        this.audioEl.play().catch(() => {});
      }
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.audioEl) {
      this.audioEl.muted = this.isMuted;
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  public getCurrentTrack(): TrackItem {
    return this.tracks[this.currentTrackIndex] || this.tracks[0];
  }
}

export const soundEngine = typeof window !== "undefined" ? new SoundEngine() : null;
