/**
 * Unified Command Parser Module — eDEX-UI Modeled CLI & Linux Shell
 * Shared across all terminal tabs and instances.
 *
 * Provides ANSI-formatted outputs for xterm.js rendering and plain-text fallback.
 *
 * NOTE ON DATA SOURCES FOR CONTRIBUTORS:
 * - Real Data: GitHub public API (top repos), navigator.connection (network info),
 *   local system clock (Date), soundEngine audio player state.
 * - Simulated Data: CPU/MEM/Traffic random-walk telemetry (useSimulatedMetric),
 *   static World Map decorative radar ping.
 */

import { PORTFOLIO_DATA, TrackItem } from "./data";
import { soundEngine } from "./sound";
import { GuiSection } from "./store";

// ANSI Color helper codes for xterm.js
export const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  italic: "\x1b[3m",
  underline: "\x1b[4m",
  // Colors
  cyan: "\x1b[36m",
  brightCyan: "\x1b[96m",
  green: "\x1b[32m",
  brightGreen: "\x1b[92m",
  yellow: "\x1b[33m",
  brightYellow: "\x1b[93m",
  red: "\x1b[31m",
  brightRed: "\x1b[91m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  white: "\x1b[37m",
  brightWhite: "\x1b[97m",
  gray: "\x1b[90m",
};

export interface CommandContext {
  setMode?: (mode: "boot" | "cli" | "gui") => void;
  setSection?: (section: GuiSection) => void;
  openWindow?: (id: string) => void;
  openProjectCaseStudy?: (projectId: string) => void;
  addToast?: (title: string, desc: string) => void;
}

export interface ParseResult {
  ansiOutput: string;
  plainOutput: string;
  isError?: boolean;
  clear?: boolean;
  actionTriggered?: string;
}

