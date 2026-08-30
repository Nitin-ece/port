"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { usePortfolioStore, WindowState } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { motion } from "framer-motion";

interface DesktopWindowProps {
  windowState: WindowState;
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
}

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  windowState,
  children,
  className = "",
  onClose,
}) => {
  const {
    activeWindowId,
    focusWindow,
    moveWindow,
    toggleMinimizeWindow,
    toggleMaximizeWindow,
    closeWindow,
  } = usePortfolioStore();

  const isFocused = activeWindowId === windowState.id;
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, winX: 0, winY: 0 });

  const handleMouseDownTitle = useCallback(
    (e: React.MouseEvent) => {
      if (windowState.maximized) return;
      // Only drag with left mouse button and not on buttons
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest("button")) return;

      isDraggingRef.current = true;
      setIsDragging(true);
      focusWindow(windowState.id);
      if (soundEngine) soundEngine.playKeyClick();

      dragStartRef.current = {
        mouseX: e.clientX,
        mouseY: e.clientY,
        winX: windowState.x,
        winY: windowState.y,
      };

      let rafId: number;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        if (!isDraggingRef.current) return;

        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const deltaX = moveEvent.clientX - dragStartRef.current.mouseX;
          const deltaY = moveEvent.clientY - dragStartRef.current.mouseY;

          const screenW = typeof window !== "undefined" ? window.innerWidth : 1920;
          const screenH = typeof window !== "undefined" ? window.innerHeight : 1080;

          const newX = Math.max(12, Math.min(screenW - Math.min(windowState.width, 300), dragStartRef.current.winX + deltaX));
          const newY = Math.max(56, Math.min(screenH - 70, dragStartRef.current.winY + deltaY));

          moveWindow(windowState.id, newX, newY);
        });
      };

      const handleMouseUp = () => {
        isDraggingRef.current = false;
        setIsDragging(false);
        cancelAnimationFrame(rafId);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };

      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      window.addEventListener("mouseup", handleMouseUp);
    },
    [windowState.maximized, windowState.id, windowState.x, windowState.y, windowState.width, focusWindow, moveWindow]
  );

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundEngine) soundEngine.playKeyClick(true);
    if (onClose) onClose();
    else closeWindow(windowState.id);
  };

  const handleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundEngine) soundEngine.playKeyClick();
    toggleMinimizeWindow(windowState.id);
  };

  const handleMaximize = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundEngine) soundEngine.playKeyClick();
    toggleMaximizeWindow(windowState.id);
  };

  if (!windowState.visible) return null;

  return (
    <motion.div
      ref={windowRef}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{
        opacity: 1,
        scale: 1,
        x: windowState.maximized ? 12 : windowState.x,
        top: windowState.maximized ? 56 : windowState.y,
        width: windowState.maximized ? "calc(100vw - 24px)" : windowState.width,
        height: windowState.minimized ? "auto" : windowState.maximized ? "calc(100vh - 68px)" : windowState.height,
        zIndex: windowState.zIndex,
      }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={
        isDragging
          ? { duration: 0 } // Zero-lag instantaneous movement during dragging!
          : { duration: 0.2, ease: "easeOut" }
      }
      onClick={() => focusWindow(windowState.id)}
      style={{
        position: "fixed",
        left: 0,
        willChange: isDragging ? "transform, top, left" : "auto",
      }}
      className={`bg-[#050c18]/60 border ${
        isDragging
          ? "border-[#00f2fe] shadow-[0_0_30px_rgba(0,242,254,0.45),0_20px_60px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.2)] ring-1 ring-[#00f2fe]/60"
          : isFocused
          ? "border-[#00f2fe]/70 shadow-[0_0_24px_rgba(0,242,254,0.25),0_18px_50px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.15)]"
          : "border-[#78b4ff]/30 shadow-[0_12px_36px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.08)]"
      } rounded-lg flex flex-col overflow-hidden backdrop-blur-xl saturate-150 transition-colors select-none ${className}`}
    >
      {/* Pixel Retro OS Titlebar */}
      <div
        onMouseDown={handleMouseDownTitle}
        className={`h-7 px-2.5 flex items-center justify-between border-b ${
          isDragging || isFocused
            ? "bg-[#00f2fe]/20 border-[#00f2fe]/50 text-[#00f2fe]"
            : "bg-white/[0.06] border-white/15 text-[#94a9c9]"
        } font-pixel text-[10px] ${isDragging ? "cursor-grabbing" : "cursor-grab"} select-none`}
      >
        {/* Title */}
        <div className="flex items-center gap-2 truncate font-bold tracking-tight">
          <span className="text-[#00f2fe] text-[8px] font-pixel bg-[#00f2fe]/25 px-1 py-0.5 rounded border border-[#00f2fe]/50">
            FC40
          </span>
          <span className="opacity-60">//</span>
          <span className="truncate font-silkscreen font-bold text-xs text-white">{windowState.title}</span>
        </div>

        {/* Window Controls: _ □ × */}
        <div className="flex items-center gap-1.5 text-[10px] font-pixel">
          <button
            onClick={handleMinimize}
            className="w-4 h-4 rounded flex items-center justify-center hover:bg-white/20 hover:text-white transition-colors"
            title="Minimize"
          >
            _
          </button>
          <button
            onClick={handleMaximize}
            className="w-4 h-4 rounded flex items-center justify-center hover:bg-white/20 hover:text-white transition-colors"
            title={windowState.maximized ? "Restore" : "Maximize"}
          >
            □
          </button>
          {windowState.closable !== false && (
            <button
              onClick={handleClose}
              className="w-4 h-4 rounded flex items-center justify-center hover:bg-[#ff5f56]/40 hover:text-[#ff5f56] transition-colors font-bold"
              title="Close"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Window Body */}
      {!windowState.minimized && (
        <div className="flex-1 overflow-y-auto p-3 text-xs sm:text-sm text-[#e6f1ff] select-text">
          {children}
        </div>
      )}
    </motion.div>
  );
};
