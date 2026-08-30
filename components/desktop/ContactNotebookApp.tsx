"use client";

import React, { useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { soundEngine } from "@/lib/sound";
import { PORTFOLIO_DATA } from "@/lib/data";
import { DesktopWindow } from "./DesktopWindow";
import { Send, CheckCircle2, Github, Linkedin, Twitter, Mail } from "lucide-react";
import { motion } from "framer-motion";

export const ContactNotebookApp: React.FC = () => {
  const { windows, addToast } = usePortfolioStore();
  const contactWindow = windows.contactNotebook;

  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    if (soundEngine) soundEngine.playKeyClick(true);
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      if (soundEngine) soundEngine.playBeep(880, 0.2);
      addToast("Packet Transmitted", `Message received from ${formData.name}!`);
    }, 900);
  };

  return (
    <DesktopWindow windowState={contactWindow}>
      <div className="space-y-4 font-sans text-xs sm:text-sm">
        <div className="border-b border-white/10 pb-2.5 flex items-center justify-between">
          <div className="font-mono text-[10px] text-[#00f2fe] uppercase tracking-wider font-bold">
            NOTEBOOK // DIRECT_DISPATCH
          </div>
          <span className="font-mono text-[10px] text-[#2ecc71] font-bold">[READY]</span>
        </div>

        {isSubmitted ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: -2 }}
            className="py-12 flex flex-col items-center justify-center text-center space-y-3"
          >
            {/* Animated SENT Stamp */}
            <div className="border-4 border-[#2ecc71] text-[#2ecc71] px-6 py-3 rounded-lg font-mono font-bold text-xl uppercase tracking-widest shadow-[0_0_20px_rgba(46,204,113,0.4)]">
              SENT &#10003;
            </div>
            <p className="text-sm text-[#c8d6e5] font-mono">
              Packet queued directly to Nitin&apos;s personal inbox.
            </p>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setFormData({ name: "", email: "", message: "" });
              }}
              className="font-mono text-xs text-[#00f2fe] hover:underline pt-2"
            >
              &gt; Send another message
            </button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 font-mono text-xs">
                <label className="text-[#94a9c9]">TODAY NAME:</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ada Lovelace"
                  className="w-full bg-black/50 border border-white/15 focus:border-[#00f2fe] rounded px-3 py-1.5 text-white outline-none font-mono"
                />
              </div>

              <div className="space-y-1 font-mono text-xs">
                <label className="text-[#94a9c9]">EMAIL ADDRESS:</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="ada@analytical-engine.io"
                  className="w-full bg-black/50 border border-white/15 focus:border-[#00f2fe] rounded px-3 py-1.5 text-white outline-none font-mono"
                />
              </div>
            </div>

            <div className="space-y-1 font-mono text-xs">
              <label className="text-[#94a9c9]">MESSAGE / INQUIRY:</label>
              <textarea
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Let's build an embedded sensor hub, review firmware architecture, or collaborate on systems..."
                className="w-full bg-black/50 border border-white/15 focus:border-[#00f2fe] rounded px-3 py-2 text-white outline-none font-mono resize-none leading-relaxed"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <div className="flex gap-2 text-[#94a9c9]">
                <a
                  href={PORTFOLIO_DATA.profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded hover:text-white hover:bg-white/5"
                  title="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href={PORTFOLIO_DATA.profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded hover:text-white hover:bg-white/5"
                  title="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={PORTFOLIO_DATA.profile.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded hover:text-white hover:bg-white/5"
                  title="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${PORTFOLIO_DATA.profile.email}`}
                  className="p-1.5 rounded hover:text-white hover:bg-white/5"
                  title="Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 bg-[#00f2fe] text-black font-mono font-bold rounded hover:shadow-[0_0_15px_rgba(0,242,254,0.4)] transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? "TRANSMITTING..." : "> SEND MESSAGE"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </DesktopWindow>
  );
};
