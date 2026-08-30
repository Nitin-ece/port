"use client";

import React from "react";
import { usePortfolioStore, GuiSection } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { DesktopWindow } from "./DesktopWindow";
import { Home, BookOpen, Cpu, FolderGit2, Calendar, Mail } from "lucide-react";

export const NavigationApp: React.FC = () => {
  const { windows, section, setSection } = usePortfolioStore();
  const navWindow = windows.nav;

  const navItems: { id: GuiSection; num: string; label: string; icon: React.ReactNode }[] = [
    { id: "home", num: "01", label: "HOME", icon: <Home className="w-3.5 h-3.5" /> },
    { id: "about", num: "02", label: "ABOUT", icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: "skills", num: "03", label: "SKILLS", icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: "projects", num: "04", label: "PROJECTS", icon: <FolderGit2 className="w-3.5 h-3.5" /> },
    { id: "experience", num: "05", label: "EXPERIENCE", icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: "contact", num: "06", label: "CONTACT", icon: <Mail className="w-3.5 h-3.5" /> },
  ];

  const handleSelect = (sId: GuiSection) => {
    if (soundEngine) soundEngine.playKeyClick(true);
    setSection(sId);
  };

  return (
    <DesktopWindow windowState={navWindow} className="font-silkscreen text-xs">
      <div className="flex flex-col justify-between h-full space-y-3">
        <div className="space-y-1">
          <div className="text-[9px] text-[#94a9c9] uppercase tracking-wider pb-1 mb-1 border-b border-white/10 flex justify-between font-silkscreen">
            <span>INDEX</span>
            <span>DIRECTORY</span>
          </div>

          {navItems.map((item) => {
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-all text-[11px] font-silkscreen text-left group ${
                  isActive
                    ? "bg-[#00f2fe]/25 text-[#00f2fe] border border-[#00f2fe]/50 font-bold shadow-[0_0_12px_rgba(0,242,254,0.3)] backdrop-blur-sm"
                    : "text-[#c8d6e5] hover:bg-white/10 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={isActive ? "text-[#00f2fe]" : "text-[#94a9c9] group-hover:text-white"}>
                    {item.icon}
                  </span>
                  <span>{item.num}. {item.label}</span>
                </div>
                {isActive && <span className="text-[10px] text-[#00f2fe] animate-pulse font-pixel">&gt;</span>}
              </button>
            );
          })}
        </div>

        {/* Bottom OS prompt */}
        <div className="pt-2 border-t border-white/10 text-[10px] text-[#00f2fe] flex items-center gap-1 font-silkscreen">
          <span className="animate-pulse font-pixel text-[8px]">&gt;</span>
          <span className="font-bold tracking-wider">SELECT OPTION</span>
        </div>
      </div>
    </DesktopWindow>
  );
};
