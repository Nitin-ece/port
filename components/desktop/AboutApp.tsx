"use client";

import React, { useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { soundEngine } from "@/lib/sound";
import { DesktopWindow } from "./DesktopWindow";
import { ArrowRight, Cpu, Activity, Layers, Terminal } from "lucide-react";

export const AboutApp: React.FC = () => {
  const { windows, addToast, setSection } = usePortfolioStore();
  const aboutWindow = windows.about;
  const [showFullBio, setShowFullBio] = useState(false);

  const handleBenchClick = (id: string) => {
    if (soundEngine) soundEngine.playKeyClick(true);
    if (id === "keyboard") {
      addToast("Custom Hardware", "Inspected custom mechanical keyboard build!");
    } else if (id === "rig") {
      addToast("Hardware Debugger", "Inspected 100MHz logic analyzer setup!");
    } else if (id === "synth") {
      addToast("Audio DSP", "Inspected CyberSynth subtractive worklet!");
    }
  };

  return (
    <DesktopWindow windowState={aboutWindow}>
      <div className="space-y-4 font-sans text-xs sm:text-sm">
        {/* Profile Header */}
        <div className="flex items-center gap-3.5 pb-3 border-b border-white/10">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#00f2fe] to-[#4facfe] flex items-center justify-center font-mono font-bold text-black text-sm shadow-[0_0_15px_rgba(0,242,254,0.35)] flex-shrink-0">
            NM
          </div>
          <div>
            <div className="font-mono text-[10px] text-[#00f2fe] uppercase tracking-wider font-bold">
              SYSTEM_USER // PROFILE
            </div>
            <h2 className="font-sans font-bold text-base text-white">
              {PORTFOLIO_DATA.profile.name}
            </h2>
            <p className="font-mono text-[11px] text-[#94a9c9]">
              ELECTRONICS ENGINEER &bull; DEVELOPER &bull; PROBLEM SOLVER
            </p>
          </div>
        </div>

        {/* Core Bio Body */}
        <div className="space-y-2.5 text-[#c8d6e5] leading-relaxed">
          <p>
            I build digital experiences and electronic solutions that make life better. My engineering bridges the gap between bare-metal silicon, real-time FreeRTOS firmware, and reactive distributed platforms.
          </p>

          {showFullBio && (
            <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
              <p>{PORTFOLIO_DATA.profile.bio[1]}</p>
              <div className="border-l-2 border-[#00f2fe] bg-[#00f2fe]/5 px-3 py-1.5 font-mono text-[11px] text-[#00f2fe]">
                {PORTFOLIO_DATA.profile.motto}
              </div>
            </div>
          )}
        </div>

        {/* Structured Spec Grid */}
        <div className="grid grid-cols-2 gap-2 font-mono text-xs bg-white/[0.02] border border-white/10 rounded-lg p-2.5 text-[#c8d6e5]">
          <div><span className="text-[#94a9c9]">Location:</span> India / Remote</div>
          <div><span className="text-[#94a9c9]">Education:</span> B.Tech ECE</div>
          <div><span className="text-[#94a9c9]">Experience:</span> 5+ Years</div>
          <div><span className="text-[#94a9c9]">Focus:</span> Embedded &bull; Web &bull; DSP</div>
        </div>

        {/* Toggle Full Bio Button */}
        <div className="flex justify-between items-center pt-2 font-mono text-xs">
          <button
            onClick={() => setShowFullBio(!showFullBio)}
            className="text-[#00f2fe] hover:underline font-bold flex items-center gap-1"
          >
            <span>&gt; {showFullBio ? "collapse bio" : "view full bio"}</span>
          </button>

          <button
            onClick={() => setSection("skills")}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#00f2fe]/10 border border-[#00f2fe]/40 text-[#00f2fe] hover:bg-[#00f2fe] hover:text-black rounded transition-all font-bold"
          >
            <span>Inspect Tech Stack</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Workbench Discoveries */}
        <div className="pt-2 border-t border-white/10">
          <div className="font-mono text-[10px] text-[#ffb000] font-bold uppercase mb-2 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>WORKBENCH DISCOVERIES (CLICK TO INSPECT)</span>
          </div>

          <div className="grid grid-cols-1 gap-1.5 font-mono text-xs">
            {PORTFOLIO_DATA.profile.benchNotes.map((note) => (
              <div
                key={note.id}
                onClick={() => handleBenchClick(note.id)}
                className="p-2 rounded bg-white/[0.03] border border-white/10 hover:border-[#00f2fe] hover:bg-[#00f2fe]/10 cursor-pointer transition-all flex justify-between items-center"
              >
                <div>
                  <div className="font-bold text-white text-xs">{note.title}</div>
                  <div className="text-[10px] text-[#94a9c9] truncate">{note.desc}</div>
                </div>
                <ArrowRight className="w-3 h-3 text-[#00f2fe] opacity-60" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DesktopWindow>
  );
};
