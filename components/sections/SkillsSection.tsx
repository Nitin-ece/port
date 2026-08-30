"use client";

import React, { useEffect, useRef } from "react";
import { PORTFOLIO_DATA } from "@/lib/data";
import { Monitor, Cpu, Activity } from "lucide-react";
import { motion } from "framer-motion";

export const SkillsSection: React.FC = () => {
  const canvasLeftRef = useRef<HTMLCanvasElement>(null);
  const canvasRightRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let animId: number;
    let phase = 0;

    const drawOscilloscopes = () => {
      animId = requestAnimationFrame(drawOscilloscopes);
      phase += 0.04;

      // Left Canvas: Software composite sine/square wave
      const cL = canvasLeftRef.current;
      if (cL) {
        const ctxL = cL.getContext("2d");
        if (ctxL) {
          ctxL.clearRect(0, 0, cL.width, cL.height);
          ctxL.strokeStyle = "#00f2fe";
          ctxL.lineWidth = 1.6;
          ctxL.shadowColor = "#00f2fe";
          ctxL.shadowBlur = 6;
          ctxL.beginPath();

          for (let x = 0; x < cL.width; x++) {
            const y = cL.height / 2 + Math.sin(x * 0.05 + phase) * 12 + Math.cos(x * 0.02 - phase) * 5;
            if (x === 0) ctxL.moveTo(x, y);
            else ctxL.lineTo(x, y);
          }
          ctxL.stroke();
        }
      }

      // Right Canvas: Hardware digital PWM pulse wave
      const cR = canvasRightRef.current;
      if (cR) {
        const ctxR = cR.getContext("2d");
        if (ctxR) {
          ctxR.clearRect(0, 0, cR.width, cR.height);
          ctxR.strokeStyle = "#ffb000";
          ctxR.lineWidth = 1.6;
          ctxR.shadowColor = "#ffb000";
          ctxR.shadowBlur = 6;
          ctxR.beginPath();

          for (let x = 0; x < cR.width; x++) {
            const pulse = Math.sin(x * 0.08 + phase) > 0 ? 10 : -10;
            const y = cR.height / 2 + pulse + Math.sin(x * 0.02) * 3;
            if (x === 0) ctxR.moveTo(x, y);
            else ctxR.lineTo(x, y);
          }
          ctxR.stroke();
        }
      }
    };

    drawOscilloscopes();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Monitor 1: Software & Systems */}
        <div className="bg-[#0b101c]/85 border border-[#00f2fe]/40 rounded-2xl p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl">
          <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4 font-mono text-xs">
            <div className="flex items-center gap-2 text-[#00f2fe] font-bold">
              <Monitor className="w-4 h-4" />
              <span>MONITOR_01 // SOFTWARE &amp; SYSTEMS</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#39ff14]">
              <Activity className="w-3.5 h-3.5" />
              <span>[ONLINE 60 FPS]</span>
            </div>
          </div>

          {/* Oscilloscope Canvas */}
          <canvas
            ref={canvasLeftRef}
            width={400}
            height={44}
            className="w-full h-11 bg-black/50 border border-[#00f2fe]/25 rounded-lg mb-4"
          />

          {/* Skills List */}
          <div className="space-y-3 font-mono text-xs">
            {PORTFOLIO_DATA.skills.software.map((skill, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-white font-medium">{skill.name}</span>
                  <span className="text-[#00f2fe] font-bold">{skill.level}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#00f2fe] to-[#4facfe] rounded-full shadow-[0_0_8px_rgba(0,242,254,0.5)] transition-all duration-700"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
                <div className="text-[10px] text-[#94a9c9] truncate">{skill.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Monitor 2: Hardware & Embedded */}
        <div className="bg-[#0b101c]/85 border border-[#ffb000]/40 rounded-2xl p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl">
          <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4 font-mono text-xs">
            <div className="flex items-center gap-2 text-[#ffb000] font-bold">
              <Cpu className="w-4 h-4" />
              <span>MONITOR_02 // HARDWARE &amp; EMBEDDED</span>
            </div>
            <div className="flex items-center gap-1.5 text-[#ffb000]">
              <Activity className="w-3.5 h-3.5" />
              <span>[PROBE ACTIVE]</span>
            </div>
          </div>

          {/* Oscilloscope Canvas */}
          <canvas
            ref={canvasRightRef}
            width={400}
            height={44}
            className="w-full h-11 bg-black/50 border border-[#ffb000]/25 rounded-lg mb-4"
          />

          {/* Skills List */}
          <div className="space-y-3 font-mono text-xs">
            {PORTFOLIO_DATA.skills.hardware.map((skill, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-white font-medium">{skill.name}</span>
                  <span className="text-[#ffb000] font-bold">{skill.level}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ffb000] to-[#fda085] rounded-full shadow-[0_0_8px_rgba(255,176,0,0.5)] transition-all duration-700"
                    style={{ width: `${skill.level}%` }}
                  />
                </div>
                <div className="text-[10px] text-[#94a9c9] truncate">{skill.note}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
