"use client";

import React, { useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { PORTFOLIO_DATA } from "@/lib/data";
import { soundEngine } from "@/lib/sound";
import { Mail, Send, Github, Linkedin, Twitter, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export const ContactSection: React.FC = () => {
  const { addToast } = usePortfolioStore();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitted(true);
    if (soundEngine) soundEngine.playKeyClick(true);
    addToast("Message Transmitted", "Dispatched packet over the wire to Nitin!");
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="bg-[#0e1422]/80 border border-[#78b4ff]/25 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl text-left"
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-6 font-mono text-xs">
          <div className="flex items-center gap-2 text-[#00f2fe] font-bold">
            <Mail className="w-4 h-4" />
            <span>CONTACT &amp; REACH OUT // OPEN NOTEBOOK</span>
          </div>
          <div className="text-[#94a9c9]">DIRECT CHANNELS</div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Form */}
          <div className="md:col-span-7 bg-[#111827]/90 border border-white/10 rounded-xl p-5 sm:p-6 shadow-xl relative">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-[#00f2fe] mb-1.5">
                  &gt; YOUR NAME / ORGANIZATION
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alex Morgan"
                  className="w-full bg-black/40 border border-white/15 focus:border-[#00f2fe] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none transition-all font-mono"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-[#00f2fe] mb-1.5">
                  &gt; EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="alex@organization.com"
                  className="w-full bg-black/40 border border-white/15 focus:border-[#00f2fe] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none transition-all font-mono"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-[#00f2fe] mb-1.5">
                  &gt; ENGINEERING INQUIRY / MESSAGE
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Let's build hardware firmware, telemetry systems, or web platforms..."
                  className="w-full bg-black/40 border border-white/15 focus:border-[#00f2fe] rounded-lg px-3.5 py-2.5 text-sm text-white outline-none transition-all font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-[#2ecc71] to-[#00f2fe] text-black font-mono font-bold text-xs sm:text-sm rounded-lg shadow-[0_0_20px_rgba(46,204,113,0.3)] hover:shadow-[0_0_30px_rgba(46,204,113,0.5)] hover:-translate-y-0.5 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Transmit Message Packet</span>
              </button>
            </form>

            {/* Stamp on Success */}
            {isSubmitted && (
              <motion.div
                initial={{ scale: 0.6, opacity: 0, rotate: -5 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                className="mt-4 p-3 border-2 border-dashed border-[#2ecc71] text-[#2ecc71] bg-[#2ecc71]/10 rounded-lg text-center font-mono text-xs font-bold flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>[OK] PACKET TRANSMITTED TO NITIN MISHRA</span>
              </motion.div>
            )}
          </div>

          {/* Right Column: Social Links & Direct Contact */}
          <div className="md:col-span-5 flex flex-col justify-between space-y-4">
            <div className="bg-white/[0.03] border border-white/10 rounded-xl p-5 font-mono text-xs">
              <h4 className="font-bold text-sm text-white mb-2">Technical Collaborations</h4>
              <p className="text-[#94a9c9] font-sans text-xs sm:text-sm leading-relaxed mb-4">
                Available for full-time engineering roles, technical advisory on hardware IoT gateways, and embedded firmware contracts.
              </p>
              <div className="space-y-1.5 text-[#00f2fe]">
                <div>EMAIL: {PORTFOLIO_DATA.profile.email}</div>
                <div className="text-[#ffb000]">LOCATION: {PORTFOLIO_DATA.profile.location}</div>
              </div>
            </div>

            {/* Social Grid */}
            <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
              <a
                href={PORTFOLIO_DATA.profile.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#00f2fe] hover:bg-[#00f2fe]/10 text-white transition-all"
              >
                <Github className="w-4 h-4 text-[#00f2fe]" />
                <span>GitHub</span>
              </a>

              <a
                href={PORTFOLIO_DATA.profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#00f2fe] hover:bg-[#00f2fe]/10 text-white transition-all"
              >
                <Linkedin className="w-4 h-4 text-[#00f2fe]" />
                <span>LinkedIn</span>
              </a>

              <a
                href={PORTFOLIO_DATA.profile.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#00f2fe] hover:bg-[#00f2fe]/10 text-white transition-all"
              >
                <Twitter className="w-4 h-4 text-[#00f2fe]" />
                <span>X (Twitter)</span>
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
