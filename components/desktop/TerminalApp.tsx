"use client";

import React, { useRef, useEffect } from "react";
import { usePortfolioStore } from "@/lib/store";
import { useTerminal } from "@/lib/useTerminal";
import { DesktopWindow } from "./DesktopWindow";
import { Terminal, Sparkles } from "lucide-react";

export const TerminalApp: React.FC = () => {
  const { windows } = usePortfolioStore();
  const termWindow = windows.terminal;
  const { history, inputVal, setInputVal, handleKeyDown, executeCommand, terminalEndRef } = useTerminal(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (termWindow.visible && !termWindow.minimized) {
      inputRef.current?.focus();
    }
  }, [termWindow.visible, termWindow.minimized]);

  const quickCommands = [
    "sudo dnf home",
    "sudo dnf about",
    "sudo dnf music_playlist",
    "sudo dnf - 1",
    "sudo dnf skills",
    "sudo dnf projects",
    "neofetch",
    "clear",
  ];

  return (
    <DesktopWindow windowState={termWindow} className="font-pixelTerm text-sm sm:text-base">
      <div
        className="flex flex-col h-full space-y-2 select-text"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Terminal Tab bar / Fedora Header */}
        <div className="flex items-center justify-between pb-1.5 border-b border-[#00f2fe]/20 text-[11px] text-[#94a9c9]">
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded bg-[#00f2fe]/20 text-[#00f2fe] font-silkscreen font-bold text-[10px] border border-[#00f2fe]/40 flex items-center gap-1.5 shadow-[0_0_10px_rgba(0,242,254,0.2)]">
              <Terminal className="w-3 h-3" />
              <span>bash — Fedora 40 (tty1)</span>
            </span>
          </div>
          <span className="font-pixel text-[8px] text-[#94a9c9] opacity-85 tracking-wider">
            UTF-8 &bull; x86_64
          </span>
        </div>

        {/* Terminal Output History */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 font-pixelTerm text-base sm:text-[17px] leading-relaxed tracking-wide">
          {history.map((entry, idx) => (
            <div key={idx}>
              {entry.type === "prompt" && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[#00f2fe] font-bold text-glow-cyan">[nitin@fedora ~]$</span>
                  <span className="text-white font-medium">{entry.content}</span>
                </div>
              )}
              {entry.type === "output" && (
                <pre className="whitespace-pre-wrap font-pixelTerm text-base sm:text-[17px] text-[#dbe8f5] opacity-95 pl-1.5 leading-snug">
                  {entry.content}
                </pre>
              )}
              {entry.type === "error" && (
                <div className="text-[#ff5f56] font-pixelTerm text-base sm:text-[17px] pl-1.5">
                  {entry.content}
                </div>
              )}
              {entry.type === "banner" && (
                <div className="text-[#00f2fe] font-pixelTerm text-base sm:text-[17px] font-bold border-l-2 border-[#00f2fe] pl-2 py-0.5 my-1 text-glow-cyan">
                  {entry.content}
                </div>
              )}
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>

        {/* Quick Fedora Action Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-[#00f2fe]/15 text-[10px] select-none">
          <span className="text-[#94a9c9] font-pixel text-[8px] whitespace-nowrap">Quick:</span>
          {quickCommands.map((cmd, i) => (
            <button
              key={i}
              onClick={(e) => {
                e.stopPropagation();
                executeCommand(cmd);
              }}
              className="px-2 py-0.5 rounded bg-white/[0.05] hover:bg-[#00f2fe]/25 hover:text-[#00f2fe] text-[#c8d6e5] border border-white/10 hover:border-[#00f2fe]/50 font-silkscreen text-[9px] whitespace-nowrap transition-all backdrop-blur-sm"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Input line */}
        <div className="flex items-center gap-2 pt-1.5 border-t border-[#00f2fe]/25 bg-black/35 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_0_15px_rgba(0,242,254,0.1)]">
          <span className="text-[#00f2fe] font-bold text-base sm:text-[17px] font-pixelTerm whitespace-nowrap text-glow-cyan">[nitin@fedora ~]$</span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none outline-none text-white font-pixelTerm text-base sm:text-[17px] caret-[#39ff14] placeholder:text-[#94a9c9]/50"
            placeholder="sudo dnf home, sudo dnf about, sudo dnf music_playlist..."
            spellCheck={false}
            autoComplete="off"
          />
        </div>
      </div>
    </DesktopWindow>
  );
};
