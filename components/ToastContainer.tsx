"use client";

import React from "react";
import { usePortfolioStore } from "@/lib/store";
import { Award, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = usePortfolioStore();

  return (
    <div className="fixed top-5 right-5 z-[9990] flex flex-col gap-2.5 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-auto flex items-start gap-3 bg-[#0d131f]/95 border border-[#ffb000]/50 shadow-[0_0_20px_rgba(255,176,0,0.25)] rounded-lg p-3.5 max-w-sm backdrop-blur-md text-[#e6f1ff]"
          >
            <div className="p-1.5 bg-[#ffb000]/15 rounded text-[#ffb000] mt-0.5">
              <Award className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-mono text-xs font-bold text-[#ffb000] uppercase tracking-wider">
                [ACHIEVEMENT UNLOCKED]
              </div>
              <div className="font-sans text-sm font-semibold text-white mt-0.5">
                {toast.title}
              </div>
              <div className="font-mono text-xs text-[#94a9c9] mt-0.5">
                {toast.desc}
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#94a9c9] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
