"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA, ProjectItem } from "@/lib/data";
import { soundEngine } from "@/lib/sound";
import { Cpu, Terminal, Radio, Music, ArrowUpRight, Pin } from "lucide-react";
import { motion } from "framer-motion";

export const CorkboardProjects: React.FC = () => {
  const { section, openProjectCaseStudy } = usePortfolioStore();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Cpu": return <Cpu className="w-4 h-4 text-[#00f2fe]" />;
      case "Terminal": return <Terminal className="w-4 h-4 text-[#39ff14]" />;
      case "Radio": return <Radio className="w-4 h-4 text-[#ffb000]" />;
      case "Music": return <Music className="w-4 h-4 text-[#ff5f56]" />;
      default: return <Cpu className="w-4 h-4 text-[#00f2fe]" />;
    }
  };

  const handleCardClick = (p: ProjectItem) => {
    if (soundEngine) soundEngine.playKeyClick(true);
    openProjectCaseStudy(p.id);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 select-none">
      <div className="flex items-center justify-between border-b border-white/15 pb-2 font-mono text-xs text-[#c8d6e5]">
        <div className="flex items-center gap-2">
          <Pin className="w-4 h-4 text-[#ff5f56]" />
          <span className="font-bold text-white text-sm">CORKBOARD // FEATURED HARDWARE &amp; SOFTWARE</span>
        </div>
        <span className="text-[11px] text-[#00f2fe]">[CLICK OBJECT TO EXPAND CASE STUDY]</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PORTFOLIO_DATA.projects.map((project, idx) => (
          <motion.div
            key={project.id}
            whileHover={{ y: -5, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleCardClick(project)}
            className="group relative bg-[#090e18]/90 border border-white/15 hover:border-[#00f2fe]/80 rounded-xl p-4 cursor-pointer backdrop-blur-md shadow-xl transition-colors"
          >
            {/* Red Pin graphic at top center */}
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#ff5f56] border-2 border-white shadow-[0_2px_8px_rgba(255,95,86,0.6)] flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-white" />
            </div>

            <div className="flex items-center justify-between font-mono text-[10px] text-[#94a9c9] mb-2 pt-1">
              <span className="text-[#00f2fe] font-bold">{project.badge}</span>
              <span>INDEX: 0{idx + 1}</span>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-white/5 border border-white/10 group-hover:border-[#00f2fe]/40 transition-colors">
                {getIcon(project.iconName)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-sans font-bold text-white text-sm sm:text-base group-hover:text-[#00f2fe] transition-colors truncate">
                  {project.title}
                </h3>
                <p className="font-sans text-xs text-[#c8d6e5] line-clamp-2 mt-1 leading-relaxed">
                  {project.summary}
                </p>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10 font-mono text-[10px]">
              <div className="text-[#94a9c9]">
                LATENCY: <span className="text-white font-bold">{project.metrics[0]}</span>
              </div>
              <div className="text-[#94a9c9] text-right">
                STATUS: <span className="text-[#2ecc71] font-bold">[VERIFIED]</span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#00f2fe] pt-1">
              <div className="flex flex-wrap gap-1">
                {project.tags.slice(0, 3).map((t, tIdx) => (
                  <span key={tIdx} className="text-[9px] text-[#94a9c9] bg-white/5 px-1.5 py-0.5 rounded">
                    #{t}
                  </span>
                ))}
              </div>
              <span className="flex items-center gap-1 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>OPEN.exe</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
