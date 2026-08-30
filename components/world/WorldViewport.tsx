"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePortfolioStore, GuiSection } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { NavigationApp } from "@/components/desktop/NavigationApp";
import { AboutApp } from "@/components/desktop/AboutApp";
import { MusicApp } from "@/components/desktop/MusicApp";
import { SystemMonitorApp } from "@/components/desktop/SystemMonitorApp";
import { MotivationApp } from "@/components/desktop/MotivationApp";
import { PixelPetApp } from "@/components/desktop/PixelPetApp";
import { TerminalApp } from "@/components/desktop/TerminalApp";
import { ProjectStudyApp } from "@/components/desktop/ProjectStudyApp";
import { SkillsHudApp } from "@/components/desktop/SkillsHudApp";
import { ExperienceApp } from "@/components/desktop/ExperienceApp";
import { ContactNotebookApp } from "@/components/desktop/ContactNotebookApp";
import { CorkboardProjects } from "@/components/desktop/CorkboardProjects";
import { CommandPalette } from "@/components/CommandPalette";
import { ToastContainer } from "@/components/ToastContainer";
import { Terminal, Search, Monitor, Cpu, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const WorldViewport: React.FC = () => {
  const {
    section,
    camera,
    setMode,
    openWindow,
    timeOfDay,
    setTimeOfDay,
  } = usePortfolioStore();

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Mouse parallax tracking
  const handleMouseMove = (e: React.MouseEvent) => {
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    setMousePos({ x: normX, y: normY });
  };

  // Keyboard shortcut listener (` for terminal, Ctrl+K for command palette)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "`" || e.key === "~") {
        e.preventDefault();
        openWindow("terminal");
        if (soundEngine) soundEngine.playKeyClick(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openWindow]);

  // Determine media background for active scene
  const getSceneBackground = () => {
    switch (section) {
      case "about":
        return <video src="/about.webm" autoPlay loop muted playsInline className="w-full h-full object-cover pixel-art" />;
      case "skills":
        return <video src="/skills.webm" autoPlay loop muted playsInline className="w-full h-full object-cover pixel-art" />;
      case "projects":
        return <video src="/project.webm" autoPlay loop muted playsInline className="w-full h-full object-cover pixel-art" />;
      case "experience":
        return <img src="/experience.webp" alt="Experience Scene" className="w-full h-full object-cover pixel-art" />;
      case "contact":
        return <img src="/contact.webp" alt="Contact Scene" className="w-full h-full object-cover pixel-art" />;
      case "home":
      default:
        return <video src="/home.webm" autoPlay loop muted playsInline className="w-full h-full object-cover pixel-art" />;
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="fixed inset-0 w-screen h-screen overflow-hidden select-none bg-[#05070c] text-white"
    >
      {/* Dynamic Camera Scene World */}
      <motion.div
        animate={{
          x: camera.x + mousePos.x * -12,
          y: camera.y + mousePos.y * -8,
          scale: camera.scale,
        }}
        transition={{ duration: 0.85, ease: [0.25, 1, 0.5, 1] }}
        className="absolute -inset-10 w-[calc(100%+80px)] h-[calc(100%+80px)] z-0"
      >
        {/* Living Pixel Art Background */}
        <div className="w-full h-full relative">
          {getSceneBackground()}

          {/* Time of Day Lighting Overlay */}
          <div
            className={`absolute inset-0 pointer-events-none transition-colors duration-1000 ${
              timeOfDay === "night"
                ? "bg-[#050a18]/25"
                : timeOfDay === "golden"
                ? "bg-[#ff9900]/10"
                : "bg-transparent"
            }`}
          />
        </div>
      </motion.div>

      {/* Persistent Top Header / Identity Chrome */}
      <header className="fixed top-0 left-0 right-0 h-14 px-4 sm:px-6 z-[300] flex items-center justify-between pointer-events-auto bg-[#070b14]/75 backdrop-blur-md border-b border-white/10 font-mono">
        {/* Identity */}
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[#00f2fe] font-bold text-sm sm:text-base tracking-tight">
                &lt;/&gt; NITIN MISHRA_
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-[#2ecc71] font-bold bg-[#2ecc71]/10 px-2 py-0.5 rounded border border-[#2ecc71]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] animate-pulse" />
                <span>Available for work</span>
              </span>
            </div>
            <div className="text-[10px] text-[#94a9c9] tracking-wider truncate hidden sm:block">
              ELECTRONICS ENGINEER &bull; DEVELOPER &bull; PROBLEM SOLVER
            </div>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs">
          {/* Command Palette Trigger */}
          <button
            onClick={() => {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10 hover:border-[#00f2fe]/50 text-[#c8d6e5] hover:text-white transition-all text-[11px]"
          >
            <Search className="w-3.5 h-3.5 text-[#00f2fe]" />
            <span className="hidden md:inline">Command Palette</span>
            <kbd className="text-[9px] bg-black/40 px-1 py-0.5 rounded text-[#94a9c9]">Ctrl+K</kbd>
          </button>

          {/* Terminal Launcher */}
          <button
            onClick={() => {
              if (soundEngine) soundEngine.playKeyClick(true);
              openWindow("terminal");
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#00f2fe]/10 border border-[#00f2fe]/40 text-[#00f2fe] hover:bg-[#00f2fe] hover:text-black transition-all font-bold text-[11px]"
            title="Toggle Floating Terminal (~)"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>&gt;_ TERMINAL</span>
          </button>

          {/* Switch to Fullscreen CLI */}
          <button
            onClick={() => {
              if (soundEngine) soundEngine.playKeyClick(true);
              setMode("cli");
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[#94a9c9] hover:text-white transition-all text-[11px]"
            title="Switch to Fullscreen CLI Mode"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CLI Mode</span>
          </button>
        </div>
      </header>

      {/* In-Scene Interactive Elements (Projects Corkboard when on Projects section) */}
      {section === "projects" && (
        <div className="fixed inset-0 z-10 pt-20 pb-16 px-6 overflow-y-auto pointer-events-auto flex items-center justify-center">
          <CorkboardProjects />
        </div>
      )}

      {/* Desktop Windows */}
      <NavigationApp />
      <AboutApp />
      <MusicApp />
      <SystemMonitorApp />
      <MotivationApp />
      <SkillsHudApp />
      <ExperienceApp />
      <ContactNotebookApp />
      <ProjectStudyApp />
      <TerminalApp />

      {/* Pixel Pet Companion */}
      <PixelPetApp />

      {/* Command Palette & Toast Notifications */}
      <CommandPalette />
      <ToastContainer />
    </div>
  );
};
