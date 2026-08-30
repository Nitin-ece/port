"use client";

import React, { useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { DesktopWindow } from "./DesktopWindow";
import { Sparkles, RefreshCw } from "lucide-react";

const MOTTO_LIST = [
  "FOCUS // BUILD // SUCCEED",
  "MEASURE TWICE // SOLDER ONCE",
  "SIMPLICITY IS PREREQUISITE FOR RELIABILITY",
  "CODE // CIRCUIT // COFFEE // REPEAT",
  "ZERO MEMORY LEAKS // DETERMINISTIC RUNTIME"
];

export const MotivationApp: React.FC = () => {
  const { windows, addToast } = usePortfolioStore();
  const motWindow = windows.motivation;
  const [index, setIndex] = useState(0);

  const handleNext = () => {
    if (soundEngine) soundEngine.playKeyClick();
    const nextIdx = (index + 1) % MOTTO_LIST.length;
    setIndex(nextIdx);
    if (nextIdx === MOTTO_LIST.length - 1) {
      addToast("Deep Inspiration", "Discovered all developer bench mottos!");
    }
  };

  return (
    <DesktopWindow windowState={motWindow} className="font-mono text-xs">
      <div className="flex flex-col justify-between h-full space-y-2">
        <div className="flex items-center justify-between text-[10px] text-[#ffb000] border-b border-white/10 pb-1">
          <div className="flex items-center gap-1 font-bold">
            <Sparkles className="w-3 h-3" />
            <span>BENCH NOTE #{index + 1}</span>
          </div>
          <button
            onClick={handleNext}
            className="hover:text-white p-0.5"
            title="Rotate Note"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
        </div>

        <div className="py-2 text-center font-bold text-sm text-[#e6f1ff] leading-snug tracking-wide">
          &quot;{MOTTO_LIST[index]}&quot;
        </div>

        <div className="text-[10px] text-[#94a9c9] text-center pt-1 border-t border-white/10">
          CLICK ROTATE FOR NEXT DIRECTIVE
        </div>
      </div>
    </DesktopWindow>
  );
};
