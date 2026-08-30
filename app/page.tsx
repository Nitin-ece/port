"use client";

import React, { useEffect, useState } from "react";
import { usePortfolioStore } from "@/lib/store";
import { BootScreen } from "@/components/BootScreen";
import { CliMode } from "@/components/CliMode";
import { WorldViewport } from "@/components/world/WorldViewport";
import { AnimatePresence } from "framer-motion";

export default function PortfolioPage() {
  const { mode, setMode } = usePortfolioStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, [setMode]);

  if (!mounted) return null;

  return (
    <main className="w-full h-full relative overflow-hidden bg-[#05070c]">
      <AnimatePresence mode="wait">
        {mode === "boot" && <BootScreen key="boot" />}
      </AnimatePresence>

      {mode === "cli" && <CliMode />}
      {mode === "gui" && <WorldViewport />}
    </main>
  );
}
