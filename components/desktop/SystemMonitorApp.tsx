"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePortfolioStore } from "@/lib/store";
import { DesktopWindow } from "./DesktopWindow";
import { Activity, Clock, Cpu, HardDrive } from "lucide-react";

export const SystemMonitorApp: React.FC = () => {
  const { windows } = usePortfolioStore();
  const sysWindow = windows.system;

  const [timeStr, setTimeStr] = useState("00:00:00");
  const [dateStr, setDateStr] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setDateStr(d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Live animated activity graph
    let animId: number;
    const history: number[] = Array(30).fill(20);
    const renderGraph = () => {
      animId = requestAnimationFrame(renderGraph);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Shift data with simulated CPU fluctuation
      if (Math.random() > 0.6) {
        history.shift();
        const nextVal = Math.min(90, Math.max(15, history[history.length - 1] + (Math.random() - 0.48) * 15));
        history.push(nextVal);
      }

      // Draw grid
      ctx.strokeStyle = "rgba(0, 242, 254, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Draw trace line
      ctx.strokeStyle = "#00f2fe";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "#00f2fe";
      ctx.shadowBlur = 4;
      ctx.beginPath();

      const step = w / (history.length - 1);
      history.forEach((val, i) => {
        const y = h - (val / 100) * h;
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * step, y);
      });
      ctx.stroke();
    };

    renderGraph();

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <DesktopWindow windowState={sysWindow} className="font-mono text-xs">
      <div className="flex flex-col justify-between h-full space-y-2.5">
        {/* Clock & Date */}
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-1.5 text-[#ffb000]">
            <Clock className="w-3.5 h-3.5" />
            <span className="font-bold text-sm tracking-wider">{timeStr}</span>
          </div>
          <div className="text-[10px] text-[#94a9c9]">{dateStr}</div>
        </div>

        {/* Live Activity Graph */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-[#94a9c9]">
            <span>ACTIVITY MONITOR</span>
            <span className="text-[#00f2fe]">60 FPS</span>
          </div>
          <canvas
            ref={canvasRef}
            width={240}
            height={36}
            className="w-full h-9 bg-black/50 border border-[#00f2fe]/20 rounded"
          />
        </div>

        {/* System Specs */}
        <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 text-[#c8d6e5]">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3 h-3 text-[#00f2fe]" />
            <span>STM32F4 + x86_64</span>
          </div>
          <div className="flex items-center gap-1.5">
            <HardDrive className="w-3 h-3 text-[#2ecc71]" />
            <span>RAM: 64KB // 32GB</span>
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex justify-between items-center text-[10px] pt-1 border-t border-white/10 text-[#94a9c9]">
          <span>UPTIME: 1,482 DAYS</span>
          <span className="text-[#2ecc71] font-bold">[ONLINE]</span>
        </div>
      </div>
    </DesktopWindow>
  );
};
