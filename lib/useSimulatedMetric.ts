"use client";

import { useState, useEffect } from "react";

/**
 * Custom hook implementing a gentle random-walk simulated telemetry metric
 * avoiding sharp random jumps to look like real CPU/Memory telemetry.
 */
export function useSimulatedMetric(min: number, max: number, intervalMs: number, initialVal?: number): number {
  const [val, setVal] = useState<number>(initialVal ?? (min + max) / 2);

  useEffect(() => {
    const timer = setInterval(() => {
      setVal((prev) => {
        // Random walk step between -4% and +4% of range
        const stepRange = (max - min) * 0.08;
        const delta = (Math.random() - 0.48) * stepRange;
        const next = prev + delta;
        // Clamp with gentle rubberbanding toward the midpoint if near edges
        if (next < min) return min + Math.random() * (stepRange * 0.5);
        if (next > max) return max - Math.random() * (stepRange * 0.5);
        return Math.round(next * 10) / 10;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [min, max, intervalMs]);

  return val;
}
