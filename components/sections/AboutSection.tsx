"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { BookOpen, Cpu, Sparkles, Terminal, Activity, Layers, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export const AboutSection: React.FC = () => {
  const { addToast } = usePortfolioStore();

  const handleBenchClick = (noteId: string) => {
    if (noteId === "keyboard") {
      addToast("Custom Hardware", "Inspected custom mechanical keyboard build!");
    } else if (noteId === "rig") {
      addToast("Hardware Debugger", "Inspected 100MHz logic analyzer setup!");
    } else if (noteId === "synth") {
      addToast("Audio DSP", "Inspected CyberSynth subtractive worklet!");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="bg-[#0e1422]/80 border border-[#78b4ff]/25 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl text-left"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#00f2fe]">
            <BookOpen className="w-4 h-4" />
            <span>about.me // Nitin Mishra</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Bio */}
          <div className="md:col-span-7 space-y-4 text-sm sm:text-base text-[#c8d6e5] leading-relaxed">
            {PORTFOLIO_DATA.profile.bio.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            {/* Motto */}
            <div className="border-l-2 border-[#00f2fe] bg-[#00f2fe]/5 px-4 py-2.5 rounded-r-lg font-mono text-xs sm:text-sm text-[#00f2fe] my-4">
              {PORTFOLIO_DATA.profile.motto}
            </div>

            {/* Currently Learning */}
            <div className="pt-2">
              <h4 className="font-mono text-xs font-bold text-[#ffb000] uppercase tracking-wider mb-2.5 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" />
                <span>CURRENTLY MASTERING &amp; TINKERING</span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {PORTFOLIO_DATA.profile.currentlyLearning.map((item, idx) => (
                  <span
                    key={idx}
                    className="font-mono text-xs bg-white/[0.04] border border-white/10 text-[#94a9c9] px-2.5 py-1 rounded"
                  >
                    :: {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Workbench Discoveries */}
          <div className="md:col-span-5 flex flex-col gap-3">
            <h4 className="font-mono text-xs font-bold text-[#00f2fe] uppercase tracking-wider mb-1 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              <span>WORKBENCH &amp; LAB DISCOVERIES</span>
            </h4>

            {PORTFOLIO_DATA.profile.benchNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => handleBenchClick(note.id)}
                className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#00f2fe] hover:bg-[#00f2fe]/10 transition-all cursor-pointer group hover:-translate-x-1"
              >
                <div className="flex items-center justify-between font-bold text-sm text-white group-hover:text-[#00f2fe] transition-colors mb-1">
                  <span>{note.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-[#94a9c9] font-mono leading-relaxed">
                  {note.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
