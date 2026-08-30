import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nitin Mishra — Electronics Engineer & Full-Stack Developer",
  description: "Dual-interface pixel-art portfolio of Nitin Mishra. Embedded systems, ARM Cortex-M firmware, real-time audio DSP, and reactive web applications.",
  keywords: ["Nitin Mishra", "Electronics Engineer", "Embedded Systems", "Firmware", "STM32", "TypeScript", "Next.js", "Rust", "Web Audio"],
  authors: [{ name: "Nitin Mishra" }],
  openGraph: {
    title: "Nitin Mishra — Electronics Engineer & Full-Stack Developer",
    description: "Dual-interface pixel-art portfolio (CLI + GUI) for electronics engineer & systems developer Nitin Mishra.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#070a0f] text-[#e6f1ff] antialiased select-none">
        {/* CRT Scanline and Vignette Effects */}
        <div className="crt-overlay" />
        <div className="crt-vignette" />
        {children}
      </body>
    </html>
  );
}