export function trackToPackageSlug(track: TrackItem): string {
  return track.title
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const KNOWN_COMMANDS = [
  "help",
  "about_me",
  "tech_stack",
  "projects",
  "experience",
  "contact",
  "resume",
  "whoami",
  "neofetch",
  "music",
  "sudo",
  "ls",
  "cat",
  "sl",
  "gui",
  "cli",
  "clear",
  "date",
  "uptime",
  "uname",
  "history",
];

export function parseCommand(rawInput: string, ctx: CommandContext = {}): ParseResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ansiOutput: "", plainOutput: "" };
  }

  const parts = trimmed.split(/\s+/);
  const isSudo = parts[0].toLowerCase() === "sudo";
  const cmdRoot = isSudo ? parts[1]?.toLowerCase() : parts[0]?.toLowerCase();
  const subArgs = isSudo ? parts.slice(2) : parts.slice(1);
  const normalized = trimmed.toLowerCase();

  // 1. Handle DNF Package Manager: `sudo dnf ...` or `dnf ...`
  if (cmdRoot === "dnf" || normalized.startsWith("sudo dnf") || normalized.startsWith("dnf")) {
    return handleDnfCommand(subArgs, normalized, ctx);
  }

  // 2. Direct section navigation
  if (["home", "about", "skills", "projects", "experience", "contact"].includes(cmdRoot)) {
    if (ctx.setSection) ctx.setSection(cmdRoot as GuiSection);
    return {
      ansiOutput: `${ANSI.green}[  OK  ] Navigated to workspace section: ${cmdRoot.toUpperCase()}${ANSI.reset}`,
      plainOutput: `[  OK  ] Navigated to workspace section: ${cmdRoot.toUpperCase()}`,
      actionTriggered: `nav_${cmdRoot}`,
    };
  }

  switch (cmdRoot) {
    // -----------------------------------------------------------------------
    // HELP COMMAND
    // -----------------------------------------------------------------------
    case "help":
    case "man":
      return {
        ansiOutput: `${ANSI.bold}${ANSI.cyan}=== NITIN MISHRA — eDEX-UI TERMINAL MANUAL ===${ANSI.reset}
${ANSI.brightGreen}help${ANSI.reset}                       ${ANSI.gray}→${ANSI.reset} List all available commands with one-line descriptions
${ANSI.brightGreen}about_me${ANSI.reset}                   ${ANSI.gray}→${ANSI.reset} Bio, engineering philosophy & background
${ANSI.brightGreen}tech_stack${ANSI.reset}                 ${ANSI.gray}→${ANSI.reset} Grouped skills (Languages, Frameworks, Hardware, Tools)
${ANSI.brightGreen}projects${ANSI.reset}                   ${ANSI.gray}→${ANSI.reset} List featured projects & one-line hooks
${ANSI.brightGreen}projects <name>${ANSI.reset}            ${ANSI.gray}→${ANSI.reset} Full case study (problem, approach, outcome, links)
${ANSI.brightGreen}experience${ANSI.reset}                 ${ANSI.gray}→${ANSI.reset} Timeline of engineering roles & achievements
${ANSI.brightGreen}contact${ANSI.reset}                    ${ANSI.gray}→${ANSI.reset} Email, GitHub, LinkedIn, X profiles
${ANSI.brightGreen}resume${ANSI.reset}                     ${ANSI.gray}→${ANSI.reset} Trigger download of verified resume.pdf
${ANSI.brightGreen}whoami${ANSI.reset}                     ${ANSI.gray}→${ANSI.reset} Quick identity and role tags
${ANSI.brightGreen}neofetch${ANSI.reset}                   ${ANSI.gray}→${ANSI.reset} ASCII-art system card showing verified skill specs
${ANSI.brightGreen}music${ANSI.reset}                      ${ANSI.gray}→${ANSI.reset} Lo-Fi synth player controls (play|pause|next|list)
${ANSI.brightGreen}sudo dnf music_playlist${ANSI.reset}   ${ANSI.gray}→${ANSI.reset} List audio packages
${ANSI.brightGreen}sudo dnf - <name>${ANSI.reset}         ${ANSI.gray}→${ANSI.reset} Stream specific audio track
${ANSI.brightGreen}sudo dnf install coffee${ANSI.reset}   ${ANSI.gray}→${ANSI.reset} Secret pour-over coffee installer (Easter Egg)
${ANSI.brightGreen}ls${ANSI.reset}                         ${ANSI.gray}→${ANSI.reset} List virtual filesystem files
${ANSI.brightGreen}cat <file>${ANSI.reset}                 ${ANSI.gray}→${ANSI.reset} Read file contents (e.g. 'cat resume.txt')
${ANSI.brightGreen}sl${ANSI.reset}                         ${ANSI.gray}→${ANSI.reset} Classic ASCII steam-train easter egg animation
${ANSI.brightGreen}gui${ANSI.reset}                        ${ANSI.gray}→${ANSI.reset} Navigate to spatial visual desktop mode
${ANSI.brightGreen}clear${ANSI.reset}                      ${ANSI.gray}→${ANSI.reset} Clear active terminal screen buffer`,
        plainOutput: `=== NITIN MISHRA — eDEX-UI TERMINAL MANUAL ===
help                       → List all available commands with one-line descriptions
about_me                   → Bio, engineering philosophy & background
tech_stack                 → Grouped skills (Languages, Frameworks, Hardware, Tools)
projects                   → List featured projects & one-line hooks
projects <name>            → Full case study (problem, approach, outcome, links)
experience                 → Timeline of engineering roles & achievements
contact                    → Email, GitHub, LinkedIn, X profiles
resume                     → Trigger download of verified resume.pdf
whoami                     → Quick identity and role tags
neofetch                   → ASCII-art system card showing verified skill specs
music                      → Lo-Fi synth player controls (play|pause|next|list)
sudo dnf music_playlist   → List audio packages
sudo dnf - <name>         → Stream specific audio track
sudo dnf install coffee   → Secret pour-over coffee installer
ls                         → List virtual filesystem files
cat <file>                 → Read file contents (e.g. 'cat resume.txt')
sl                         → Classic ASCII steam-train easter egg animation
gui                        → Navigate to spatial visual desktop mode
clear                      → Clear active terminal screen buffer`,
      };

    // -----------------------------------------------------------------------
    // ABOUT_ME COMMAND
    // -----------------------------------------------------------------------
    case "about_me":
    case "about":
      return {
        ansiOutput: `${ANSI.bold}${ANSI.cyan}=== ABOUT NITIN MISHRA ===${ANSI.reset}
${PORTFOLIO_DATA.profile.bio.join("\n\n")}

${ANSI.yellow}Motto:${ANSI.reset} "${PORTFOLIO_DATA.profile.motto}"
${ANSI.yellow}Currently Mastering:${ANSI.reset}
${PORTFOLIO_DATA.profile.currentlyLearning.map((item) => `  ${ANSI.cyan}*${ANSI.reset} ${item}`).join("\n")}`,
        plainOutput: `=== ABOUT NITIN MISHRA ===\n${PORTFOLIO_DATA.profile.bio.join("\n\n")}\n\nMotto: "${PORTFOLIO_DATA.profile.motto}"\nCurrently Mastering:\n${PORTFOLIO_DATA.profile.currentlyLearning.map((i) => `  * ${i}`).join("\n")}`,
      };

    // -----------------------------------------------------------------------
    // TECH_STACK COMMAND (Grouped: Languages, Frameworks, Hardware, Tools)
    // -----------------------------------------------------------------------
    case "tech_stack":
    case "skills":
      return {
        ansiOutput: `${ANSI.bold}${ANSI.cyan}=== TECHNICAL STACK & PROFICIENCY ===${ANSI.reset}

${ANSI.bold}${ANSI.brightYellow}[ LANGUAGES & SYSTEMS ]${ANSI.reset}
  ${ANSI.bold}${"C / C++ (C++20)".padEnd(24, " ")}${ANSI.reset} [================] 92% (Firmware, Real-time HAL, DSP)
  ${ANSI.bold}${"TypeScript & JS".padEnd(24, " ")}${ANSI.reset} [================] 95% (Next.js, Node.js, WebSockets)
  ${ANSI.bold}${"Python / AsyncIO".padEnd(24, " ")}${ANSI.reset} [=============== ] 90% (Data pipelines, HIL testing)
  ${ANSI.bold}${"Rust".padEnd(24, " ")}${ANSI.reset} [=============   ] 82% (Embedded HAL, Safe concurrency)

${ANSI.bold}${ANSI.brightCyan}[ HARDWARE & EMBEDDED ]${ANSI.reset}
  ${ANSI.bold}${"STM32 & ARM Cortex-M".padEnd(24, " ")}${ANSI.reset} [================] 94% (Bare-metal registers, DMA, Timers)
  ${ANSI.bold}${"ESP32 & FreeRTOS".padEnd(24, " ")}${ANSI.reset} [================] 92% (Dual-core scheduling, Wi-Fi/BLE)
  ${ANSI.bold}${"Serial (I2C, SPI, CAN)".padEnd(24, " ")}${ANSI.reset} [================] 96% (Bus arbitration, timing constraints)
  ${ANSI.bold}${"KiCad & PCB Layout".padEnd(24, " ")}${ANSI.reset} [==============  ] 88% (4-layer routing, impedance match)

${ANSI.bold}${ANSI.brightGreen}[ FRAMEWORKS & TOOLS ]${ANSI.reset}
  ${ANSI.bold}${"React / Next.js".padEnd(24, " ")}${ANSI.reset} [================] 94% (SSR, Web Audio Worklets, Canvas)
  ${ANSI.bold}${"Docker & Linux Tools".padEnd(24, " ")}${ANSI.reset} [==============  ] 89% (Fedora 40, CI/CD, Containerization)
  ${ANSI.bold}${"PostgreSQL & Redis".padEnd(24, " ")}${ANSI.reset} [=============   ] 85% (Time-series data, caching)
  ${ANSI.bold}${"Oscilloscopes / Logic".padEnd(24, " ")}${ANSI.reset} [=============== ] 90% (100MHz Digital Rig, Glitch capture)`,
        plainOutput: `=== TECHNICAL STACK & PROFICIENCY ===

[ LANGUAGES & SYSTEMS ]
  C / C++ (C++20)          92% (Firmware, Real-time HAL, DSP)
  TypeScript & JS          95% (Next.js, Node.js, WebSockets)
  Python / AsyncIO         90% (Data pipelines, HIL testing)
  Rust                     82% (Embedded HAL, Safe concurrency)

[ HARDWARE & EMBEDDED ]
  STM32 & ARM Cortex-M     94% (Bare-metal registers, DMA, Timers)
  ESP32 & FreeRTOS         92% (Dual-core scheduling, Wi-Fi/BLE)
  Serial (I2C, SPI, CAN)   96% (Bus arbitration, timing constraints)
  KiCad & PCB Layout       88% (4-layer routing, impedance match)

[ FRAMEWORKS & TOOLS ]
  React / Next.js          94% (SSR, Web Audio Worklets, Canvas)
  Docker & Linux Tools     89% (Fedora 40, CI/CD, Containerization)
  PostgreSQL & Redis       85% (Time-series data, caching)
  Oscilloscopes / Logic    90% (100MHz Digital Rig, Glitch capture)`,
      };

    // -----------------------------------------------------------------------
    // PROJECTS COMMAND
    // -----------------------------------------------------------------------
    case "projects":
      if (subArgs.length === 0) {
        const list = PORTFOLIO_DATA.projects.map((p, i) => {
          return `${ANSI.bold}[${i + 1}] ${ANSI.brightCyan}${p.id}${ANSI.reset} :: ${ANSI.bold}${p.title}${ANSI.reset} ${ANSI.gray}[${p.badge}]${ANSI.reset}
    ${ANSI.white}${p.tagline}${ANSI.reset}
    ${ANSI.gray}Tags:${ANSI.reset} ${p.tags.join(", ")} | ${ANSI.yellow}Metrics:${ANSI.reset} ${p.metrics.join(" · ")}`;
        }).join("\n\n");

        return {
          ansiOutput: `${ANSI.bold}${ANSI.cyan}=== FEATURED ENGINEERING CASE STUDIES ===${ANSI.reset}
${ANSI.gray}Tip: Type 'projects <id>' for full case study (e.g. 'projects neural-scope')${ANSI.reset}

${list}`,
          plainOutput: `=== FEATURED ENGINEERING CASE STUDIES ===\n${PORTFOLIO_DATA.projects.map((p, i) => `[${i + 1}] ${p.id} :: ${p.title} [${p.badge}]\n    ${p.tagline}\n    Tags: ${p.tags.join(", ")}`).join("\n\n")}`,
        };
      } else {
        const query = subArgs[0].toLowerCase();
        const p = PORTFOLIO_DATA.projects.find((item) => item.id.toLowerCase() === query || item.title.toLowerCase().includes(query));
        if (p) {
          if (ctx.openProjectCaseStudy) ctx.openProjectCaseStudy(p.id);
          if (ctx.addToast) ctx.addToast("Case Study Inspected", p.title);
          return {
            ansiOutput: `${ANSI.bold}${ANSI.cyan}=== CASE STUDY: ${p.title.toUpperCase()} ===${ANSI.reset}
${ANSI.yellow}Category:${ANSI.reset} ${p.category} | ${ANSI.gray}${p.badge}${ANSI.reset}
${ANSI.white}Overview:${ANSI.reset} ${p.summary}

${ANSI.brightYellow}[ PROBLEM ]${ANSI.reset}
${p.problem}

${ANSI.brightCyan}[ APPROACH ]${ANSI.reset}
${p.approach}

${ANSI.brightGreen}[ OUTCOME ]${ANSI.reset}
${p.outcome}

${ANSI.bold}Key Metrics :${ANSI.reset} ${p.metrics.join("  |  ")}
${ANSI.bold}Technologies:${ANSI.reset} ${p.tags.join(", ")}
${ANSI.bold}Repository  :${ANSI.reset} ${ANSI.cyan}${p.githubUrl}${ANSI.reset}`,
            plainOutput: `=== CASE STUDY: ${p.title.toUpperCase()} ===\nCategory: ${p.category}\nOverview: ${p.summary}\n\n[ PROBLEM ]\n${p.problem}\n\n[ APPROACH ]\n${p.approach}\n\n[ OUTCOME ]\n${p.outcome}\n\nMetrics: ${p.metrics.join(" | ")}\nTech: ${p.tags.join(", ")}\nRepo: ${p.githubUrl}`,
          };
        } else {
          return {
            ansiOutput: `${ANSI.red}Error: Project '${subArgs[0]}' not found.${ANSI.reset} Available: ${PORTFOLIO_DATA.projects.map((item) => item.id).join(", ")}`,
            plainOutput: `Error: Project '${subArgs[0]}' not found. Available: ${PORTFOLIO_DATA.projects.map((item) => item.id).join(", ")}`,
            isError: true,
          };
        }
      }

    // -----------------------------------------------------------------------
    // EXPERIENCE COMMAND
    // -----------------------------------------------------------------------
    case "experience":
      const expList = PORTFOLIO_DATA.experience.map((e) => {
        return `${ANSI.brightYellow}${e.period}${ANSI.reset} — ${ANSI.bold}${e.role}${ANSI.reset} @ ${ANSI.brightCyan}${e.company}${ANSI.reset}
${ANSI.gray}Location: ${e.location}${ANSI.reset}
${e.highlights.map((h) => `  ${ANSI.green}↳${ANSI.reset} ${h}`).join("\n")}
${ANSI.gray}Technologies: ${e.tags.join(", ")}${ANSI.reset}`;
      }).join("\n\n");

      return {
        ansiOutput: `${ANSI.bold}${ANSI.cyan}=== CAREER TIMELINE & ROLES ===${ANSI.reset}

${expList}`,
        plainOutput: `=== CAREER TIMELINE & ROLES ===\n\n${PORTFOLIO_DATA.experience.map((e) => `${e.period} — ${e.role} @ ${e.company}\n${e.highlights.map((h) => `  ↳ ${h}`).join("\n")}`).join("\n\n")}`,
      };

    // -----------------------------------------------------------------------
    // CONTACT COMMAND
    // -----------------------------------------------------------------------
    case "contact":
      return {
        ansiOutput: `${ANSI.bold}${ANSI.cyan}=== CONTACT & REACH OUT ===${ANSI.reset}
${ANSI.bold}Email   :${ANSI.reset} ${ANSI.brightCyan}${PORTFOLIO_DATA.profile.email}${ANSI.reset}
${ANSI.bold}GitHub  :${ANSI.reset} ${PORTFOLIO_DATA.profile.github}
${ANSI.bold}LinkedIn:${ANSI.reset} ${PORTFOLIO_DATA.profile.linkedin}
${ANSI.bold}X       :${ANSI.reset} ${PORTFOLIO_DATA.profile.twitter}
${ANSI.bold}Location:${ANSI.reset} ${PORTFOLIO_DATA.profile.location}

${ANSI.gray}Note: Type '${ANSI.brightGreen}resume${ANSI.gray}' to download the static PDF CV document.${ANSI.reset}`,
        plainOutput: `=== CONTACT & REACH OUT ===\nEmail: ${PORTFOLIO_DATA.profile.email}\nGitHub: ${PORTFOLIO_DATA.profile.github}\nLinkedIn: ${PORTFOLIO_DATA.profile.linkedin}\nX: ${PORTFOLIO_DATA.profile.twitter}\nLocation: ${PORTFOLIO_DATA.profile.location}\nNote: Type 'resume' to download CV.`,
      };

    // -----------------------------------------------------------------------
    // RESUME COMMAND
    // -----------------------------------------------------------------------
    case "resume":
      triggerResumeDownload();
      if (ctx.addToast) ctx.addToast("CV Downloaded", "resume.pdf has been downloaded.");
      return {
        ansiOutput: `${ANSI.bold}${ANSI.green}[  OK  ] Initiated download of static resume.pdf${ANSI.reset}
${ANSI.cyan}=== NITIN MISHRA — CV VERIFICATION ===${ANSI.reset}
Role      : Electronics Engineer · Systems Architect · Full-Stack Developer
Education : B.Tech Electronics & Communication
Experience: 5+ Years (ARM Cortex-M, FreeRTOS, TinyML, TypeScript, Rust)
Contact   : ${PORTFOLIO_DATA.profile.email}`,
        plainOutput: `[ OK ] Initiated download of resume.pdf\nNitin Mishra — Electronics Engineer & Developer`,
      };

    // -----------------------------------------------------------------------
    // WHOAMI COMMAND
    // -----------------------------------------------------------------------
    case "whoami":
      return {
        ansiOutput: `${ANSI.bold}${ANSI.brightCyan}${PORTFOLIO_DATA.profile.name}${ANSI.reset} — ${PORTFOLIO_DATA.profile.roles.join(" · ")}
${ANSI.gray}${PORTFOLIO_DATA.profile.tagline}${ANSI.reset}
${ANSI.green}Status:${ANSI.reset} ${PORTFOLIO_DATA.profile.status}`,
        plainOutput: `${PORTFOLIO_DATA.profile.name} — ${PORTFOLIO_DATA.profile.roles.join(" · ")}\n${PORTFOLIO_DATA.profile.tagline}\nStatus: ${PORTFOLIO_DATA.profile.status}`,
      };

    // -----------------------------------------------------------------------
    // NEOFETCH COMMAND
    // -----------------------------------------------------------------------
    case "neofetch":
    case "fastfetch":
      return {
        ansiOutput: `${ANSI.cyan}${PORTFOLIO_DATA.neofetch}${ANSI.reset}`,
        plainOutput: PORTFOLIO_DATA.neofetch,
      };

    // -----------------------------------------------------------------------
    // MUSIC COMMAND
    // -----------------------------------------------------------------------
    case "music":
      return handleMusicDirect(subArgs, ctx);

    // -----------------------------------------------------------------------
    // LS COMMAND
    // -----------------------------------------------------------------------
    case "ls":
    case "dir":
      return {
        ansiOutput: `${ANSI.brightCyan}about_me.txt${ANSI.reset}   ${ANSI.brightYellow}tech_stack.json${ANSI.reset}   ${ANSI.brightCyan}projects/${ANSI.reset}   ${ANSI.white}experience.log${ANSI.reset}   ${ANSI.brightGreen}resume.pdf${ANSI.reset}   ${ANSI.white}contact.card${ANSI.reset}   ${ANSI.magenta}lofi_playlist.m3u8${ANSI.reset}`,
        plainOutput: "about_me.txt   tech_stack.json   projects/   experience.log   resume.pdf   contact.card   lofi_playlist.m3u8",
      };

    // -----------------------------------------------------------------------
    // CAT COMMAND
    // -----------------------------------------------------------------------
    case "cat":
      const targetFile = subArgs[0]?.toLowerCase();
      if (!targetFile) {
        return {
          ansiOutput: `${ANSI.red}cat: missing file operand. Try 'cat resume.txt' or 'cat about_me.txt'${ANSI.reset}`,
          plainOutput: "cat: missing file operand. Try 'cat resume.txt' or 'cat about_me.txt'",
          isError: true,
        };
      }
      if (targetFile.includes("resume")) {
        triggerResumeDownload();
        return {
          ansiOutput: `${ANSI.green}[  OK  ] Downloaded resume.pdf.${ANSI.reset}
${ANSI.cyan}=== NITIN MISHRA — CV SUMMARY ===${ANSI.reset}
Role: Electronics Engineer · Systems Architect · Full-Stack Developer
Contact: ${PORTFOLIO_DATA.profile.email}`,
          plainOutput: "Triggered resume download.",
        };
      }
      if (targetFile.includes("about")) {
        return {
          ansiOutput: `${ANSI.cyan}${PORTFOLIO_DATA.profile.bio.join("\n\n")}${ANSI.reset}`,
          plainOutput: PORTFOLIO_DATA.profile.bio.join("\n\n"),
        };
      }
      if (targetFile.includes("contact")) {
        return parseCommand("contact", ctx);
      }
      return {
        ansiOutput: `${ANSI.gray}[READING ${targetFile}]: 0x4E 0x49 0x54 0x49 0x4E (raw silicon binary blob)${ANSI.reset}`,
        plainOutput: `[READING ${targetFile}]: 0x4E 0x49 0x54 0x49 0x4E (raw silicon binary blob)`,
      };

    // -----------------------------------------------------------------------
    // SL (STEAM LOCOMOTIVE EASTER EGG)
    // -----------------------------------------------------------------------
    case "sl":
      if (ctx.addToast) ctx.addToast("Steam Locomotive", "Choo Choo! Ran classic 'sl' animation.");
      return {
        ansiOutput: `${ANSI.yellow}     ====        ________                ___________ 
 _D _|  |_ ______|_  __   |_ |---|______|  FEDORA40 |
|   |____| |   | | |__| |___| |   |  __  |__________|_
|.-'--'--'-|   '-'       '-'  '-'--'--'-'  (@@) (@@)  ${ANSI.reset}`,
        plainOutput: `     ====        ________                ___________ \n _D _|  |_ ______|_  __   |_ |---|______|  FEDORA40 |\n|   |____| |   | | |__| |___| |   |  __  |__________|\n|.-'--'--'-|   '-'       '-'  '-'--'--'-'  (@@) (@@) `,
      };

    // -----------------------------------------------------------------------
    // MODE SWITCHERS & MISC
    // -----------------------------------------------------------------------
    case "gui":
      if (ctx.setMode) ctx.setMode("gui");
      if (ctx.addToast) ctx.addToast("GUI Mode Activated", "Transitioning to visual desktop room...");
      return {
        ansiOutput: `${ANSI.green}[  OK  ] Initializing graphics subsystem on tty1... Transitioning to GUI Mode.${ANSI.reset}`,
        plainOutput: "[ OK ] Transitioning to GUI Mode.",
        actionTriggered: "switch_gui",
      };

    case "cli":
      if (ctx.setMode) ctx.setMode("cli");
      return {
        ansiOutput: `${ANSI.green}[  OK  ] Already in Fullscreen eDEX-UI CLI Mode.${ANSI.reset}`,
        plainOutput: "[ OK ] Already in CLI Mode.",
      };

    case "clear":
      return { ansiOutput: "", plainOutput: "", clear: true };

    case "date":
    case "time":
      return {
        ansiOutput: `${ANSI.cyan}System Clock:${ANSI.reset} ${new Date().toString()}`,
        plainOutput: `System Clock: ${new Date().toString()}`,
      };

    case "uptime":
      return {
        ansiOutput: `${ANSI.green}up 1,482 days, 14:28, 1 user, load average: 0.08, 0.04, 0.01 (Fedora Workstation / 100% Coffee-Powered)${ANSI.reset}`,
        plainOutput: "up 1,482 days, 14:28, 1 user, load average: 0.08, 0.04, 0.01 (Fedora Workstation)",
      };

    case "uname":
      return {
        ansiOutput: `${ANSI.gray}Linux fedora-workstation 6.8.9-300.fc40.x86_64 #1 SMP PREEMPT_DYNAMIC Fri Jun 14 2026 x86_64 GNU/Linux${ANSI.reset}`,
        plainOutput: "Linux fedora-workstation 6.8.9-300.fc40.x86_64 #1 SMP PREEMPT_DYNAMIC Fri Jun 14 2026 x86_64 GNU/Linux",
      };

    default:
      const suggestion = findClosestCommand(cmdRoot, KNOWN_COMMANDS);
      return {
        ansiOutput: `${ANSI.red}bash: ${trimmed}: command not found...${ANSI.reset}${
          suggestion ? `\n${ANSI.gray}Did you mean:${ANSI.reset} '${ANSI.brightCyan}${suggestion}${ANSI.reset}' ?` : `\n${ANSI.gray}Type '${ANSI.brightGreen}help${ANSI.gray}' for a list of valid commands.${ANSI.reset}`
        }`,
        plainOutput: `bash: ${trimmed}: command not found...${suggestion ? ` Did you mean: '${suggestion}' ?` : " Type 'help' for command list."}`,
        isError: true,
      };
  }
}

