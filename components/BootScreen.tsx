"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePortfolioStore } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { parseCommand } from "@/lib/commandParser";
import { Terminal, Layout, ArrowRight, ShieldCheck, Cpu } from "lucide-react";
import { motion } from "framer-motion";

interface BootLine {
  text: string;
  type: "ok" | "info" | "warn";
  delay: number;
}

const BOOT_LOG_LINES: BootLine[] = [
  { text: "[  OK  ] Mounted /home/nitin", type: "ok", delay: 50 },
  { text: "[  OK  ] Started network-online.target", type: "ok", delay: 60 },
  { text: "[  OK  ] Starting lofi.service", type: "ok", delay: 60 },
  { text: "[  OK  ] Reached target Portfolio", type: "ok", delay: 50 },
  { text: "[  OK  ] Initialized Fedora Linux 40 (Workstation Edition) Kernel 6.8.9-300.fc40", type: "ok", delay: 60 },
  { text: "[ INFO ] Calibrating digital oscilloscope & ARM Cortex-M telemetry...", type: "info", delay: 50 },
  { text: "nitin@portfolio:~$ sudo dnf install interface", type: "warn", delay: 70 },
  { text: "Resolving dependencies... Ready.", type: "info", delay: 40 },
];

export const BootScreen: React.FC = () => {
  const { setMode, setSection, openProjectCaseStudy, addToast } = usePortfolioStore();
  const [lines, setLines] = useState<BootLine[]>([]);
  const [showPrompt, setShowPrompt] = useState(false);
  const [bootInput, setBootInput] = useState("");
  const logContainerRef = useRef<HTMLDivElement>(null);
  const bootInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check prefers-reduced-motion
    const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setLines(BOOT_LOG_LINES);
      setShowPrompt(true);
      setTimeout(() => bootInputRef.current?.focus(), 100);
      return;
    }

    let index = 0;
    let timer: NodeJS.Timeout;

    const printNext = () => {
      if (index < BOOT_LOG_LINES.length) {
        const item = BOOT_LOG_LINES[index];
        setLines((prev) => [...prev, item]);
        if (soundEngine) soundEngine.playKeyClick();
        index++;
        timer = setTimeout(printNext, item.delay + Math.random() * 30);
      } else {
        setShowPrompt(true);
        setTimeout(() => bootInputRef.current?.focus(), 100);
      }
    };

    timer = setTimeout(printNext, 100);

    const handleGlobalKey = (e: KeyboardEvent) => {
      if (document.activeElement === bootInputRef.current) return;
      if (e.key === "1") {
        handleSelectMode("cli");
      } else if (e.key === "2" || e.key === "Enter" || e.key === "Escape" || e.key === " ") {
        handleSelectMode("gui");
      }
    };

    window.addEventListener("keydown", handleGlobalKey);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, []);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSelectMode = (selectedMode: "cli" | "gui") => {
    if (soundEngine) {
      soundEngine.unlock();
      if (selectedMode === "gui") {
        soundEngine.play();
      }
      soundEngine.playChime(true);
    }
    setMode(selectedMode);
  };

  const handleRunBootCommand = (cmd: string) => {
    const raw = cmd.trim();
    if (!raw) {
      handleSelectMode("cli");
      return;
    }

    if (soundEngine) {
      soundEngine.unlock();
      soundEngine.play();
      soundEngine.playKeyClick(true);
    }

    if (raw === "1" || raw.toLowerCase() === "cli" || raw.toLowerCase() === "sudo dnf cli") {
      setMode("cli");
      return;
    }

    if (raw === "2" || raw.toLowerCase() === "gui" || raw.toLowerCase() === "sudo dnf gui") {
      setMode("gui");
      return;
    }

    parseCommand(raw, {
      setMode,
      setSection,
      openProjectCaseStudy,
      addToast,
    });

    setMode("cli");
  };

  return (
    <motion.section
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 bg-[#06080e] text-[#39ff14] font-mono z-[10000] flex flex-col justify-between p-4 sm:p-8 overflow-hidden"
    >
      {/* Top Header */}
      <div className="flex justify-between items-center border-b border-[#00f2fe]/30 pb-3 text-xs sm:text-sm select-none">
        <div className="flex items-center gap-2 bg-[#00f2fe]/10 border border-[#00f2fe]/40 text-[#00f2fe] px-2.5 py-1 rounded">
          <Cpu className="w-4 h-4" />
          <span className="font-bold tracking-wider">NITIN-OS // eDEX-UI DUAL WORKSTATION</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-[#94a9c9]">
          <ShieldCheck className="w-4 h-4 text-[#39ff14]" />
          <span>SYSTEM INTEGRITY: VERIFIED [OK]</span>
        </div>
        <div className="text-xs text-[#94a9c9]">
          HOST: nitin@portfolio
        </div>
      </div>

      {/* Boot Logs Output */}
      <div ref={logContainerRef} className="flex-1 my-4 overflow-y-auto font-mono text-xs sm:text-sm leading-relaxed pr-2 select-text">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={`mb-1 ${
              line.type === "ok"
                ? "text-[#39ff14]"
                : line.type === "info"
                ? "text-[#00f2fe]"
                : "text-[#ffb000]"
            }`}
          >
            {line.text}
          </div>
        ))}
      </div>

      {/* Interactive Interface Prompt */}
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#0b101b]/95 border border-[#00f2fe]/50 rounded-xl p-4 sm:p-6 shadow-[0_0_35px_rgba(0,242,254,0.25)] backdrop-blur-lg"
        >
          <div className="text-white font-mono text-sm sm:text-base font-bold mb-1">
            nitin@portfolio:~$ sudo dnf install interface
          </div>
          <div className="text-[#94a9c9] text-xs font-mono mb-2">
            Resolving dependencies... Ready.
          </div>
          <div className="text-[#94a9c9] text-xs font-mono mb-3">
            Choose your interface:
            <br />
            &nbsp;&nbsp;<strong className="text-[#39ff14]">[1] cli</strong>&nbsp;&nbsp;&nbsp;- terminal, for people who type
            <br />
            &nbsp;&nbsp;<strong className="text-[#00f2fe]">[2] gui</strong>&nbsp;&nbsp;&nbsp;- visual, for people who click
          </div>

          {/* Prompt input row */}
          <div className="flex items-center gap-2 bg-black/60 border border-[#00f2fe]/60 rounded-lg px-3 py-2 text-sm mb-3">
            <span className="text-[#00f2fe] font-bold whitespace-nowrap">
              &gt;
            </span>
            <input
              ref={bootInputRef}
              type="text"
              value={bootInput}
              onChange={(e) => setBootInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRunBootCommand(bootInput || "1");
              }}
              placeholder="Type 1 for CLI, 2 for GUI, or any command..."
              className="flex-1 bg-transparent border-none outline-none text-white font-mono placeholder:text-white/30 caret-[#39ff14]"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
            <button
              onClick={() => handleRunBootCommand(bootInput || "1")}
              className="px-2.5 py-1 rounded bg-[#00f2fe]/20 hover:bg-[#00f2fe] text-[#00f2fe] hover:text-black transition-colors font-bold text-xs flex items-center gap-1"
            >
              <span>Enter</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Mode Choice Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <button
              onClick={() => handleSelectMode("cli")}
              className="flex items-center gap-3 p-3 rounded-lg border border-[#39ff14]/40 bg-white/[0.02] hover:bg-[#39ff14]/15 hover:border-[#39ff14] transition-all text-left group"
            >
              <div className="font-mono text-xs font-bold bg-black/60 border border-[#39ff14] text-[#39ff14] px-2 py-1 rounded flex items-center gap-1">
                <Terminal className="w-3.5 h-3.5" />
                <span>[1]</span>
              </div>
              <div className="min-w-0">
                <h4 className="text-white font-bold text-xs sm:text-sm group-hover:text-[#39ff14] transition-colors">
                  CLI Mode (eDEX-UI Terminal)
                </h4>
                <p className="text-[#94a9c9] text-[11px] truncate">
                  Full command-center with xterm.js &amp; live telemetry.
                </p>
              </div>
            </button>

            <button
              onClick={() => handleSelectMode("gui")}
              className="flex items-center gap-3 p-3 rounded-lg border border-[#00f2fe]/40 bg-white/[0.02] hover:bg-[#00f2fe]/15 hover:border-[#00f2fe] transition-all text-left group"
            >
              <div className="font-mono text-xs font-bold bg-black/60 border border-[#00f2fe] text-[#00f2fe] px-2 py-1 rounded flex items-center gap-1">
                <Layout className="w-3.5 h-3.5" />
                <span>[2]</span>
              </div>
              <div className="min-w-0">
                <h4 className="text-white font-bold text-xs sm:text-sm group-hover:text-[#00f2fe] transition-colors">
                  GUI Mode (Spatial Desktop Room)
                </h4>
                <p className="text-[#94a9c9] text-[11px] truncate">
                  Visual workstation with non-overlapping windows &amp; music player.
                </p>
              </div>
            </button>
          </div>
        </motion.div>
      )}
    </motion.section>
  );
};
