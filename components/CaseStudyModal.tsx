"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { X, ExternalLink, Github, Zap, Wrench, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";

export const CaseStudyModal: React.FC = () => {
  const { selectedProjectId, closeWindow, windows } = usePortfolioStore();

  if (!windows.projectDetail?.visible || !selectedProjectId) return null;

  const project = PORTFOLIO_DATA.projects.find((p) => p.id === selectedProjectId);
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[900] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onClick={() => closeWindow("projectDetail")}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        className="bg-[#0e1422] border border-[#00f2fe]/40 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.85)] text-[#e6f1ff]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-5">
          <div>
            <span className="font-mono text-xs text-[#00f2fe] tracking-wider uppercase bg-[#00f2fe]/10 border border-[#00f2fe]/30 px-2 py-0.5 rounded">
              {project.category} // {project.badge}
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-2">
              {project.title}
            </h3>
            <p className="text-sm text-[#94a9c9] mt-1 font-mono">{project.tagline}</p>
          </div>
          <button
            onClick={() => closeWindow("projectDetail")}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-[#94a9c9] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Problem */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#ffb000] font-mono mb-1.5">
            <Zap className="w-4 h-4" />
            <span>[PROBLEM STATEMENT]</span>
          </div>
          <p className="text-sm text-[#c8d6e5] leading-relaxed pl-6 border-l border-[#ffb000]/30">
            {project.problem}
          </p>
        </div>

        {/* Approach */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#00f2fe] font-mono mb-1.5">
            <Wrench className="w-4 h-4" />
            <span>[ENGINEERING APPROACH &amp; ARCHITECTURE]</span>
          </div>
          <p className="text-sm text-[#c8d6e5] leading-relaxed pl-6 border-l border-[#00f2fe]/30">
            {project.approach}
          </p>
        </div>

        {/* Outcome */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2ecc71] font-mono mb-1.5">
            <BarChart3 className="w-4 h-4" />
            <span>[MEASURABLE OUTCOME &amp; IMPACT]</span>
          </div>
          <p className="text-sm text-[#c8d6e5] leading-relaxed pl-6 border-l border-[#2ecc71]/30">
            {project.outcome}
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-6">
          {project.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="bg-white/[0.03] border border-white/10 rounded-lg p-3 text-center font-mono text-xs text-[#00f2fe]"
            >
              <div className="text-[10px] text-[#94a9c9] mb-1">METRIC_{idx + 1}</div>
              <div className="font-bold text-sm text-white">{metric}</div>
            </div>
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.tags.map((tag, idx) => (
            <span
              key={idx}
              className="font-mono text-xs bg-white/5 border border-white/10 text-[#94a9c9] px-2.5 py-1 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-[#00f2fe] text-black font-bold text-xs sm:text-sm rounded-lg hover:shadow-[0_0_20px_rgba(0,242,254,0.5)] transition-all"
          >
            <Github className="w-4 h-4" />
            <span>View Source Repository</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </motion.div>
    </div>
  );
};
