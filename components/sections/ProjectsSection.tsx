"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { soundEngine } from "@/lib/sound";
import { FolderGit2, ArrowRight, Cpu, Terminal, Radio, Music } from "lucide-react";
import { motion } from "framer-motion";

export const ProjectsSection: React.FC = () => {
  const { openProjectCaseStudy } = usePortfolioStore();

  const getProjectIcon = (iconName: string) => {
    switch (iconName) {
      case "Cpu":
        return <Cpu className="w-5 h-5 text-[#00f2fe]" />;
      case "Terminal":
        return <Terminal className="w-5 h-5 text-[#39ff14]" />;
      case "Radio":
        return <Radio className="w-5 h-5 text-[#ffb000]" />;
      case "Music":
      default:
        return <Music className="w-5 h-5 text-[#f093fb]" />;
    }
  };

  const handleCardClick = (id: string) => {
    if (soundEngine) soundEngine.playKeyClick(true);
    openProjectCaseStudy(id);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="bg-[#0e1422]/80 border border-[#78b4ff]/25 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl text-left"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6 font-mono text-xs">
          <div className="flex items-center gap-2 text-[#00f2fe] font-bold">
            <FolderGit2 className="w-4 h-4" />
            <span>FEATURED PROJECTS &amp; CASE STUDIES</span>
          </div>
          <div className="text-[#94a9c9]">CLICK CARD TO EXPAND DEEP DIVE</div>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PORTFOLIO_DATA.projects.map((project) => (
            <div
              key={project.id}
              onClick={() => handleCardClick(project.id)}
              className="bg-white/[0.03] border border-white/10 hover:border-[#00f2fe] rounded-xl p-5 sm:p-6 transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(0,242,254,0.15)] relative"
            >
              {/* Pin indicator */}
              <div className="absolute top-3 right-3 font-mono text-[10px] text-[#ffb000] border border-[#ffb000]/30 bg-[#ffb000]/10 px-2 py-0.5 rounded">
                [PIN] {project.badge}
              </div>

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-white/5 border border-white/10 rounded-lg">
                    {getProjectIcon(project.iconName)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base sm:text-lg text-white group-hover:text-[#00f2fe] transition-colors">
                      {project.title}
                    </h3>
                    <span className="font-mono text-xs text-[#94a9c9]">
                      {project.category}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#c8d6e5] font-sans leading-relaxed mb-4">
                  {project.tagline}
                </p>

                {/* Tech tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.tags.slice(0, 4).map((tag, idx) => (
                    <span
                      key={idx}
                      className="font-mono text-[11px] bg-white/[0.04] border border-white/10 text-[#94a9c9] px-2 py-0.5 rounded"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex justify-between items-center pt-3 border-t border-white/10 font-mono text-xs text-[#00f2fe]">
                <span className="flex items-center gap-1 font-semibold group-hover:underline">
                  <span>Read Case Study</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-xs text-[#2ecc71] font-bold">
                  {project.metrics[0]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
