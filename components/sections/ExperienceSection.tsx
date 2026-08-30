"use client";

import React from "react";
import { PORTFOLIO_DATA } from "@/lib/data";
import { Calendar, Building2, CornerDownRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export const ExperienceSection: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="bg-[#0e1422]/80 border border-[#78b4ff]/25 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl text-left"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6 font-mono text-xs">
          <div className="flex items-center gap-2 text-[#ffb000] font-bold">
            <Calendar className="w-4 h-4" />
            <span>CAREER TIMELINE &amp; ENGINEERING MILESTONES</span>
          </div>
          <div className="text-[#94a9c9]">VERTICAL TIMELINE</div>
        </div>

        {/* Timeline List */}
        <div className="relative pl-6 sm:pl-8 border-l-2 border-[#ff5f56]/40 space-y-6">
          {PORTFOLIO_DATA.experience.map((exp, idx) => (
            <div
              key={idx}
              className="relative bg-white/[0.03] border border-white/10 hover:border-[#ffb000] rounded-xl p-5 transition-all group"
            >
              {/* Timeline Pin Dot */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-6 w-4 h-4 rounded-full bg-[#ff5f56] border-2 border-white shadow-[0_0_10px_rgba(255,95,86,0.8)]" />

              {/* Role & Company Header */}
              <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                <div>
                  <h3 className="font-bold text-base sm:text-lg text-white group-hover:text-[#ffb000] transition-colors">
                    {exp.role}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#00f2fe] font-mono mt-0.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{exp.company}</span>
                    <span className="text-[#94a9c9]">&bull; {exp.location}</span>
                  </div>
                </div>
                <div className="font-mono text-xs text-[#ffb000] bg-[#ffb000]/10 border border-[#ffb000]/30 px-2.5 py-0.5 rounded">
                  {exp.period}
                </div>
              </div>

              {/* Highlights */}
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#c8d6e5] font-sans leading-relaxed my-3">
                {exp.highlights.map((highlight, hIdx) => (
                  <li key={hIdx} className="flex items-start gap-2">
                    <CornerDownRight className="w-3.5 h-3.5 text-[#00f2fe] flex-shrink-0 mt-1" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              {/* Tech Tags */}
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                {exp.tags.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="font-mono text-[10px] bg-white/[0.04] border border-white/10 text-[#94a9c9] px-2 py-0.5 rounded"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