// ---------------------------------------------------------------------------
// FEDORA DNF PACKAGE MANAGER PROCESSOR
// ---------------------------------------------------------------------------
function handleDnfCommand(subArgs: string[], rawNormalized: string, ctx: CommandContext): ParseResult {
  // Check `sudo dnf - <music name>` or `sudo dnf - <track number>`
  const minusMatch = rawNormalized.match(/(?:sudo\s+)?dnf\s+-\s*(.+)/);
  if (minusMatch) {
    const query = minusMatch[1].trim();
    return playMusicByQuery(query, ctx);
  }

  let action = subArgs[0]?.toLowerCase() || "";
  let target = subArgs[1]?.toLowerCase() || "";

  // Support shortcut syntax like `sudo dnf about`
  if (["home", "about", "contact", "skills", "projects", "experience", "resume", "music_playlist", "music-playlist", "music_list", "playlist", "gui", "cli", "coffee"].includes(action)) {
    target = action;
    action = "install";
  }

  // Handle music playlist
  if (
    target.includes("music_playlist") ||
    target.includes("music-playlist") ||
    target.includes("music_list") ||
    target.includes("playlist") ||
    rawNormalized.includes("music_playlist") ||
    rawNormalized.includes("muci_playlist")
  ) {
    return generateMusicPlaylistDnf();
  }

  // Check matching track names directly
  const allTracks = PORTFOLIO_DATA.musicTracks;
  const matchedTrack = allTracks.find((t, idx) => {
    const slug = trackToPackageSlug(t);
    return slug.includes(target) || target.includes(slug) || target === (idx + 1).toString();
  });

  if (matchedTrack) {
    const trackIdx = allTracks.indexOf(matchedTrack);
    return playMusicByIndex(trackIdx, ctx);
  }

  if (target === "home") {
    if (ctx.setSection) ctx.setSection("home");
    if (ctx.openWindow) ctx.openWindow("about");
    if (ctx.addToast) ctx.addToast("Fedora Workstation", "Navigated to Home desktop.");
    return {
      ansiOutput: `${renderDnfTransaction("fedora-workstation-home", "4.19-1.fc40", "280 kB")}
${ANSI.green}[  OK  ] Launched Nitin Mishra's Workstation Home workspace.${ANSI.reset}`,
      plainOutput: "[ OK ] Launched Workstation Home workspace.",
      actionTriggered: "nav_home",
    };
  }

  if (target === "about") {
    if (ctx.setSection) ctx.setSection("about");
    if (ctx.openWindow) ctx.openWindow("about");
    if (ctx.addToast) ctx.addToast("Package Installed", "nitin-about-profile-4.19.fc40");
    return {
      ansiOutput: `${renderDnfTransaction("nitin-about-profile", "4.19-1.fc40", "420 kB")}
${ANSI.bold}${ANSI.cyan}=== ABOUT NITIN MISHRA ===${ANSI.reset}
${PORTFOLIO_DATA.profile.bio.join("\n\n")}`,
      plainOutput: `=== ABOUT NITIN MISHRA ===\n${PORTFOLIO_DATA.profile.bio.join("\n\n")}`,
      actionTriggered: "nav_about",
    };
  }

  if (target === "contact") {
    if (ctx.setSection) ctx.setSection("contact");
    if (ctx.openWindow) ctx.openWindow("contactNotebook");
    return {
      ansiOutput: `${renderDnfTransaction("nitin-contact-gateway", "1.0.4-fc40", "150 kB")}
${ANSI.bold}${ANSI.cyan}=== CONTACT CHANNELS ===${ANSI.reset}
Email   : ${PORTFOLIO_DATA.profile.email}
GitHub  : ${PORTFOLIO_DATA.profile.github}
LinkedIn: ${PORTFOLIO_DATA.profile.linkedin}`,
      plainOutput: `=== CONTACT ===\nEmail: ${PORTFOLIO_DATA.profile.email}`,
      actionTriggered: "nav_contact",
    };
  }

  if (target === "skills" || target === "tech_stack") {
    if (ctx.setSection) ctx.setSection("skills");
    if (ctx.openWindow) ctx.openWindow("skillsHud");
    return {
      ansiOutput: `${renderDnfTransaction("nitin-embedded-stack", "2.4.0-fc40", "860 kB")}
${ANSI.bold}${ANSI.cyan}=== DEPLOYED COMPILERS & HARDWARE TOOLCHAINS ===${ANSI.reset}`,
      plainOutput: "Deployed toolchains.",
      actionTriggered: "nav_skills",
    };
  }

  if (target === "projects") {
    if (ctx.setSection) ctx.setSection("projects");
    return parseCommand("projects", ctx);
  }

  if (target === "experience") {
    if (ctx.setSection) ctx.setSection("experience");
    if (ctx.openWindow) ctx.openWindow("experienceTimeline");
    return parseCommand("experience", ctx);
  }

  if (target === "resume") {
    return parseCommand("resume", ctx);
  }

  if (target === "coffee") {
    if (ctx.addToast) ctx.addToast("Caffeine Injected", "Brewing single-origin pour-over.");
    return {
      ansiOutput: `${renderDnfTransaction("ethiopian-pour-over-roast", "93C-fc40", "350 ml")}
${ANSI.yellow}[BREWING SINGLE-ORIGIN ETHIOPIAN POUR-OVER...]${ANSI.reset}
Temp: 93.5°C | Ratio: 1:16 | Grind: Medium-Fine | Flow: 3.2 ml/s
${ANSI.green}[  OK  ] Pour-over complete! Developer stamina and debugging focus +100%.${ANSI.reset}`,
      plainOutput: "[ OK ] Pour-over coffee brewed! Developer stamina +100%.",
    };
  }

  return {
    ansiOutput: `${ANSI.cyan}Fedora DNF Package Manager 4.19 (Workstation Edition)${ANSI.reset}
${ANSI.gray}Available targets: sudo dnf home, sudo dnf about, sudo dnf contact, sudo dnf music_playlist, sudo dnf - <music>${ANSI.reset}`,
    plainOutput: "Fedora DNF Package Manager 4.19",
  };
}

