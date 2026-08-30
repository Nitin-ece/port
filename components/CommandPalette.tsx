"use client";

import React, { useEffect, useState } from "react";
import { Command } from "cmdk";
import { usePortfolioStore, GuiSection } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import {
  Home,
  BookOpen,
  Cpu,
  FolderGit2,
  Calendar,
  Mail,
  Terminal,
  Music,
  FileText,
  Search,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";

export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { setSection, setMode, openWindow } = usePortfolioStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        if (soundEngine) soundEngine.playKeyClick(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSelect = (action: () => void) => {
    action();
    setOpen(false);
    if (soundEngine) soundEngine.playChime(true);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] bg-black/75 backdrop-blur-md flex items-start justify-center pt-[15vh] p-4 font-mono select-none"
      onClick={() => setOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className="w-full max-w-xl bg-[#080c14] border border-[#00f2fe]/50 rounded-xl shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full text-white">
          {/* Search Input Bar */}
          <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-white/10 bg-white/[0.02]">
            <Search className="w-4 h-4 text-[#00f2fe]" />
            <Command.Input
              autoFocus
              placeholder="Search portfolio commands, sections, or case studies..."
              className="w-full bg-transparent text-sm text-white placeholder-[#94a9c9] outline-none font-mono"
            />
            <span className="text-[10px] text-[#94a9c9] bg-white/10 px-2 py-0.5 rounded">
              ESC TO CLOSE
            </span>
          </div>

          {/* Search Results List */}
          <Command.List className="max-h-72 overflow-y-auto p-2 text-xs space-y-1">
            <Command.Empty className="py-6 text-center text-[#94a9c9] text-xs">
              No matching command found.
            </Command.Empty>

            <Command.Group heading="NAVIGATION SECTIONS" className="text-[10px] text-[#00f2fe] font-bold px-2 py-1 uppercase tracking-wider">
              <Command.Item
                onSelect={() => handleSelect(() => setSection("home"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">Home // Workstation Overview</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => setSection("about"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">About // Bio &amp; Hardware Philosophy</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => setSection("skills"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">Skills // Dual-Monitor Oscilloscopes</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => setSection("projects"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <FolderGit2 className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">Projects // Corkboard &amp; Case Studies</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => setSection("experience"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">Experience // Engineering Timeline</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => setSection("contact"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">Contact // Transmit Message Packet</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Command.Item>
            </Command.Group>

            <Command.Group heading="QUICK TOOLS &amp; CONTROLS" className="text-[10px] text-[#ffb000] font-bold px-2 py-1 mt-2 uppercase tracking-wider">
              <Command.Item
                onSelect={() => handleSelect(() => openWindow("terminal"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#39ff14]/15 hover:text-[#39ff14] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Terminal className="w-4 h-4 text-[#39ff14]" />
                  <span className="font-medium text-white">Toggle Floating Terminal Window</span>
                </div>
                <span className="text-[10px] text-[#94a9c9] bg-white/5 px-1.5 py-0.5 rounded">`</span>
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => setMode("cli"))}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#00f2fe]/15 hover:text-[#00f2fe] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Terminal className="w-4 h-4 text-[#00f2fe]" />
                  <span className="font-medium text-white">Switch to Full CLI Mode</span>
                </div>
                <span className="text-[10px] text-[#94a9c9] bg-white/5 px-1.5 py-0.5 rounded">CLI</span>
              </Command.Item>

              <Command.Item
                onSelect={() => handleSelect(() => soundEngine?.togglePlay())}
                className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-[#f093fb]/15 hover:text-[#f093fb] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Music className="w-4 h-4 text-[#f093fb]" />
                  <span className="font-medium text-white">Toggle Lo-Fi Audio Playback</span>
                </div>
                <span className="text-[10px] text-[#94a9c9] bg-white/5 px-1.5 py-0.5 rounded">AUDIO</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </motion.div>
    </div>
  );
};
