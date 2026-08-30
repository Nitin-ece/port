/**
 * Unified Fedora Terminal Engine — Nitin Mishra Portfolio
 * Shared parser for Full-Screen CLI Mode and Floating GUI Terminal Window
 * Full Fedora DNF support: 'sudo dnf home', 'sudo dnf about', 'sudo dnf contact', 'sudo dnf music_playlist', 'sudo dnf - <music>'
 */

class PortfolioTerminal {
  constructor(containerId, inputId, isFloating = false) {
    this.container = document.getElementById(containerId);
    this.input = document.getElementById(inputId);
    this.isFloating = isFloating;
    this.history = [];
    this.historyIndex = -1;
    this.currentTheme = "green";

    this.commands = [
      "help",
      "about_me",
      "tech_stack",
      "projects",
      "experience",
      "contact",
      "resume",
      "whoami",
      "neofetch",
      "uname",
      "music",
      "gui",
      "cli",
      "clear",
      "theme",
      "sl",
      "sudo",
      "dnf",
      "ls",
      "cat",
      "date",
      "uptime",
      "history"
    ];

    this.initEvents();
  }

  initEvents() {
    if (!this.input) return;

    this.input.addEventListener("keydown", (e) => {
      if (window.soundEngine) {
        window.soundEngine.playKeyClick(e.key === "Enter" || e.key === "Tab");
      }

      if (e.key === "Enter") {
        const raw = this.input.value.trim();
        if (raw) {
          this.history.push(raw);
          this.historyIndex = this.history.length;
          this.execute(raw);
          this.input.value = "";
        } else {
          this.printPrompt("");
        }
        this.scrollToBottom();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (this.historyIndex > 0) {
          this.historyIndex--;
          this.input.value = this.history[this.historyIndex] || "";
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (this.historyIndex < this.history.length - 1) {
          this.historyIndex++;
          this.input.value = this.history[this.historyIndex] || "";
        } else {
          this.historyIndex = this.history.length;
          this.input.value = "";
        }
      } else if (e.key === "Tab") {
        e.preventDefault();
        this.handleTabComplete();
      }
    });

    if (this.container) {
      this.container.addEventListener("click", () => {
        if (this.input) this.input.focus();
      });
    }
  }

  handleTabComplete() {
    const val = this.input.value.trim();
    if (!val) return;

    const fedoraDnfCmds = [
      "sudo dnf home",
      "sudo dnf about",
      "sudo dnf contact",
      "sudo dnf skills",
      "sudo dnf projects",
      "sudo dnf experience",
      "sudo dnf resume",
      "sudo dnf music_playlist",
      "sudo dnf install coffee",
      "sudo dnf - midnight-coffee-and-solder",
      "sudo dnf - snowy-window-oscilloscope",
      "sudo dnf - silicon-valley-dusk",
      "sudo dnf - 8-bit-stargazing-in-tokyo",
      ...this.commands
    ];

    const match = fedoraDnfCmds.filter((cmd) => cmd.toLowerCase().startsWith(val.toLowerCase()));
    if (match.length === 1) {
      this.input.value = match[0] + " ";
    } else if (match.length > 1) {
      this.printPrompt(val);
      this.printLine(`<span class="term-dim">Suggestions:\n  ${match.slice(0, 6).join("  \n  ")}</span>`);
    }
  }

  execute(commandLine) {
    this.printPrompt(commandLine);
    const trimmed = commandLine.trim();
    const normalized = trimmed.toLowerCase();
    const parts = trimmed.split(/\s+/);
    const isSudo = parts[0].toLowerCase() === "sudo";
    const cmdRoot = isSudo ? parts[1]?.toLowerCase() : parts[0]?.toLowerCase();
    const subArgs = isSudo ? parts.slice(2) : parts.slice(1);

    const data = window.PORTFOLIO_DATA;

    // 1. Handle DNF Package Manager: `sudo dnf ...` or `dnf ...`
    if (cmdRoot === "dnf" || normalized.startsWith("sudo dnf") || normalized.startsWith("dnf")) {
      this.handleDnf(subArgs, normalized);
      return;
    }

    // 2. Direct section navigation
    if (["home", "about", "skills", "projects", "experience", "contact"].includes(cmdRoot)) {
      if (window.app) window.app.navigateToSection(cmdRoot);
      this.printLine(`<span class="term-green">[  OK  ] Navigated to section: ${cmdRoot.toUpperCase()}</span>`);
      return;
    }

    switch (cmdRoot) {
      case "help":
      case "man":
        this.printHelp();
        break;

      case "whoami":
        this.printLine(`<span class="term-highlight">${data.profile.name}</span> — ${data.profile.roles.join(" · ")}`);
        this.printLine(`<span class="term-dim">${data.profile.status}</span>`);
        break;

      case "about_me":
      case "about":
        this.printLine(`<span class="term-title">=== ABOUT NITIN MISHRA ===</span>`);
        data.profile.bio.forEach((p) => this.printLine(`<p class="term-p">${p}</p>`));
        this.printLine(`<br><span class="term-highlight">Motto:</span> "${data.profile.motto}"`);
        this.printLine(`<span class="term-highlight">Currently Mastering:</span>`);
        data.profile.currentlyLearning.forEach((item) => this.printLine(`  • ${item}`));
        break;

      case "tech_stack":
      case "skills":
        this.printLine(`<span class="term-title">=== TECHNICAL STACK & PROFICIENCY ===</span>`);
        this.printLine(`<span class="term-cyan">[ SOFTWARE & SYSTEMS ]</span>`);
        data.skills.software.forEach((s) => {
          const bar = this.renderProgressBar(s.level);
          this.printLine(`  <span class="term-bold">${s.name.padEnd(26, " ")}</span> ${bar} <span class="term-dim">${s.level}% (${s.note})</span>`);
        });
        this.printLine(`<br><span class="term-amber">[ HARDWARE & EMBEDDED ]</span>`);
        data.skills.hardware.forEach((s) => {
          const bar = this.renderProgressBar(s.level, "amber");
          this.printLine(`  <span class="term-bold">${s.name.padEnd(26, " ")}</span> ${bar} <span class="term-dim">${s.level}% (${s.note})</span>`);
        });
        break;

      case "projects":
        if (subArgs.length === 0) {
          this.printLine(`<span class="term-title">=== FEATURED PROJECTS ===</span>`);
          this.printLine(`<span class="term-dim">Tip: Type 'projects &lt;id&gt;' for deep-dive case study.</span><br>`);
          data.projects.forEach((p, idx) => {
            this.printLine(`[${idx + 1}] <span class="term-highlight">${p.id}</span> — <span class="term-bold">${p.title}</span> <span class="term-badge">${p.badge}</span>`);
            this.printLine(`    ${p.tagline}`);
            this.printLine(`    <span class="term-dim">Tags: ${p.tags.join(", ")}</span><br>`);
          });
        } else {
          const query = subArgs[0].toLowerCase();
          const project = data.projects.find((p) => p.id.toLowerCase() === query || p.title.toLowerCase().includes(query));
          if (project) {
            this.printLine(`<span class="term-title">=== CASE STUDY: ${project.title.toUpperCase()} ===</span>`);
            this.printLine(`<span class="term-highlight">Category:</span> ${project.category} | <span class="term-badge">${project.badge}</span>`);
            this.printLine(`<span class="term-highlight">Overview:</span> ${project.summary}<br>`);
            this.printLine(`<span class="term-amber">Problem:</span> ${project.problem}`);
            this.printLine(`<span class="term-cyan">Approach:</span> ${project.approach}`);
            this.printLine(`<span class="term-green">Outcome:</span> ${project.outcome}<br>`);
            this.printLine(`<span class="term-bold">Key Metrics:</span> ${project.metrics.join("  |  ")}`);
            this.printLine(`<span class="term-bold">Technologies:</span> ${project.tags.join(", ")}`);
            this.printLine(`<span class="term-highlight">Repository:</span> <a href="${project.githubUrl}" target="_blank" class="term-link">${project.githubUrl}</a>`);
            if (window.app && window.app.triggerAchievement) {
              window.app.triggerAchievement("Deep Diver", `Inspected project case study for ${project.title}`);
            }
          } else {
            this.printLine(`<span class="term-error">Error: Project '${subArgs[0]}' not found. Available: ${data.projects.map((p) => p.id).join(", ")}</span>`);
          }
        }
        break;

      case "experience":
        this.printLine(`<span class="term-title">=== CAREER TIMELINE & ROLES ===</span>`);
        data.experience.forEach((exp) => {
          this.printLine(`<span class="term-amber">${exp.period}</span> — <span class="term-bold">${exp.role}</span> @ <span class="term-highlight">${exp.company}</span>`);
          this.printLine(`<span class="term-dim">Location: ${exp.location}</span>`);
          exp.highlights.forEach((h) => this.printLine(`  ↳ ${h}`));
          this.printLine(`  <span class="term-dim">Tech: ${exp.tags.join(", ")}</span><br>`);
        });
        break;

      case "contact":
        this.printLine(`<span class="term-title">=== CONTACT & REACH OUT ===</span>`);
        this.printLine(`Email:    <a href="mailto:${data.profile.email}" class="term-link">${data.profile.email}</a>`);
        this.printLine(`GitHub:   <a href="${data.profile.github}" target="_blank" class="term-link">${data.profile.github}</a>`);
        this.printLine(`LinkedIn: <a href="${data.profile.linkedin}" target="_blank" class="term-link">${data.profile.linkedin}</a>`);
        this.printLine(`X:        <a href="${data.profile.twitter}" target="_blank" class="term-link">${data.profile.twitter}</a>`);
        this.printLine(`<br><span class="term-dim">Type 'sudo dnf resume' to view or download CV document.</span>`);
        break;

      case "resume":
        this.printLine(`<span class="term-green">✓ Triggering resume document viewer...</span>`);
        if (window.app) window.app.openResumeModal();
        break;

      case "neofetch":
        this.printLine(`<pre class="term-neofetch">${data.neofetch}</pre>`);
        break;

      case "uname":
        this.printLine("Linux fedora-workstation 6.8.9-300.fc40.x86_64 #1 SMP PREEMPT_DYNAMIC Fri Jun 14 2026 x86_64 GNU/Linux");
        break;

      case "music":
        this.handleMusicDirect(subArgs);
        break;

      case "gui":
        this.printLine(`<span class="term-highlight">Switching to Fedora Spatial GUI Room...</span>`);
        if (window.app) {
          setTimeout(() => window.app.switchMode("gui"), 300);
        }
        break;

      case "cli":
        this.printLine(`<span class="term-highlight">Switching to Fullscreen eDEX-UI CLI...</span>`);
        if (window.app) {
          setTimeout(() => window.app.switchMode("cli"), 300);
        }
        break;

      case "clear":
        this.clear();
        return;

      case "theme":
        if (subArgs.length > 0) {
          const themeName = subArgs[0].toLowerCase();
          const validThemes = ["green", "amber", "cyan", "white", "matrix"];
          if (validThemes.includes(themeName)) {
            this.setTheme(themeName);
            this.printLine(`<span class="term-green">Theme set to '${themeName}'</span>`);
          } else {
            this.printLine(`<span class="term-error">Unknown theme. Available: ${validThemes.join(", ")}</span>`);
          }
        } else {
          this.printLine(`Current theme: ${this.currentTheme}. Use 'theme &lt;green|amber|cyan|white|matrix&gt;'`);
        }
        break;

      case "sudo":
        if (subArgs.join(" ") === "dnf install coffee" || subArgs.join(" ") === "apt install coffee") {
          this.printLine(`<span class="term-amber">[☕ Brewing Single-Origin Ethiopian Pour-Over...]</span>`);
          this.printLine(`Temperature: 93°C | Grind: Medium-Fine | Flow rate: 3.2 ml/s`);
          this.printLine(`<span class="term-green">✓ Fresh cup ready! Developer stamina +100%</span>`);
          if (window.app && window.app.triggerAchievement) {
            window.app.triggerAchievement("Caffeine Injected", "Discovered the secret coffee installer!");
          }
        } else {
          this.printLine(`<span class="term-dim">nitin is in the sudoers file. This incident will be logged to lofi.service</span>`);
        }
        break;

      case "ls":
        this.printLine(`about_me.txt   tech_stack.json   projects/   experience.md   resume.pdf   contact.sh   lofi_chords.midi`);
        break;

      case "cat":
        if (!subArgs[0]) {
          this.printLine(`cat: missing file operand`);
        } else if (subArgs[0].includes("resume")) {
          this.execute("resume");
        } else if (subArgs[0].includes("about")) {
          this.execute("about_me");
        } else {
          this.printLine(`cat: ${subArgs[0]}: Permission granted: 0x4E 0x49 0x54 0x49 0x4E (raw silicon data)`);
        }
        break;

      case "sl":
        this.runSteamLocomotive();
        break;

      case "date":
      case "time":
        this.printLine(`System Clock: ${new Date().toString()}`);
        break;

      case "uptime":
        this.printLine(`up 1,482 days, 14:28, 1 user, load average: 0.08, 0.04, 0.01 (Fedora 40 Workstation)`);
        break;

      case "history":
        this.history.forEach((h, i) => this.printLine(`  ${i + 1}  ${h}`));
        break;

      default:
        const suggestion = this.findClosestCommand(cmdRoot);
        this.printLine(`<span class="term-error">Command not found: '${cmdRoot}'</span>`);
        if (suggestion) {
          this.printLine(`<span class="term-dim">Did you mean '<span class="term-highlight">${suggestion}</span>'? Type 'help' or 'sudo dnf home'.</span>`);
        } else {
          this.printLine(`<span class="term-dim">Type 'help' or 'sudo dnf home' to see all supported commands.</span>`);
        }
        break;
    }
  }

  handleDnf(subArgs, rawNormalized) {
    // Check `sudo dnf - <music name>`
    const minusMatch = rawNormalized.match(/(?:sudo\s+)?dnf\s+-\s*(.+)/);
    if (minusMatch) {
      const query = minusMatch[1].trim();
      this.playMusicByQuery(query);
      return;
    }

    let action = subArgs[0]?.toLowerCase() || "";
    let target = subArgs[1]?.toLowerCase() || "";

    if (["home", "about", "contact", "skills", "projects", "experience", "resume", "music_playlist", "music-playlist", "music_list", "playlist", "gui", "cli"].includes(action)) {
      target = action;
      action = "install";
    }

    // Check playlist
    if (
      target.includes("music_playlist") ||
      target.includes("music-playlist") ||
      target.includes("music_list") ||
      target.includes("playlist") ||
      rawNormalized.includes("music_playlist") ||
      rawNormalized.includes("muci_playlist")
    ) {
      this.printMusicPlaylistDnf();
      return;
    }

    if (target === "home") {
      if (window.app) window.app.navigateToSection("home");
      this.printDnfTransaction("fedora-workstation-home", "4.19-fc40", "280 kB");
      this.printLine(`<span class="term-green">[  OK  ] Launched Workstation Home workspace.</span>`);
      return;
    }

    if (target === "about") {
      if (window.app) window.app.navigateToSection("about");
      this.printDnfTransaction("nitin-about-profile", "4.19-fc40", "420 kB");
      this.execute("about");
      return;
    }

    if (target === "contact") {
      if (window.app) window.app.navigateToSection("contact");
      this.printDnfTransaction("nitin-contact-gateway", "1.0.4-fc40", "150 kB");
      this.execute("contact");
      return;
    }

    if (target === "skills" || target === "tech_stack") {
      if (window.app) window.app.navigateToSection("skills");
      this.printDnfTransaction("nitin-embedded-stack", "2.4.0-fc40", "860 kB");
      this.execute("skills");
      return;
    }

    if (target === "projects") {
      if (window.app) window.app.navigateToSection("projects");
      this.printDnfTransaction("nitin-featured-projects", "3.1.2-fc40", "1.4 MB");
      this.execute("projects");
      return;
    }

    if (target === "experience") {
      if (window.app) window.app.navigateToSection("experience");
      this.printDnfTransaction("nitin-career-history", "5.0.0-fc40", "320 kB");
      this.execute("experience");
      return;
    }

    if (target === "resume") {
      this.printDnfTransaction("nitin-resume-pdf", "2026.08-fc40", "210 kB");
      this.execute("resume");
      return;
    }

    if (target === "coffee") {
      this.printDnfTransaction("ethiopian-pour-over-roast", "93C-fc40", "350 ml");
      this.printLine(`<span class="term-amber">[☕ Brewing Single-Origin Ethiopian Pour-Over...]</span>`);
      this.printLine(`<span class="term-green">[  OK  ] Pour-over complete! Developer stamina +100%.</span>`);
      if (window.app) window.app.triggerAchievement("Caffeine Injected", "Discovered secret coffee installer!");
      return;
    }

    // Search for track names
    const allTracks = window.PORTFOLIO_DATA?.musicTracks || [];
    const matchedTrack = allTracks.find((t, idx) => {
      const slug = this.slugify(t.title);
      return slug.includes(target) || target.includes(slug) || target === (idx + 1).toString();
    });

    if (matchedTrack) {
      const idx = allTracks.indexOf(matchedTrack);
      this.playMusicByIndex(idx);
      return;
    }

    this.printLine(`<span class="term-dim">Fedora DNF Package Manager 4.19 (Workstation Edition)</span>`);
    this.printLine(`Available targets: sudo dnf home, sudo dnf about, sudo dnf contact, sudo dnf music_playlist, sudo dnf - &lt;music&gt;`);
  }

  printDnfTransaction(pkgName, version, size) {
    const dateStr = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    this.printLine(`<span class="term-dim">Last metadata expiration check: 0:00:18 ago on ${dateStr}.</span>`);
    this.printLine(`<span class="term-dim">Dependencies resolved.</span>`);
    this.printLine(`<pre class="term-neofetch">================================================================================
 Package               Architecture     Version           Repository       Size
================================================================================
Installing:
 ${pkgName.padEnd(21, " ")} x86_64           ${version.padEnd(17, " ")} @fedora          ${size}

Transaction Summary: Install 1 Package (Total download: ${size})
[  OK  ] Installed: ${pkgName}-${version}.x86_64 — Complete!</pre>`);
  }

  printMusicPlaylistDnf() {
    const data = window.PORTFOLIO_DATA;
    if (!data) return;
    const currentIdx = window.soundEngine?.currentTrackIndex ?? 0;
    const isPlaying = window.soundEngine?.isPlaying ?? false;

    this.printLine(`<span class="term-title">=== FEDORA AUDIO REPOSITORY // LO-FI & SYNTHESIZER STREAM ===</span>`);
    this.printLine(`<pre class="term-neofetch">================================================================================
 ID    Package / Track Name           Genre                Status
================================================================================
${data.musicTracks.map((t, idx) => {
  const slug = this.slugify(t.title);
  const numStr = `[${idx + 1}]`;
  const isCur = idx === currentIdx;
  const stat = isCur && isPlaying ? "PLAYING [>]" : isCur ? "PAUSED [||]" : "AVAILABLE";
  return ` ${numStr.padEnd(5, " ")} ${slug.padEnd(30, " ")} ${t.genre.padEnd(20, " ")} ${stat}`;
}).join("\n")}
================================================================================</pre>`);
    this.printLine(`<span class="term-cyan">To select and play a track, run:</span>`);
    this.printLine(`  <span class="term-highlight">sudo dnf - midnight-coffee-and-solder</span>`);
    this.printLine(`  <span class="term-highlight">sudo dnf - 1</span>`);
    this.printLine(`  <span class="term-highlight">sudo dnf - snowy-window-oscilloscope</span>`);
  }

  playMusicByQuery(query) {
    const clean = query.toLowerCase().replace(/^[-_\s]+/, "").trim();
    const allTracks = window.PORTFOLIO_DATA?.musicTracks || [];

    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 1 && num <= allTracks.length) {
      this.playMusicByIndex(num - 1);
      return;
    }

    const idx = allTracks.findIndex((t) => {
      const slug = this.slugify(t.title);
      return slug.includes(clean) || clean.includes(slug) || t.title.toLowerCase().includes(clean);
    });

    if (idx !== -1) {
      this.playMusicByIndex(idx);
    } else {
      this.printLine(`<span class="term-error">Track '${query}' not found. Run 'sudo dnf music_playlist' to view all tracks.</span>`);
    }
  }

