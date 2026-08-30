"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { PORTFOLIO_DATA } from "./data";
import { soundEngine } from "./sound";
import { usePortfolioStore } from "./store";
import { parseCommand, trackToPackageSlug, KNOWN_COMMANDS } from "./commandParser";

export interface TerminalEntry {
  type: "prompt" | "output" | "error" | "title" | "banner";
  content: string;
}

export const useTerminal = (isFloating = false) => {
  const { setMode, setSection, openWindow, openProjectCaseStudy, addToast } = usePortfolioStore();

  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      type: "banner",
      content: isFloating
        ? "Fedora Linux 40 (Workstation Edition) — [nitin@fedora ~]\nType 'sudo dnf home', 'sudo dnf about', 'sudo dnf contact', 'sudo dnf music_playlist', or 'help'."
        : "Fedora Linux 40 (Workstation Edition) x86_64 — Kernel 6.8.9-300.fc40\nType 'sudo dnf about', 'sudo dnf music_playlist', 'sudo dnf projects', or 'help' for command manual.",
    },
  ]);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [inputVal, setInputVal] = useState<string>("");
  const [theme, setTheme] = useState<"green" | "amber" | "cyan" | "white">("green");

  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const executeCommand = useCallback((cmdLine: string) => {
    const raw = cmdLine.trim();
    if (!raw) {
      setHistory((prev) => [...prev, { type: "prompt", content: "" }]);
      return;
    }

    setCommandHistory((prev) => [...prev, raw]);
    setHistoryIndex(-1);

    setHistory((prev) => [...prev, { type: "prompt", content: raw }]);

    const result = parseCommand(raw, {
      setMode,
      setSection,
      openWindow,
      openProjectCaseStudy,
      addToast,
    });

    if (result.clear) {
      setHistory([]);
    } else if (result.plainOutput) {
      setHistory((prev) => [
        ...prev,
        {
          type: result.isError ? "error" : "output",
          content: result.plainOutput,
        },
      ]);
    }
  }, [setMode, setSection, openWindow, openProjectCaseStudy, addToast]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (soundEngine) {
      soundEngine.playKeyClick(e.key === "Enter" || e.key === "Tab");
    }

    if (e.key === "Enter") {
      executeCommand(inputVal);
      setInputVal("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextIdx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(nextIdx);
        setInputVal(commandHistory[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const nextIdx = historyIndex + 1;
        if (nextIdx < commandHistory.length) {
          setHistoryIndex(nextIdx);
          setInputVal(commandHistory[nextIdx]);
        } else {
          setHistoryIndex(-1);
          setInputVal("");
        }
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = inputVal.trim();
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
        "music play",
        "music pause",
        "music next",
        "music list",
        ...musicPlayCmds,
      ];

      const match = validCmds.filter((c) => c.toLowerCase().startsWith(val.toLowerCase()));
      if (match.length === 1) {
        setInputVal(match[0]);
      } else if (match.length > 1) {
        setHistory((prev) => [
          ...prev,
          {
            type: "output",
            content: `Suggestions:\n  ${match.slice(0, 6).join("  \n  ")}`,
          },
        ]);
      }
    }
  };

  return {
    history,
    inputVal,
    setInputVal,
    theme,
    handleKeyDown,
    executeCommand,
    terminalEndRef,
  };
};
