"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePortfolioStore } from "@/lib/store";
import { useSimulatedMetric } from "@/lib/useSimulatedMetric";
import { parseCommand, ANSI, KNOWN_COMMANDS, trackToPackageSlug } from "@/lib/commandParser";
import { PORTFOLIO_DATA } from "@/lib/data";
import {
  Terminal as TerminalIcon,
  Layout,
  Wifi,
  Cpu,
  HardDrive,
  Globe,
  Radio,
  Clock,
  Plus,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";

interface TabSession {
  id: number;
  label: string;
  history: string[];
  historyIndex: number;
  buffer: string;
  isInitialized: boolean;
}

interface ProcessItem {
  pid: number;
  name: string;
  stars: number;
  cpu: number;
  mem: number;
  state: string;
}

const KEYBOARD_ROWS = [
  ["ESC", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "BACKSPACE"],
  ["TAB", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
  ["CAPS", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "ENTER"],
  ["SHIFT", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "SHIFT"],
  ["CTRL", "ALT", "SPACE", "ALT", "CTRL"],
];

const INITIAL_TABS: TabSession[] = [
  { id: 0, label: "MAIN - bash", history: [], historyIndex: -1, buffer: "", isInitialized: false },
  { id: 1, label: "EMPTY", history: [], historyIndex: -1, buffer: "", isInitialized: false },
  { id: 2, label: "EMPTY", history: [], historyIndex: -1, buffer: "", isInitialized: false },
  { id: 3, label: "EMPTY", history: [], historyIndex: -1, buffer: "", isInitialized: false },
  { id: 4, label: "EMPTY", history: [], historyIndex: -1, buffer: "", isInitialized: false },
];

export const CliMode: React.FC = () => {
  const { setMode, setSection, openProjectCaseStudy, addToast } = usePortfolioStore();

  // Active Tab Management
  const [tabs, setTabs] = useState<TabSession[]>(INITIAL_TABS);
  const [activeTabId, setActiveTabId] = useState<number>(0);

  // xterm.js instance references
  const terminalContainerRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<any>(null);
  const fitAddonRef = useRef<any>(null);

  // Tab buffer and input state per tab
  const tabsStateRef = useRef<TabSession[]>(INITIAL_TABS);
  tabsStateRef.current = tabs;

  const currentInputRef = useRef<string>("");

  // Real Clock & Page Uptime
  const [timeStr, setTimeStr] = useState("00:00:00");
  const [uptimeSeconds, setUptimeSeconds] = useState(0);

  useEffect(() => {
    const clockInterval = setInterval(() => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour12: false }));
      setUptimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(clockInterval);
  }, []);

  const formatUptime = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Simulated Telemetry Metrics (Random walk, mirrors eDEX-UI's ~1-2s update cadence)
  const cpuMetric = useSimulatedMetric(14, 48, 1200, 24);
  const memMetric = useSimulatedMetric(35, 68, 1600, 42);
  const netTraffic = useSimulatedMetric(110, 890, 1000, 320);

  const [cpuHistory, setCpuHistory] = useState<number[]>(Array(24).fill(22));
  const [memHistory, setMemHistory] = useState<number[]>(Array(24).fill(40));

  useEffect(() => {
    setCpuHistory((prev) => [...prev.slice(1), cpuMetric]);
  }, [cpuMetric]);

  useEffect(() => {
    setMemHistory((prev) => [...prev.slice(1), memMetric]);
  }, [memMetric]);

  // Real Network Info (navigator.connection where supported)
  const [networkInfo, setNetworkInfo] = useState({
    type: "ETHERNET // GIGABIT",
    downlink: "100 Mbps",
    rtt: "12 ms",
  });

  useEffect(() => {
    if (typeof navigator !== "undefined" && "connection" in navigator) {
      const conn = (navigator as unknown as { connection?: { effectiveType?: string; downlink?: number; rtt?: number } }).connection;
      if (conn) {
        setNetworkInfo({
          type: conn.effectiveType ? `CELLULAR // ${conn.effectiveType.toUpperCase()}` : "ETHERNET // GIGABIT",
          downlink: conn.downlink ? `${conn.downlink} Mbps` : "100 Mbps",
          rtt: conn.rtt ? `${conn.rtt} ms` : "12 ms",
        });
      }
    }
  }, []);

  // Top Repositories Process List (Real GitHub REST API with fallback)
  const [processes, setProcesses] = useState<ProcessItem[]>([
    { pid: 1042, name: "neural-scope", stars: 48, cpu: 12.4, mem: 4.8, state: "RUNNING" },
    { pid: 1408, name: "retro-os-kernel", stars: 124, cpu: 8.1, mem: 16.2, state: "RUNNING" },
    { pid: 2190, name: "omni-trace-iot", stars: 36, cpu: 4.5, mem: 8.4, state: "RUNNING" },
    { pid: 2844, name: "cybersynth-dsp", stars: 89, cpu: 15.8, mem: 12.0, state: "RUNNING" },
    { pid: 3102, name: "lofi-pipewire", stars: 18, cpu: 2.1, mem: 5.6, state: "RUNNING" },
  ]);

  useEffect(() => {
    const fetchGitHubRepos = async () => {
      try {
        const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "nitin-mishra";
        const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=5`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const mapped: ProcessItem[] = data.map((r: any, idx: number) => ({
              pid: 1000 + idx * 240 + Math.floor(Math.random() * 50),
              name: r.name,
              stars: r.stargazers_count || 0,
              cpu: Math.round((Math.random() * 12 + 2) * 10) / 10,
              mem: Math.round((Math.random() * 15 + 4) * 10) / 10,
              state: "RUNNING",
            }));
            setProcesses(mapped);
          }
        }
      } catch {
        // Fallback to static repo processes
      }
    };
    fetchGitHubRepos();
  }, []);

  // Real Keydown/Keyup tracking for bottom virtual keyboard
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      setActiveKeys((prev) => new Set(prev).add(k));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.delete(k);
        return next;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Write Prompt helper for xterm.js
  const writePrompt = useCallback((term: any) => {
    if (!term) return;
    term.write(`\r\n${ANSI.brightCyan}[nitin@fedora ~]$ ${ANSI.reset}`);
    currentInputRef.current = "";
  }, []);

  // Initialize xterm.js instance
  useEffect(() => {
    let term: any = null;
    let fitAddon: any = null;

    const initXterm = async () => {
      if (!terminalContainerRef.current) return;

      const { Terminal } = await import("@xterm/xterm");
      const { FitAddon } = await import("@xterm/addon-fit");

      term = new Terminal({
        cursorBlink: true,
        cursorStyle: "block",
        allowTransparency: true,
        theme: {
          background: "rgba(4, 8, 18, 0.4)",
          foreground: "#4dd8e0",
          cursor: "#4dd8e0",
          cursorAccent: "#040812",
          selectionBackground: "rgba(77, 216, 224, 0.35)",
          black: "#040812",
          red: "#ff5f56",
          green: "#39ff14",
          yellow: "#f6d365",
          blue: "#4facfe",
          magenta: "#a18cd1",
          cyan: "#4dd8e0",
          white: "#e6f1ff",
        },
        fontFamily: "'VT323', 'Press Start 2P', monospace",
        fontSize: 18,
        lineHeight: 1.15,
        letterSpacing: 1,
        convertEol: true,
      });

      fitAddon = new FitAddon();
      term.loadAddon(fitAddon);

      terminalContainerRef.current.innerHTML = "";
      term.open(terminalContainerRef.current);
      fitAddon.fit();

      xtermRef.current = term;
      fitAddonRef.current = fitAddon;

      // Welcome Banner on initial load
      term.writeln(`${ANSI.bold}${ANSI.brightCyan}╔══════════════════════════════════════════════════════════════════╗${ANSI.reset}`);
      term.writeln(`${ANSI.bold}${ANSI.brightCyan}║  eDEX-UI TERMINAL WORKSTATION — NITIN MISHRA [Fedora Linux 40]   ║${ANSI.reset}`);
      term.writeln(`${ANSI.bold}${ANSI.brightCyan}╚══════════════════════════════════════════════════════════════════╝${ANSI.reset}`);
      term.writeln(`${ANSI.gray}Type '${ANSI.brightGreen}help${ANSI.gray}', '${ANSI.brightGreen}about_me${ANSI.gray}', '${ANSI.brightGreen}tech_stack${ANSI.gray}', '${ANSI.brightGreen}projects${ANSI.gray}', '${ANSI.brightGreen}sudo dnf music_playlist${ANSI.gray}', or '${ANSI.brightGreen}gui${ANSI.gray}'.${ANSI.reset}`);
      writePrompt(term);

      // Handle Key Inputs in xterm.js
      term.onData((data: string) => {
        const curTab = tabsStateRef.current[activeTabId] || tabsStateRef.current[0];

        // Enter key (Carriage Return)
        if (data === "\r") {
          const rawCommand = currentInputRef.current;
          term.writeln("");

          if (rawCommand.trim()) {
            // Update Tab Command History
            const updatedTabs = [...tabsStateRef.current];
            const activeTab = { ...updatedTabs[activeTabId] };
            activeTab.history = [...activeTab.history, rawCommand.trim()];
            activeTab.historyIndex = activeTab.history.length;
            updatedTabs[activeTabId] = activeTab;
            setTabs(updatedTabs);

            // Execute via Unified Command Parser
            const result = parseCommand(rawCommand, {
              setMode,
              setSection,
              openProjectCaseStudy,
              addToast,
            });

            if (result.clear) {
              term.clear();
            } else if (result.ansiOutput) {
              term.writeln(result.ansiOutput);
            }
          }

          writePrompt(term);
          currentInputRef.current = "";
        }
        // Backspace key
        else if (data === "\x7f" || data === "\b") {
          if (currentInputRef.current.length > 0) {
            currentInputRef.current = currentInputRef.current.slice(0, -1);
            term.write("\b \b");
          }
        }
        // Arrow Up (History Previous)
        else if (data === "\x1b[A") {
          const history = curTab.history;
          if (history.length > 0) {
            const nextIdx = curTab.historyIndex === -1 ? history.length - 1 : Math.max(0, curTab.historyIndex - 1);
            const cmd = history[nextIdx] || "";
            // Clear current input from line
            while (currentInputRef.current.length > 0) {
              term.write("\b \b");
              currentInputRef.current = currentInputRef.current.slice(0, -1);
            }
            term.write(cmd);
            currentInputRef.current = cmd;
            const updated = [...tabsStateRef.current];
            updated[activeTabId] = { ...curTab, historyIndex: nextIdx };
            setTabs(updated);
          }
        }
        // Arrow Down (History Next)
        else if (data === "\x1b[B") {
          const history = curTab.history;
          if (curTab.historyIndex !== -1) {
            const nextIdx = curTab.historyIndex + 1;
            while (currentInputRef.current.length > 0) {
              term.write("\b \b");
              currentInputRef.current = currentInputRef.current.slice(0, -1);
            }
            if (nextIdx < history.length) {
              const cmd = history[nextIdx];
              term.write(cmd);
              currentInputRef.current = cmd;
              const updated = [...tabsStateRef.current];
              updated[activeTabId] = { ...curTab, historyIndex: nextIdx };
              setTabs(updated);
            } else {
              const updated = [...tabsStateRef.current];
              updated[activeTabId] = { ...curTab, historyIndex: -1 };
              setTabs(updated);
            }
          }
        }
        // Tab Autocompletion
        else if (data === "\t") {
          const val = currentInputRef.current.trim();
          if (!val) return;

          const trackSlugs = PORTFOLIO_DATA.musicTracks.map(trackToPackageSlug);
          const musicPlayCmds = trackSlugs.map((s) => `sudo dnf - ${s}`);

          const validCmds = [
            ...KNOWN_COMMANDS,
            "sudo dnf home",
            "sudo dnf about",
            "sudo dnf contact",
            "sudo dnf skills",
            "sudo dnf projects",
            "sudo dnf experience",
            "sudo dnf resume",
            "sudo dnf music_playlist",
            "sudo dnf install coffee",
            ...musicPlayCmds,
          ];

          const match = validCmds.filter((c) => c.toLowerCase().startsWith(val.toLowerCase()));
          if (match.length === 1) {
            const completion = match[0].slice(val.length);
            term.write(completion);
            currentInputRef.current += completion;
          } else if (match.length > 1) {
            term.writeln(`\r\n${ANSI.gray}Suggestions:\r\n  ${match.slice(0, 6).join("  \r\n  ")}${ANSI.reset}`);
            writePrompt(term);
            term.write(currentInputRef.current);
          }
        }
        // Normal printable characters
        else if (data >= " " && data <= "~") {
          currentInputRef.current += data;
          term.write(data);
        }
      });

      const handleResize = () => {
        if (fitAddonRef.current) fitAddonRef.current.fit();
      };
      window.addEventListener("resize", handleResize);

      return () => {
        window.removeEventListener("resize", handleResize);
        term.dispose();
      };
    };

    initXterm();
  }, [activeTabId, setMode, setSection, openProjectCaseStudy, addToast, writePrompt]);

  // Tab Switching
  const handleSelectTab = (tabId: number) => {
    setActiveTabId(tabId);
    const term = xtermRef.current;
    if (!term) return;

    const updated = [...tabs];
    if (updated[tabId].label === "EMPTY") {
      updated[tabId].label = `SESSION - ${tabId + 1}`;
      setTabs(updated);
      term.writeln(`\r\n${ANSI.green}[  OK  ] Initialized new shell tab session [${tabId + 1}].${ANSI.reset}`);
      writePrompt(term);
    } else {
      term.writeln(`\r\n${ANSI.cyan}[*] Switched to tab [${updated[tabId].label}].${ANSI.reset}`);
      writePrompt(term);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-[#040810]/75 text-[#4dd8e0] font-pixelTerm p-2 sm:p-3 flex flex-col z-[500] select-none text-xs overflow-hidden"
    >
      {/* Living Ambient Pixel-Art Background Video */}
      <video
        src="/home.webm"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover pixel-art opacity-30 pointer-events-none z-0 scale-105"
      />
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] pointer-events-none z-0" />

      {/* ========================================================================= */}
      {/* TOP BAR: CLOCK & UPTIME | TABS | NETWORK READOUT | GUI SWITCHER */}
      {/* ========================================================================= */}
      <header className="relative z-10 grid grid-cols-12 gap-2 h-11 items-center pb-2 border-b border-[#4dd8e0]/30 select-none">
        {/* Clock & Real Page Uptime (Mirrors eDEX Clock/Sysinfo modules) */}
        <div className="col-span-3 flex items-center gap-3 bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/35 px-3 py-1.5 rounded shadow-[0_4px_20px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.08)]">
          <div className="flex items-center gap-1.5 text-white font-pixel font-bold text-[11px] tracking-wider text-glow-cyan">
            <Clock className="w-3.5 h-3.5 text-[#4dd8e0]" />
            <span>{timeStr}</span>
          </div>
          <div className="text-[9px] font-silkscreen text-[#94a9c9] border-l border-white/15 pl-2">
            UPTIME: <span className="text-[#39ff14] font-bold text-glow-green">{formatUptime(uptimeSeconds)}</span>
          </div>
        </div>

        {/* Tab Bar: Up to 5 independent tabs (eDEX-UI faithful structure) */}
        <div className="col-span-6 flex items-center gap-1 overflow-x-auto px-1">
          {tabs.map((tab) => {
            const isActive = activeTabId === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleSelectTab(tab.id)}
                className={`px-3 py-1 rounded text-xs transition-all flex items-center gap-1.5 border whitespace-nowrap font-silkscreen ${
                  isActive
                    ? "bg-[#4dd8e0]/25 border-[#4dd8e0] text-white font-bold shadow-[0_0_14px_rgba(77,216,224,0.35)] backdrop-blur-md"
                    : tab.label === "EMPTY"
                    ? "bg-[#060e1c]/40 border-white/10 text-[#5c7094] hover:text-white hover:border-[#4dd8e0]/30 backdrop-blur-sm"
                    : "bg-[#060e1c]/50 border-white/15 text-[#94a9c9] hover:text-white hover:border-[#4dd8e0]/40 backdrop-blur-sm"
                }`}
              >
                <TerminalIcon className="w-3 h-3 text-[#4dd8e0]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Real Network Status & GUI Mode Switcher */}
        <div className="col-span-3 flex items-center justify-end gap-2">
          <div className="hidden lg:flex items-center gap-2 bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/35 px-2.5 py-1 rounded text-[10px] text-[#94a9c9] font-silkscreen">
            <Wifi className="w-3 h-3 text-[#39ff14] animate-pulse" />
            <span>{networkInfo.type} ({networkInfo.downlink})</span>
          </div>

          <button
            onClick={() => setMode("gui")}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#4dd8e0]/20 border border-[#4dd8e0] text-[#4dd8e0] hover:bg-[#4dd8e0] hover:text-black rounded text-xs transition-all font-silkscreen font-bold shadow-[0_0_15px_rgba(77,216,224,0.3)] backdrop-blur-md"
          >
            <Layout className="w-3.5 h-3.5" />
            <span>GUI Mode</span>
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 3-COLUMN MAIN WORKSPACE */}
      {/* ========================================================================= */}
      <div className="relative z-10 flex-1 grid grid-cols-12 gap-2 my-2 min-h-0">
        {/* ----------------------------------------------------------------------- */}
        {/* LEFT COLUMN: SYSTEM MONITOR & TOP PROCESSES */}
        {/* ----------------------------------------------------------------------- */}
        <aside className="col-span-3 flex flex-col gap-2 min-h-0">
          {/* CPU & Memory Sparkline Graphs (useSimulatedMetric random-walk telemetry) */}
          <div className="bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/30 rounded p-2.5 flex flex-col gap-2 shadow-[0_8px_32px_0_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex justify-between items-center text-[10px] text-[#94a9c9] border-b border-white/10 pb-1 font-silkscreen">
              <span className="flex items-center gap-1 text-[#4dd8e0] font-bold">
                <Cpu className="w-3 h-3" />
                <span>CPU TELEMETRY</span>
              </span>
              <span className="text-[#39ff14] font-bold font-pixel text-[9px] text-glow-green">{cpuMetric}%</span>
            </div>

            {/* CPU Sparkline */}
            <div className="h-9 flex items-end gap-0.5 bg-black/40 border border-[#4dd8e0]/20 p-1 rounded backdrop-blur-sm">
              {cpuHistory.map((val, i) => (
                <div
                  key={i}
                  style={{ height: `${val}%` }}
                  className="flex-1 bg-[#4dd8e0] rounded-t-sm opacity-85 transition-all duration-300 shadow-[0_0_6px_rgba(77,216,224,0.5)]"
                />
              ))}
            </div>

            <div className="flex justify-between items-center text-[10px] text-[#94a9c9] border-b border-white/10 pb-1 mt-1 font-silkscreen">
              <span className="flex items-center gap-1 text-[#4dd8e0] font-bold">
                <HardDrive className="w-3 h-3" />
                <span>RAM ALLOCATION</span>
              </span>
              <span className="text-[#ffb000] font-bold font-pixel text-[9px]">{memMetric}% (14.2 GB)</span>
            </div>

            {/* MEM Sparkline */}
            <div className="h-9 flex items-end gap-0.5 bg-black/40 border border-[#4dd8e0]/20 p-1 rounded backdrop-blur-sm">
              {memHistory.map((val, i) => (
                <div
                  key={i}
                  style={{ height: `${val}%` }}
                  className="flex-1 bg-[#ffb000] rounded-t-sm opacity-85 transition-all duration-300 shadow-[0_0_6px_rgba(255,176,0,0.5)]"
                />
              ))}
            </div>
          </div>

          {/* Top Repositories / Processes (Real GitHub REST API data styled as process list) */}
          <div className="flex-1 bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/30 rounded p-2.5 flex flex-col min-h-0 overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="text-[10px] text-[#4dd8e0] font-bold font-silkscreen border-b border-white/10 pb-1 mb-1.5 flex justify-between items-center">
              <span>TOP REPOSITORIES // PROCESSES</span>
              <span className="text-[#39ff14] text-[8px] font-pixel">[GITHUB API]</span>
            </div>

            <div className="flex-1 overflow-y-auto font-pixelTerm text-sm space-y-1">
              <div className="grid grid-cols-12 text-[#94a9c9] pb-1 border-b border-white/5 font-silkscreen text-[9px] font-bold">
                <span className="col-span-3">PID</span>
                <span className="col-span-5">PROCESS / REPO</span>
                <span className="col-span-2">★ / CPU</span>
                <span className="col-span-2 text-right">STATE</span>
              </div>
              {processes.map((proc) => (
                <div
                  key={proc.pid}
                  className="grid grid-cols-12 items-center py-1 border-b border-white/5 text-[#dbe8f5] hover:bg-[#4dd8e0]/15 rounded px-0.5 cursor-pointer transition-colors"
                  onClick={() => {
                    if (xtermRef.current) {
                      xtermRef.current.writeln(`\r\n${ANSI.cyan}[*] Inspecting repository process '${proc.name}'...${ANSI.reset}`);
                      const res = parseCommand(`projects ${proc.name}`, { setMode, setSection, openProjectCaseStudy, addToast });
                      if (res.ansiOutput) xtermRef.current.writeln(res.ansiOutput);
                      writePrompt(xtermRef.current);
                    }
                  }}
                >
                  <span className="col-span-3 text-[#94a9c9]">{proc.pid}</span>
                  <span className="col-span-5 text-white truncate font-bold">{proc.name}</span>
                  <span className="col-span-2 text-[#39ff14]">★{proc.stars}</span>
                  <span className="col-span-2 text-right text-[10px] font-silkscreen text-[#4dd8e0]">
                    {proc.state}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* ----------------------------------------------------------------------- */}
        {/* CENTER COLUMN: MAIN xterm.js TERMINAL */}
        {/* ----------------------------------------------------------------------- */}
        <main
          className="col-span-6 bg-[#040812]/50 backdrop-blur-xl border border-[#4dd8e0]/45 rounded p-2 flex flex-col min-h-0 shadow-[0_0_30px_rgba(77,216,224,0.2),inset_0_1px_1px_rgba(255,255,255,0.1)]"
          onClick={() => xtermRef.current?.focus()}
        >
          {/* Real xterm.js Grid Terminal Container */}
          <div ref={terminalContainerRef} className="flex-1 w-full h-full min-h-0 overflow-hidden" />
        </main>

        {/* ----------------------------------------------------------------------- */}
        {/* RIGHT COLUMN: WORLD MAP RADAR + TRAFFIC TELEMETRY */}
        {/* ----------------------------------------------------------------------- */}
        <aside className="col-span-3 flex flex-col gap-2 min-h-0">
          {/* World Radar Map (Static vector SVG with looping decorative ping animation) */}
          <div className="bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/30 rounded p-2.5 flex flex-col gap-1.5 shadow-[0_8px_32px_0_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="flex justify-between items-center text-[10px] text-[#94a9c9] border-b border-white/10 pb-1 font-silkscreen">
              <span className="flex items-center gap-1 text-[#4dd8e0] font-bold">
                <Globe className="w-3 h-3" />
                <span>GLOBAL RADAR // DECORATIVE</span>
              </span>
              <span className="text-[#39ff14] font-bold flex items-center gap-1 font-pixel text-[8px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#39ff14] animate-ping" />
                <span>ONLINE</span>
              </span>
            </div>

            {/* World Map Vector SVG Graphic */}
            <div className="relative h-28 w-full bg-black/40 border border-[#4dd8e0]/20 rounded overflow-hidden flex items-center justify-center backdrop-blur-sm">
              <svg viewBox="0 0 200 100" className="w-full h-full opacity-35">
                <path d="M20,25 Q35,15 50,30 Q45,55 30,60 Q15,45 20,25 Z" fill="#4dd8e0" />
                <path d="M75,20 Q110,10 130,25 Q125,50 90,45 Q70,35 75,20 Z" fill="#4dd8e0" />
                <path d="M135,25 Q175,18 185,38 Q160,65 140,55 Q130,40 135,25 Z" fill="#4dd8e0" />
                <path d="M85,55 Q110,55 105,80 Q90,85 85,55 Z" fill="#4dd8e0" />
                <path d="M150,65 Q175,65 170,85 Q150,85 150,65 Z" fill="#4dd8e0" />
              </svg>

              {/* Looping decorative ping marker */}
              <div className="absolute top-[42%] left-[64%] transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-[#4dd8e0]/40 animate-ping absolute" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#4dd8e0] shadow-[0_0_8px_#4dd8e0]" />
              </div>
            </div>
          </div>

          {/* Network Traffic Sparkline (useSimulatedMetric) */}
          <div className="flex-1 bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/30 rounded p-2.5 flex flex-col min-h-0 shadow-[0_8px_32px_0_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)]">
            <div className="text-[10px] text-[#4dd8e0] font-bold font-silkscreen border-b border-white/10 pb-1 mb-1.5 flex justify-between">
              <span className="flex items-center gap-1">
                <Radio className="w-3 h-3 text-[#39ff14]" />
                <span>TRAFFIC TELEMETRY</span>
              </span>
              <span className="text-[#39ff14] font-bold font-pixel text-[9px]">{netTraffic} PKT/S</span>
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-2 text-[10px] text-[#dbe8f5]">
              <div className="grid grid-cols-2 gap-2 font-silkscreen">
                <div className="bg-black/35 p-1.5 rounded border border-white/10 backdrop-blur-sm">
                  <div className="text-[8px] text-[#94a9c9]">TX PACKETS:</div>
                  <div className="text-sm font-bold text-[#4dd8e0] font-pixelTerm text-base">{(netTraffic * 1.35).toFixed(0)} /s</div>
                </div>
                <div className="bg-black/35 p-1.5 rounded border border-white/10 backdrop-blur-sm">
                  <div className="text-[8px] text-[#94a9c9]">RX PACKETS:</div>
                  <div className="text-sm font-bold text-[#39ff14] font-pixelTerm text-base">{(netTraffic * 0.95).toFixed(0)} /s</div>
                </div>
              </div>

              <div className="p-2 rounded bg-black/35 border border-white/10 space-y-1 font-silkscreen text-[9px] backdrop-blur-sm">
                <div className="flex justify-between text-[#94a9c9]">
                  <span>INTERFACE:</span>
                  <span className="text-white font-bold">eth0 (Fedora 40)</span>
                </div>
                <div className="flex justify-between text-[#94a9c9]">
                  <span>IP ADDR:</span>
                  <span className="text-white font-bold">192.168.1.104</span>
                </div>
                <div className="flex justify-between text-[#94a9c9]">
                  <span>LATENCY RTT:</span>
                  <span className="text-white font-bold">{networkInfo.rtt}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM BAR: ON-SCREEN VIRTUAL KEYBOARD WITH REAL KEY EVENT HIGHLIGHTING */}
      {/* ========================================================================= */}
      <footer className="relative z-10 bg-[#060e1c]/55 backdrop-blur-xl border border-[#4dd8e0]/30 rounded p-1.5 select-none shadow-[0_8px_32px_0_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.08)]">
        <div className="flex flex-col gap-1 max-w-4xl mx-auto">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex justify-center gap-1">
              {row.map((keyLabel, keyIdx) => {
                const isKeyActive = activeKeys.has(keyLabel) || (keyLabel === "SPACE" && activeKeys.has(" "));
                return (
                  <div
                    key={keyIdx}
                    className={`h-5 sm:h-6 rounded text-[8px] sm:text-[9px] font-silkscreen font-bold flex items-center justify-center transition-all ${
                      keyLabel === "SPACE"
                        ? "w-40 sm:w-56"
                        : keyLabel === "BACKSPACE" || keyLabel === "ENTER" || keyLabel === "SHIFT" || keyLabel === "CAPS"
                        ? "w-12 sm:w-16"
                        : "w-6 sm:w-8"
                    } ${
                      isKeyActive
                        ? "bg-[#4dd8e0] text-black shadow-[0_0_12px_#4dd8e0] scale-95"
                        : "bg-white/[0.05] text-[#94a9c9] border border-white/10 hover:border-[#4dd8e0]/50 hover:text-white"
                    }`}
                  >
                    {keyLabel}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </footer>
    </motion.div>
  );
};
