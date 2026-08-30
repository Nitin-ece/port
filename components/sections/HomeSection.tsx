"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { ArrowRight, Terminal, FolderGit2, Cpu, Radio } from "lucide-react";
import { motion } from "framer-motion";

export const HomeSection: React.FC = () => {
  const { setSection, openWindow } = usePortfolioStore();

  return (
    <div className="w-full max-w-4xl mx-auto flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.4 }}
        className="w-full bg-[#0e1422]/80 border border-[#78b4ff]/25 rounded-2xl p-6 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.7),0_0_0_1px_rgba(120,180,255,0.15)] backdrop-blur-xl text-left"
      >
        {/* Card Header Window Dots */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <div className="text-[#00f2fe] bg-[#00f2fe]/10 border border-[#00f2fe]/30 px-2.5 py-0.5 rounded font-pixel text-[9px]">
            ESTABLISHING SHOT // ROOM_01
          </div>
        </div>

        {/* Technical Badges */}
        <div className="flex flex-wrap gap-2 mb-4 font-mono text-xs">
          <span className="flex items-center gap-1.5 bg-[#00f2fe]/10 border border-[#00f2fe]/30 text-[#00f2fe] px-2.5 py-1 rounded">
            <Cpu className="w-3.5 h-3.5" />
            <span>HARDWARE &amp; FIRMWARE</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#ffb000]/10 border border-[#ffb000]/30 text-[#ffb000] px-2.5 py-1 rounded">
            <Radio className="w-3.5 h-3.5" />
            <span>DISTRIBUTED IOT</span>
          </span>
          <span className="flex items-center gap-1.5 bg-[#2ecc71]/10 border border-[#2ecc71]/30 text-[#2ecc71] px-2.5 py-1 rounded">
            <Terminal className="w-3.5 h-3.5" />
            <span>FULL-STACK SYSTEMS</span>
          </span>
        </div>

        {/* Subtitle */}
        <div className="font-sans text-xs sm:text-sm font-semibold tracking-wider text-[#00f2fe] uppercase mb-1">
          Electronics Engineer &bull; Systems Developer
        </div>

        {/* Giant Statement in Space Grotesk */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-[#e6f1ff] to-[#00f2fe] tracking-tight leading-tight mb-4">
          I BUILD SYSTEMS THAT FEEL ALIVE.
        </h1>

        {/* Body Copy */}
        <p className="font-sans text-[#94a9c9] text-sm sm:text-base max-w-2xl leading-relaxed mb-8">
          Crafting at the intersection of bare-metal silicon and reactive software. Designing deterministic embedded firmware, multi-layer PCBs, low-latency DSP pipelines, and distributed platforms.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs sm:text-sm">
          <button
            onClick={() => setSection("about")}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-[#00f2fe] to-[#4facfe] text-black font-bold rounded-xl shadow-[0_0_25px_rgba(0,242,254,0.4)] hover:shadow-[0_0_35px_rgba(0,242,254,0.65)] hover:-translate-y-0.5 transition-all"
          >
            <span>Explore Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setSection("projects")}
            className="flex items-center gap-2 px-5 py-3 bg-white/[0.06] border border-[#78b4ff]/30 text-white font-semibold rounded-xl hover:bg-white/[0.12] hover:border-[#00f2fe] hover:-translate-y-0.5 transition-all"
          >
            <FolderGit2 className="w-4 h-4 text-[#00f2fe]" />
            <span>Case Studies</span>
          </button>

          <button
            onClick={() => openWindow("terminal")}
            className="flex items-center gap-2 px-5 py-3 bg-white/[0.06] border border-[#78b4ff]/30 text-white font-semibold rounded-xl hover:bg-white/[0.12] hover:border-[#39ff14] hover:-translate-y-0.5 transition-all"
          >
            <Terminal className="w-4 h-4 text-[#39ff14]" />
            <span>Terminal (`)</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
