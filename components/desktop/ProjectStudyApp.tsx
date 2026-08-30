"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { DesktopWindow } from "./DesktopWindow";
import { Github, ExternalLink, Zap, Wrench, BarChart3 } from "lucide-react";

export const ProjectStudyApp: React.FC = () => {
  const { windows, selectedProjectId, closeWindow } = usePortfolioStore();
  const projectWindow = windows.projectDetail;

  const project = PORTFOLIO_DATA.projects.find((p) => p.id === selectedProjectId) || PORTFOLIO_DATA.projects[0];

  return (
    <DesktopWindow windowState={projectWindow}>
      <div className="space-y-4 font-sans text-xs sm:text-sm">
        {/* Header */}
        <div className="border-b border-white/10 pb-3">
          <div className="font-mono text-[10px] text-[#00f2fe] uppercase tracking-wider font-bold">
            {project.category} // {project.badge}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white mt-1">
            {project.title}
          </h2>
          <p className="font-mono text-xs text-[#94a9c9] mt-0.5">{project.tagline}</p>
        </div>

        {/* Problem */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#ffb000]">
            <Zap className="w-3.5 h-3.5" />
            <span>[PROBLEM STATEMENT]</span>
          </div>
          <p className="text-[#c8d6e5] text-xs leading-relaxed pl-5 border-l border-[#ffb000]/30">
            {project.problem}
          </p>
        </div>

        {/* Approach */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#00f2fe]">
            <Wrench className="w-3.5 h-3.5" />
            <span>[ENGINEERING APPROACH &amp; ARCHITECTURE]</span>
          </div>
          <p className="text-[#c8d6e5] text-xs leading-relaxed pl-5 border-l border-[#00f2fe]/30">
            {project.approach}
          </p>
        </div>

        {/* Outcome */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#2ecc71]">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>[MEASURABLE OUTCOME &amp; IMPACT]</span>
          </div>
          <p className="text-[#c8d6e5] text-xs leading-relaxed pl-5 border-l border-[#2ecc71]/30">
            {project.outcome}
          </p>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
          {project.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="bg-white/[0.03] border border-white/10 rounded p-2 text-center text-[#00f2fe]"
            >
              <div className="text-[9px] text-[#94a9c9]">METRIC_{idx + 1}</div>
              <div className="font-bold text-white mt-0.5">{metric}</div>
            </div>
          ))}
        </div>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map((tag, idx) => (
            <span
              key={idx}
              className="font-mono text-[10px] bg-white/[0.04] border border-white/10 text-[#94a9c9] px-2 py-0.5 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Footer actions */}
        <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10 font-mono text-xs">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00f2fe] text-black font-bold rounded hover:shadow-[0_0_15px_rgba(0,242,254,0.4)] transition-all"
          >
            <Github className="w-3.5 h-3.5" />
            <span>Source Code</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </DesktopWindow>
  );
};