function renderDnfTransaction(pkgName: string, version: string, size: string): string {
  const dateStr = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  return `${ANSI.gray}Last metadata expiration check: 0:00:18 ago on ${dateStr}.${ANSI.reset}
${ANSI.gray}Dependencies resolved.${ANSI.reset}
${ANSI.cyan}================================================================================${ANSI.reset}
 ${ANSI.bold}Package${ANSI.reset}               ${ANSI.bold}Architecture${ANSI.reset}     ${ANSI.bold}Version${ANSI.reset}           ${ANSI.bold}Repository${ANSI.reset}       ${ANSI.bold}Size${ANSI.reset}
${ANSI.cyan}================================================================================${ANSI.reset}
Installing:
 ${ANSI.brightCyan}${pkgName.padEnd(21, " ")}${ANSI.reset} x86_64           ${version.padEnd(17, " ")} @fedora          ${size}

Transaction Summary: Install 1 Package (Total: ${size})
${ANSI.green}[  OK  ] Installed: ${pkgName}-${version}.x86_64 — Complete!${ANSI.reset}`;
}

function generateMusicPlaylistDnf(): ParseResult {
  const currentIdx = soundEngine?.currentTrackIndex ?? 0;
  const isPlaying = soundEngine?.isPlaying ?? false;

  const lines = PORTFOLIO_DATA.musicTracks.map((t, idx) => {
    const slug = trackToPackageSlug(t);
    const numStr = `[${idx + 1}]`;
    const isCurrent = idx === currentIdx;
    const status = isCurrent && isPlaying ? `${ANSI.green}PLAYING [>]${ANSI.reset}` : isCurrent ? `${ANSI.yellow}PAUSED [||]${ANSI.reset}` : `${ANSI.gray}AVAILABLE${ANSI.reset}`;
    return ` ${ANSI.cyan}${numStr.padEnd(5, " ")}${ANSI.reset} ${ANSI.white}${slug.padEnd(30, " ")}${ANSI.reset} ${ANSI.yellow}${t.genre.padEnd(20, " ")}${ANSI.reset} ${status}`;
  });

  return {
    ansiOutput: `${ANSI.bold}${ANSI.cyan}=== FEDORA AUDIO REPOSITORY // LO-FI & SYNTHESIZER STREAM ===${ANSI.reset}
${ANSI.cyan}================================================================================${ANSI.reset}
 ${ANSI.bold}ID    Package / Track Name           Genre                Status${ANSI.reset}
${ANSI.cyan}================================================================================${ANSI.reset}
${lines.join("\n")}
${ANSI.cyan}================================================================================${ANSI.reset}
${ANSI.brightYellow}To select and play a track, run any of:${ANSI.reset}
  ${ANSI.brightCyan}sudo dnf - midnight-coffee-and-solder${ANSI.reset}
  ${ANSI.brightCyan}sudo dnf - 1${ANSI.reset}
  ${ANSI.brightCyan}sudo dnf - snowy-window-oscilloscope${ANSI.reset}
  ${ANSI.brightCyan}sudo dnf - 2${ANSI.reset}`,
    plainOutput: `=== LO-FI SOUNDTRACK PLAYLIST ===\n${PORTFOLIO_DATA.musicTracks.map((t, i) => `[${i + 1}] ${trackToPackageSlug(t)} (${t.genre})`).join("\n")}`,
  };
}