  playMusicByIndex(index) {
    if (window.soundEngine) {
      window.soundEngine.unlock();
      window.soundEngine.selectTrack(index);
      window.soundEngine.play();
      if (window.app) window.app.updateMusicUI();
    }
    const track = window.PORTFOLIO_DATA.musicTracks[index];
    const slug = this.slugify(track.title);
    this.printLine(`<span class="term-green">[  OK  ] PipeWire Audio Daemon: Switched active stream.</span>`);
    this.printLine(`<span class="term-cyan">[ >>>  ] Now Playing: [${index + 1}] "${track.title}" (${track.genre})</span>`);
    if (window.app) window.app.triggerAchievement("Music Synthesizer", `Playing ${track.title}`);
  }

  handleMusicDirect(subArgs) {
    const action = subArgs[0]?.toLowerCase();
    if (!action || action === "status") {
      const track = window.soundEngine ? window.soundEngine.getCurrentTrack() : window.PORTFOLIO_DATA.musicTracks[0];
      const isPlaying = window.soundEngine ? window.soundEngine.isPlaying : false;
      this.printLine(`<span class="term-cyan">♪ Now Playing:</span> ${track.title} [${track.genre}] — Status: ${isPlaying ? "Playing ▶" : "Paused ⏸"}`);
      this.printLine(`<span class="term-dim">Usage: music [play|pause|next|prev|list|mute] or 'sudo dnf music_playlist'</span>`);
    } else if (action === "play") {
      if (window.soundEngine) window.soundEngine.play();
      if (window.app) window.app.updateMusicUI();
      this.printLine(`<span class="term-green">▶ Resumed Lo-Fi playback</span>`);
    } else if (action === "pause") {
      if (window.soundEngine) window.soundEngine.pause();
      if (window.app) window.app.updateMusicUI();
      this.printLine(`<span class="term-amber">⏸ Paused music playback</span>`);
    } else if (action === "next") {
      const track = window.soundEngine ? window.soundEngine.nextTrack() : null;
      if (window.app) window.app.updateMusicUI();
      this.printLine(`<span class="term-cyan">⏭ Skipped to track: ${track.title}</span>`);
    } else if (action === "prev") {
      const track = window.soundEngine ? window.soundEngine.prevTrack() : null;
      if (window.app) window.app.updateMusicUI();
      this.printLine(`<span class="term-cyan">⏮ Previous track: ${track.title}</span>`);
    } else if (action === "list" || action === "playlist") {
      this.printMusicPlaylistDnf();
    } else if (action === "mute") {
      const isMuted = window.soundEngine ? window.soundEngine.toggleMute() : true;
      if (window.app) window.app.updateMusicUI();
      this.printLine(`Audio ${isMuted ? "MUTED 🔇" : "UNMUTED 🔊"}`);
    } else {
      this.playMusicByQuery(action);
    }
  }

