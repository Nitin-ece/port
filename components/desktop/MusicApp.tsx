"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePortfolioStore } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { PORTFOLIO_DATA, TrackItem } from "@/lib/data";
import { parseCommand, trackToPackageSlug } from "@/lib/commandParser";
import { DesktopWindow } from "./DesktopWindow";
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, ListMusic, Music, Disc } from "lucide-react";

export const MusicApp: React.FC = () => {
  const { windows, setMode, setSection, openWindow, openProjectCaseStudy, addToast } = usePortfolioStore();
  const musicWindow = windows.music;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<TrackItem>(PORTFOLIO_DATA.musicTracks[0]);
  const [volume, setVolume] = useState(0.75);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [miniDnfInput, setMiniDnfInput] = useState("");
  const [miniFeedback, setMiniFeedback] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync state with soundEngine
  useEffect(() => {
    const updateAudioState = () => {
      if (soundEngine) {
        setIsPlaying(soundEngine.isPlaying);
        setIsMuted(soundEngine.isMuted);
        setCurrentTrack(soundEngine.getCurrentTrack());
        const audio = soundEngine.getAudioElement();
        if (audio) {
          setCurrentTime(audio.currentTime || 0);
          setDuration(audio.duration || 0);
        }
      }
    };

    updateAudioState();
    const interval = setInterval(updateAudioState, 250);
    return () => clearInterval(interval);
  }, []);

  // Equalizer visualizer rendering
  useEffect(() => {
    let animId: number;
    const renderVisualizer = () => {
      animId = requestAnimationFrame(renderVisualizer);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const analyser = soundEngine?.getAnalyser();
      const isAudioActive = soundEngine?.isPlaying && !soundEngine?.isMuted;

      if (analyser && isAudioActive) {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        const barCount = 18;
        const barWidth = (width / barCount) - 1.5;

        for (let i = 0; i < barCount; i++) {
          // Sample lower and mid frequencies where music energy is concentrated
          const sampleIndex = Math.min(Math.floor((i / barCount) * (bufferLength * 0.75)), bufferLength - 1);
          const rawVal = dataArray[sampleIndex] || 0;
          const normalized = rawVal / 255;
          const barHeight = Math.max(2, normalized * (height - 2));

          const gradient = ctx.createLinearGradient(0, height, 0, 0);
          gradient.addColorStop(0, "rgba(0, 242, 254, 0.9)");
          gradient.addColorStop(0.7, "rgba(79, 172, 254, 0.95)");
          gradient.addColorStop(1, "rgba(57, 255, 20, 0.95)");

          ctx.fillStyle = gradient;
          ctx.fillRect(i * (barWidth + 1.5), height - barHeight, barWidth, barHeight);
        }
      } else {
        // Flat static baseline when paused/muted — nothing jumping or simulating sound
        const barCount = 18;
        const barWidth = (width / barCount) - 1.5;
        ctx.fillStyle = "rgba(100, 140, 180, 0.25)";
        for (let i = 0; i < barCount; i++) {
          ctx.fillRect(i * (barWidth + 1.5), height - 2, barWidth, 2);
        }
      }
    };

    renderVisualizer();
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleTogglePlay = () => {
    if (soundEngine) {
      const state = soundEngine.togglePlay();
      setIsPlaying(state);
      setCurrentTrack(soundEngine.getCurrentTrack());
    }
  };

  const handleNext = () => {
    if (soundEngine) {
      const t = soundEngine.nextTrack();
      setCurrentTrack(t);
      setIsPlaying(soundEngine.isPlaying);
    }
  };

  const handlePrev = () => {
    if (soundEngine) {
      const t = soundEngine.prevTrack();
      setCurrentTrack(t);
      setIsPlaying(soundEngine.isPlaying);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (soundEngine) soundEngine.setVolume(val);
  };

  const handleToggleMute = () => {
    if (soundEngine) {
      const m = soundEngine.toggleMute();
      setIsMuted(m);
    }
  };

  const handleSelectTrack = (index: number) => {
    if (soundEngine) {
      soundEngine.unlock();
      soundEngine.selectTrack(index);
      soundEngine.play();
      setCurrentTrack(soundEngine.getCurrentTrack());
      setIsPlaying(true);
      const slug = trackToPackageSlug(PORTFOLIO_DATA.musicTracks[index]);
      setMiniFeedback(`[OK] Loaded sudo dnf - ${slug}`);
      setTimeout(() => setMiniFeedback(null), 3000);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seekTime = parseFloat(e.target.value);
    setCurrentTime(seekTime);
    const audio = soundEngine?.getAudioElement();
    if (audio) {
      audio.currentTime = seekTime;
    }
  };

  const handleRunMiniDnf = (cmd: string) => {
    if (!cmd.trim()) return;
    if (soundEngine) soundEngine.playKeyClick(true);

    const res = parseCommand(cmd, {
      setMode,
      setSection,
      openWindow,
      openProjectCaseStudy,
      addToast,
    });

    if (soundEngine) {
      setIsPlaying(soundEngine.isPlaying);
      setCurrentTrack(soundEngine.getCurrentTrack());
    }

    const firstOut = res.plainOutput || "[OK] Executed";
    setMiniFeedback(firstOut.slice(0, 48) + "...");
    setTimeout(() => setMiniFeedback(null), 4000);
    setMiniDnfInput("");
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <DesktopWindow windowState={musicWindow} className="font-mono text-xs">
      <div className="flex flex-col justify-between h-full space-y-2">
        {/* Track info Header */}
        <div className="flex items-center gap-2 pb-1.5 border-b border-white/10">
          <div className="w-8 h-8 rounded bg-[#00f2fe]/10 border border-[#00f2fe]/40 flex items-center justify-center text-[#00f2fe] flex-shrink-0">
            <Disc className={`w-4 h-4 ${isPlaying ? "animate-spin text-[#00f2fe]" : "text-[#94a9c9]"}`} style={{ animationDuration: "3s" }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] text-[#39ff14] flex items-center gap-1 font-bold">
              <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? "bg-[#39ff14] animate-pulse" : "bg-[#94a9c9]"}`} />
              <span>{isPlaying ? "PLAYING" : "PAUSED"} // {currentTrack.genre}</span>
            </div>
            <div className="font-bold text-white text-xs truncate">
              {currentTrack.title}
            </div>
            <div className="text-[10px] text-[#94a9c9] truncate">
              {currentTrack.artist}
            </div>
          </div>

          <button
            onClick={() => setShowPlaylist(!showPlaylist)}
            className={`p-1.5 rounded text-xs flex items-center gap-1 transition-colors ${
              showPlaylist
                ? "bg-[#00f2fe] text-black font-bold"
                : "bg-white/5 text-[#94a9c9] hover:text-white border border-white/10"
            }`}
            title="Toggle Playlist (sudo dnf music_playlist)"
          >
            <ListMusic className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Real Beat-Synced Equalizer Waveform Canvas */}
        <div className="space-y-1">
          <canvas
            ref={canvasRef}
            width={240}
            height={26}
            className="w-full h-6 bg-black/60 border border-[#00f2fe]/20 rounded"
          />
        </div>

        {/* Track Progress & Time Scrubber */}
        <div className="space-y-0.5">
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.5"
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 accent-[#00f2fe] bg-white/10 rounded cursor-pointer"
          />
          <div className="flex justify-between text-[9px] text-[#94a9c9]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Playback Controls & Volume */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-1 rounded text-[#94a9c9] hover:text-[#00f2fe] hover:bg-white/5 transition-colors"
              title="Previous Track"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleTogglePlay}
              className="p-1.5 rounded bg-[#00f2fe]/20 border border-[#00f2fe] text-[#00f2fe] hover:bg-[#00f2fe] hover:text-black transition-colors"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleNext}
              className="p-1 rounded text-[#94a9c9] hover:text-[#00f2fe] hover:bg-white/5 transition-colors"
              title="Next Track"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleToggleMute}
              className="text-[#94a9c9] hover:text-white"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-[#ff5f56]" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-14 h-1 accent-[#00f2fe] bg-white/10 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Embedded Mini Fedora Terminal Line */}
        <div className="pt-1 border-t border-white/10">
          <div className="flex items-center gap-1 bg-black/60 border border-[#00f2fe]/30 rounded px-1.5 py-1">
            <span className="text-[#00f2fe] text-[10px] font-bold">$</span>
            <input
              ref={inputRef}
              type="text"
              value={miniDnfInput}
              onChange={(e) => setMiniDnfInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRunMiniDnf(miniDnfInput);
              }}
              placeholder="sudo dnf music_playlist or sudo dnf - 1..."
              className="flex-1 bg-transparent border-none outline-none text-white text-[10px] font-mono placeholder:text-white/30"
              spellCheck={false}
            />
          </div>
          {miniFeedback && (
            <div className="text-[10px] text-[#39ff14] mt-1 truncate font-mono">
              {miniFeedback}
            </div>
          )}
        </div>

        {/* Playlist Drawer with DNF package slugs */}
        {showPlaylist && (
          <div className="pt-1.5 border-t border-white/10 space-y-1 max-h-32 overflow-y-auto pr-1">
            <div className="text-[10px] text-[#94a9c9] mb-1 flex justify-between">
              <span>AVAILABLE TRACKS:</span>
              <span className="text-[#00f2fe]">sudo dnf - &lt;slug&gt;</span>
            </div>
            {PORTFOLIO_DATA.musicTracks.map((t, idx) => {
              const isCurrent = soundEngine?.currentTrackIndex === idx;
              const slug = trackToPackageSlug(t);
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectTrack(idx)}
                  className={`w-full flex items-center justify-between text-[10px] p-1.5 rounded transition-all text-left ${
                    isCurrent
                      ? "bg-[#00f2fe]/20 text-[#00f2fe] border border-[#00f2fe]/40 font-bold"
                      : "hover:bg-white/5 text-[#c8d6e5] hover:text-white"
                  }`}
                >
                  <div className="truncate flex items-center gap-1">
                    <span className="text-[#00f2fe]">[{idx + 1}]</span>
                    <span className="truncate">{slug}</span>
                  </div>
                  <span className="text-[9px] opacity-70 ml-1 whitespace-nowrap">{t.genre}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </DesktopWindow>
  );
};