function playMusicByQuery(query: string, ctx: CommandContext): ParseResult {
  const clean = query.toLowerCase().replace(/^[-_\s]+/, "").trim();
  const allTracks = PORTFOLIO_DATA.musicTracks;

  const num = parseInt(clean, 10);
  if (!isNaN(num) && num >= 1 && num <= allTracks.length) {
    return playMusicByIndex(num - 1, ctx);
  }

  const idx = allTracks.findIndex((t) => {
    const slug = trackToPackageSlug(t);
    return slug.includes(clean) || clean.includes(slug) || t.title.toLowerCase().includes(clean);
  });

  if (idx !== -1) {
    return playMusicByIndex(idx, ctx);
  }

  return {
    ansiOutput: `${ANSI.red}Track '${query}' not found in audio repository.${ANSI.reset}\nType '${ANSI.brightCyan}sudo dnf music_playlist${ANSI.reset}' to view all tracks.`,
    plainOutput: `Track '${query}' not found.`,
    isError: true,
  };
}

function playMusicByIndex(index: number, ctx: CommandContext): ParseResult {
  if (soundEngine) {
    soundEngine.unlock();
    soundEngine.selectTrack(index);
    soundEngine.play();
  }

  const track = PORTFOLIO_DATA.musicTracks[index] || PORTFOLIO_DATA.musicTracks[0];
  const slug = trackToPackageSlug(track);
  if (ctx.addToast) ctx.addToast("Music Synthesizer", `Playing [${index + 1}] ${track.title}`);

  return {
    ansiOutput: `${ANSI.green}[  OK  ] PipeWire Audio Server: Loaded stream '${slug}.flac'${ANSI.reset}
${ANSI.brightCyan}[ >>>  ] DSP Synthesizer: Playing track [${index + 1}] "${track.title}"${ANSI.reset}
${ANSI.gray}Genre: ${track.genre} | BPM: ${track.bpm} | Status: ACTIVE${ANSI.reset}`,
    plainOutput: `[ OK ] Playing track [${index + 1}] "${track.title}"`,
    actionTriggered: `music_${index}`,
  };
}