  slugify(title) {
    return title.toLowerCase().replace(/^\d+\.\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  printHelp() {
    this.printLine(`<span class="term-title">=== FEDORA 40 (WORKSTATION EDITION) — COMMAND MANUAL ===</span>`);
    const cmdList = [
      ["sudo dnf home", "Launch / navigate to Workstation Home desktop"],
      ["sudo dnf about", "Install and display developer biography & background"],
      ["sudo dnf skills", "Deploy technical stack (C++, Rust, TypeScript, Hardware)"],
      ["sudo dnf projects", "Browse featured hardware & software case studies"],
      ["sudo dnf experience", "View career timeline & engineering roles"],
      ["sudo dnf contact", "Query email, social links & contact channels"],
      ["sudo dnf resume", "View / download PDF curriculum vitae"],
      ["sudo dnf music_playlist", "List all available Lo-Fi & DSP synthesizer audio packages"],
      ["sudo dnf - <name>", "Play specified audio track (e.g. 'sudo dnf - midnight-coffee')"],
      ["sudo dnf install coffee", "Special developer pour-over brew injection (Easter Egg)"],
      ["whoami", "Fast identity & role tags summary"],
      ["neofetch", "Display ASCII terminal badge & system diagnostics"],
      ["music <play|next>", "Audio player controls (`music next`, `pause`, `list`)"],
      ["gui", "Switch directly into the Cozy Pixel-Art Bedroom GUI"],
      ["cli", "Switch to fullscreen eDEX-UI terminal command center"],
      ["sl", "Run retro ASCII steam locomotive (easter egg)"],
      ["clear", "Clear terminal screen output"]
    ];

    cmdList.forEach(([name, desc]) => {
      this.printLine(`  <span class="term-bold">${name.padEnd(24, " ")}</span> <span class="term-dim">${desc}</span>`);
    });
  }

  renderProgressBar(percent, colorClass = "green") {
    const totalChars = 18;
    const filledChars = Math.round((percent / 100) * totalChars);
    const emptyChars = totalChars - filledChars;
    const filled = "█".repeat(filledChars);
    const empty = "░".repeat(emptyChars);
    return `<span class="term-${colorClass}">[${filled}${empty}]</span>`;
  }

  runSteamLocomotive() {
    this.printLine(`<span class="term-amber">🚂 Chugga chugga choo choo!</span>`);
    const trainFrames = [
      `     ====        ________                ___________ `,
      ` _D _|  |_ ______|_  __   |_ |---|______|  FEDORA40 |`,
      `|   |____| |   | | |__| |___| |   |  __  |__________|`,
      `|.-'--'--'-|   '-'       '-'  '-'--'--'-'  (@@) (@@) `
    ];
    trainFrames.forEach((f) => this.printLine(`<pre class="term-train">${f}</pre>`));
    if (window.app && window.app.triggerAchievement) {
      window.app.triggerAchievement("All Aboard!", "Ran the classic 'sl' steam train command!");
    }
  }

  printPrompt(commandText) {
    const p = document.createElement("div");
    p.className = "term-line term-prompt-line";
    p.innerHTML = `<span class="term-user">[nitin@fedora</span> <span class="term-path">~]$</span> <span class="term-cmd-text">${this.escapeHtml(commandText)}</span>`;
    if (this.container) this.container.appendChild(p);
  }

  printLine(html) {
    const line = document.createElement("div");
    line.className = "term-line";
    line.innerHTML = html;
    if (this.container) this.container.appendChild(line);
  }

  clear() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }

  setTheme(theme) {
    this.currentTheme = theme;
    const termCard = this.container ? this.container.closest(".terminal-window") : null;
    if (termCard) {
      termCard.setAttribute("data-theme", theme);
    }
    const cliContainer = document.getElementById("cli-mode-view");
    if (cliContainer) {
      cliContainer.setAttribute("data-theme", theme);
    }
  }

  findClosestCommand(query) {
    let closest = null;
    let minDistance = 3;
    this.commands.forEach((c) => {
      const dist = this.levenshtein(query, c);
      if (dist < minDistance) {
        minDistance = dist;
        closest = c;
      }
    });
    return closest;
  }

  levenshtein(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
        }
      }
    }
    return matrix[b.length][a.length];
  }

  scrollToBottom() {
    if (this.container) {
      this.container.scrollTop = this.container.scrollHeight;
    }
  }

  escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
}

window.PortfolioTerminal = PortfolioTerminal;
