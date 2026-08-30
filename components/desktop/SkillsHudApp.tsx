"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { DesktopWindow } from "./DesktopWindow";
import { Terminal, Cpu, Activity, Zap } from "lucide-react";

export const SkillsHudApp: React.FC = () => {
  const { windows } = usePortfolioStore();
  const hudWindow = windows.skillsHud;

  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const swCanvasRef = useRef<HTMLCanvasElement>(null);
  const hwCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let animId: number;
    let t = 0;

    const drawOscilloscopes = () => {
      t += 0.04;
      animId = requestAnimationFrame(drawOscilloscopes);

      // Software Scope (Composite Sine / Sinc wave)
      const swCanvas = swCanvasRef.current;
      if (swCanvas) {
        const ctx = swCanvas.getContext("2d");
        if (ctx) {
          const w = swCanvas.width;
          const h = swCanvas.height;
          ctx.clearRect(0, 0, w, h);

          // Grid
          ctx.strokeStyle = "rgba(0, 242, 254, 0.08)";
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
          }
          for (let y = 0; y < h; y += 15) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }

          // Sine trace
          ctx.strokeStyle = "#00f2fe";
          ctx.lineWidth = 1.5;
          ctx.shadowColor = "#00f2fe";
          ctx.shadowBlur = 6;
          ctx.beginPath();
          for (let x = 0; x < w; x++) {
            const freq = activeSkill ? 0.08 : 0.04;
            const amp = activeSkill ? h * 0.35 : h * 0.25;
            const y = h / 2 + Math.sin(x * freq + t) * amp * Math.cos(x * 0.01);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // Hardware Scope (Digital PWM / UART Pulse wave)
      const hwCanvas = hwCanvasRef.current;
      if (hwCanvas) {
        const ctx = hwCanvas.getContext("2d");
        if (ctx) {
          const w = hwCanvas.width;
          const h = hwCanvas.height;
          ctx.clearRect(0, 0, w, h);

          // Grid
          ctx.strokeStyle = "rgba(46, 204, 113, 0.08)";
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
          }

          // Digital Square wave
          ctx.strokeStyle = "#2ecc71";
          ctx.lineWidth = 1.5;
          ctx.shadowColor = "#2ecc71";
          ctx.shadowBlur = 6;
          ctx.beginPath();
          const period = 30;
          for (let x = 0; x < w; x++) {
            const phase = ((x + t * 20) % period) / period;
            const y = phase > 0.5 ? h * 0.25 : h * 0.75;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
    };

    drawOscilloscopes();
    return () => cancelAnimationFrame(animId);
  }, [activeSkill]);

  return (
    <DesktopWindow windowState={hudWindow} className="font-mono text-xs">
      <div className="space-y-4">
        <div className="text-[11px] text-[#94a9c9] flex justify-between border-b border-white/10 pb-2">
          <span className="text-[#00f2fe] font-bold">DUAL MONITOR TELEMETRY // WORKSTATION</span>
          <span className="text-[#ffb000]">SAMPLING: 100MS/s</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Monitor: DEV_ENV.exe */}
          <div className="bg-black/60 border border-[#00f2fe]/30 rounded-lg p-3 space-y-3">
            <div className="flex items-center justify-between border-b border-[#00f2fe]/20 pb-1.5 text-[#00f2fe]">
              <div className="flex items-center gap-1.5 font-bold">
                <Terminal className="w-3.5 h-3.5" />
                <span>DEV_ENV.exe [SOFTWARE &amp; WEB]</span>
              </div>
              <span className="text-[9px] bg-[#00f2fe]/10 px-1.5 py-0.5 rounded">60Hz</span>
            </div>

            {/* Scope canvas */}
            <canvas
              ref={swCanvasRef}
              width={340}
              height={50}
              className="w-full h-12 bg-black/80 rounded border border-[#00f2fe]/20"
            />

            {/* Software skill bars */}
            <div className="space-y-1.5">
              {PORTFOLIO_DATA.skills.software.map((skill) => (
                <div
                  key={skill.name}
                  onMouseEnter={() => setActiveSkill(skill.name)}
                  onMouseLeave={() => setActiveSkill(null)}
                  className="space-y-0.5 group cursor-pointer"
                >
                  <div className="flex justify-between text-[11px]">
                    <span className="text-white group-hover:text-[#00f2fe] font-medium">{skill.name}</span>
                    <span className="text-[#00f2fe]">{skill.level}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00f2fe] to-[#4facfe] rounded transition-all duration-300"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Monitor: CIRCUIT_LAB.exe */}
          <div className="bg-black/60 border border-[#2ecc71]/30 rounded-lg p-3 space-y-3">
            <div className="flex items-center justify-between border-b border-[#2ecc71]/20 pb-1.5 text-[#2ecc71]">
              <div className="flex items-center gap-1.5 font-bold">
                <Cpu className="w-3.5 h-3.5" />
                <span>CIRCUIT_LAB.exe [EMBEDDED &amp; HARDWARE]</span>
              </div>
              <span className="text-[9px] bg-[#2ecc71]/10 px-1.5 py-0.5 rounded">PWM 250kHz</span>
            </div>

            {/* Scope canvas */}
            <canvas
              ref={hwCanvasRef}
              width={340}
              height={50}
              className="w-full h-12 bg-black/80 rounded border border-[#2ecc71]/20"
            />

            {/* Hardware skill bars */}
            <div className="space-y-1.5">
              {PORTFOLIO_DATA.skills.hardware.map((skill) => (
                <div
                  key={skill.name}
                  onMouseEnter={() => setActiveSkill(skill.name)}
                  onMouseLeave={() => setActiveSkill(null)}
                  className="space-y-0.5 group cursor-pointer"
                >
                  <div className="flex justify-between text-[11px]">
                    <span className="text-white group-hover:text-[#2ecc71] font-medium">{skill.name}</span>
                    <span className="text-[#2ecc71]">{skill.level}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#2ecc71] to-[#1abc9c] rounded transition-all duration-300"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DesktopWindow>
  );
};
