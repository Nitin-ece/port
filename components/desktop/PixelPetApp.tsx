"use client";

import React, { useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { Bot, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PET_DIALOGUES = [
  "Beep! Oscilloscope bandwidth calibrated to 100MHz.",
  "Brewing Ethiopian pour-over at 93°C.",
  "Memory buffers are deterministic. Zero race conditions.",
  "Quick tip: Press ` (backtick) to open the floating terminal.",
  "NeuralScope TinyML inference latency is under 25ms.",
  "Silicon and software in perfect harmony."
];

export const PixelPetApp: React.FC = () => {
  const { addToast } = usePortfolioStore();
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  const handleClick = () => {
    if (soundEngine) soundEngine.playBeep(1150, 0.05);
    const rand = PET_DIALOGUES[Math.floor(Math.random() * PET_DIALOGUES.length)];
    setBubbleText(rand);
    addToast("Companion Interaction", "Communicated with the automated desktop companion!");

    setTimeout(() => {
      setBubbleText(null);
    }, 3600);
  };

  return (
    <div className="fixed bottom-3 right-4 z-[400] select-none font-mono">
      {/* Speech Bubble */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-14 right-0 bg-[#0c111c] border border-[#00f2fe] text-white p-2.5 rounded-lg shadow-2xl w-56 text-xs backdrop-blur-xl pointer-events-none"
          >
            <div className="text-[10px] text-[#00f2fe] font-bold mb-1 flex items-center gap-1">
              <MessageSquare className="w-3 h-3" />
              <span>COMPANION // RESPONSE</span>
            </div>
            <div className="text-[#c8d6e5] leading-relaxed">{bubbleText}</div>
            <div className="absolute top-full right-4 border-4 border-transparent border-t-[#00f2fe]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Companion Button */}
      <button
        onClick={handleClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0c111c]/90 border border-[#00f2fe]/40 text-[#00f2fe] hover:bg-[#00f2fe]/15 hover:border-[#00f2fe] shadow-lg backdrop-blur-md transition-all hover:scale-105 group"
        title="Click to interact with System Companion"
      >
        <Bot className="w-4 h-4 group-hover:animate-bounce" />
        <span className="text-[11px] font-bold">COMPANION.exe</span>
      </button>
    </div>
  );
};
