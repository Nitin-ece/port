"use client";

import React, { useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { DesktopWindow } from "./DesktopWindow";
import { Calendar, Briefcase, ChevronRight, Pin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const ExperienceApp: React.FC = () => {
  const { windows } = usePortfolioStore();
  const expWindow = windows.experienceTimeline;
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  return (
    <DesktopWindow windowState={expWindow}>
      <div className="space-y-4 font-sans text-xs sm:text-sm">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="font-mono text-[10px] text-[#ffb000] uppercase tracking-wider font-bold flex items-center gap-1.5">
            <Pin className="w-3.5 h-3.5 text-[#ff5f56]" />
            <span>PINNED TIMELINE // CORKBOARD CALENDAR</span>
          </div>
          <span className="font-mono text-[10px] text-[#94a9c9]">5+ YEARS OF SYSTEMS</span>
        </div>

        <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-[#ff5f56] before:via-[#00f2fe] before:to-[#2ecc71]">
          {PORTFOLIO_DATA.experience.map((exp, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div key={idx} className="relative group">
                {/* Pin Node */}
                <div
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className={`absolute -left-6 top-1.5 w-3.5 h-3.5 rounded-full border-2 cursor-pointer transition-all ${
                    isExpanded
                      ? "bg-[#00f2fe] border-white shadow-[0_0_10px_#00f2fe] scale-125"
                      : "bg-[#080c14] border-[#00f2fe] hover:scale-110"
                  }`}
                />

                <div
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="bg-white/[0.03] border border-white/10 hover:border-[#00f2fe]/40 rounded-lg p-3 cursor-pointer transition-all"
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#00f2fe] font-bold">{exp.period}</span>
                    <span className="text-[#94a9c9] text-[10px]">{exp.location}</span>
                  </div>

                  <h3 className="font-bold text-white text-sm mt-1">{exp.role}</h3>
                  <div className="text-xs text-[#94a9c9] font-mono">{exp.company}</div>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2 mt-3 pt-3 border-t border-white/10"
                      >
                        <ul className="space-y-1.5 text-xs text-[#c8d6e5]">
                          {exp.highlights.map((h, hIdx) => (
                            <li key={hIdx} className="flex items-start gap-1.5">
                              <ChevronRight className="w-3.5 h-3.5 text-[#00f2fe] flex-shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {exp.tags.map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="font-mono text-[9px] bg-white/[0.05] border border-white/10 text-[#94a9c9] px-1.5 py-0.5 rounded"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DesktopWindow>
  );
};