function handleMusicDirect(subArgs: string[], ctx: CommandContext): ParseResult {
  const action = subArgs[0]?.toLowerCase();
  if (!action || action === "status") {
    const track = soundEngine?.getCurrentTrack() || PORTFOLIO_DATA.musicTracks[0];
    return {
      ansiOutput: `${ANSI.cyan}[NOW PLAYING]${ANSI.reset} ${ANSI.bold}${track.title}${ANSI.reset} (${track.genre})
${ANSI.yellow}Status:${ANSI.reset} ${soundEngine?.isPlaying ? `${ANSI.green}PLAYING [>]${ANSI.reset}` : `${ANSI.yellow}PAUSED [||]${ANSI.reset}`}
${ANSI.gray}Usage: music [play|pause|next|prev|list|mute] or 'sudo dnf music_playlist'${ANSI.reset}`,
      plainOutput: `[NOW PLAYING] ${track.title} (${track.genre}) - Status: ${soundEngine?.isPlaying ? "PLAYING" : "PAUSED"}`,
    };
  }

  if (action === "play") {
    soundEngine?.unlock();
    soundEngine?.play();
    return {
      ansiOutput: `${ANSI.green}[  OK  ] Resumed ambient Lo-Fi stream.${ANSI.reset}`,
      plainOutput: "[ OK ] Resumed ambient Lo-Fi stream.",
    };
  }
  if (action === "pause") {
    soundEngine?.pause();
    return {
      ansiOutput: `${ANSI.yellow}[  OK  ] Paused audio stream.${ANSI.reset}`,
      plainOutput: "[ OK ] Paused audio stream.",
    };
  }
  if (action === "next") {
    const t = soundEngine?.nextTrack();
    if (ctx.addToast) ctx.addToast("Track Switched", t?.title || "");
    return {
      ansiOutput: `${ANSI.green}[  OK  ] Switched to next track: ${t?.title}${ANSI.reset}`,
      plainOutput: `[ OK ] Switched to next track: ${t?.title}`,
    };
  }
  if (action === "prev") {
    const t = soundEngine?.prevTrack();
    if (ctx.addToast) ctx.addToast("Track Switched", t?.title || "");
    return {
      ansiOutput: `${ANSI.green}[  OK  ] Switched to previous track: ${t?.title}${ANSI.reset}`,
      plainOutput: `[ OK ] Switched to previous track: ${t?.title}`,
    };
  }
  if (action === "list" || action === "playlist") {
    return generateMusicPlaylistDnf();
  }
  if (action === "mute") {
    const isMuted = soundEngine?.toggleMute();
    return {
      ansiOutput: `${ANSI.cyan}Audio output is now ${isMuted ? `${ANSI.red}MUTED [OFF]${ANSI.reset}` : `${ANSI.green}UNMUTED [ON]${ANSI.reset}`}`,
      plainOutput: `Audio output is now ${isMuted ? "MUTED" : "UNMUTED"}`,
    };
  }

  return playMusicByQuery(action, ctx);
}

function triggerResumeDownload() {
  if (typeof window === "undefined") return;
  const link = document.createElement("a");
  link.href = "/resume.pdf";
  link.download = "Nitin_Mishra_Resume.pdf";
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function findClosestCommand(input: string, candidates: string[]): string | null {
  let closest = "";
  let minDistance = Infinity;

  for (const c of candidates) {
    const dist = levenshtein(input, c);
    if (dist < minDistance && dist <= 3) {
      minDistance = dist;
      closest = c;
    }
  }

  return closest || null;
}

function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}
