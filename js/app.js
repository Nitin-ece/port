/**
 * Main Application Controller — Nitin Mishra Portfolio
 * Boot Manager · Scene Switcher · Audio Visualizer · Oscilloscope HUD · Draggable Terminal · Easter Eggs
 */

class PortfolioApp {
  constructor() {
    this.currentMode = "boot"; // boot, gui, cli
    this.currentSection = "home";
    this.timeOfDay = "night";
    this.achievementsUnlocked = new Set();
    this.konamiCode = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    this.konamiIndex = 0;

    // Terminal instances
    this.cliTerminal = null;
    this.floatingTerminal = null;

    // Canvas animation IDs
    this.visAnimId = null;
    this.oscAnimId = null;

    // Draggable terminal state
    this.isDraggingTerm = false;
    this.dragOffset = { x: 0, y: 0 };
  }

  init() {
    this.initBootSequence();
    this.initNavigation();
    this.initTerminals();
    this.initMusicPlayerUI();
    this.initFloatingTerminalDrag();
    this.initProjectModals();
    this.initContactForm();
    this.initStatusBar();
    this.initGlobalShortcuts();
    this.initOscilloscopes();
    this.initAudioVisualizer();
    this.initTimeOfDaySync();

    // Check saved mode preference
    const saved = localStorage.getItem("nitin_portfolio_mode");
    if (saved === "cli" || saved === "gui") {
      // Still show fast boot option or quick skip
    }
  }

  // =========================================================================
  // 0. BOOT SEQUENCE
  // =========================================================================
  initBootSequence() {
    const bootLines = [
      { text: "[  OK  ] Initializing BIOS v4.19 (Silicon & Breadboard Edition)...", type: "ok", delay: 80 },
      { text: "[  OK  ] Loading FreeRTOS micro-kernel & STM32 HAL drivers...", type: "ok", delay: 120 },
      { text: "[ INFO ] Calibrating 100MHz digital oscilloscope probe...", type: "info", delay: 100 },
      { text: "[  OK  ] Mounted /home/nitin (ZFS distributed storage)", type: "ok", delay: 140 },
      { text: "[  OK  ] Starting lofi.service (ambient synthesizer stream)...", type: "ok", delay: 110 },
      { text: "[  OK  ] Starting WebGL & Canvas rendering subsystems...", type: "ok", delay: 90 },
      { text: "[ INFO ] nitin@portfolio:~$ sudo dnf install interface", type: "warn", delay: 160 },
      { text: "Resolving dependencies... Ready.", type: "info", delay: 80 }
    ];

    const logContainer = document.getElementById("boot-log");
    const promptBox = document.getElementById("boot-prompt-box");
    let lineIdx = 0;

    const printNext = () => {
      if (lineIdx < bootLines.length) {
        const item = bootLines[lineIdx];
        const p = document.createElement("div");
        p.className = `boot-line ${item.type}`;
        p.textContent = item.text;
        if (logContainer) {
          logContainer.appendChild(p);
          logContainer.scrollTop = logContainer.scrollHeight;
        }
        if (window.soundEngine) window.soundEngine.playKeyClick();
        lineIdx++;
        this.bootTimer = setTimeout(printNext, item.delay + Math.random() * 60);
      } else {
        if (promptBox) promptBox.style.display = "block";
      }
    };

    this.bootTimer = setTimeout(printNext, 200);

    const cliBtn = document.getElementById("boot-choice-cli");
    const guiBtn = document.getElementById("boot-choice-gui");
    const skipBtn = document.getElementById("boot-skip-btn");
    const bootInput = document.getElementById("boot-terminal-input");
    const bootRunBtn = document.getElementById("boot-run-btn");

    if (bootInput) {
      bootInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          this.executeBootCmd(bootInput.value);
        }
      });
    }

    if (bootRunBtn && bootInput) {
      bootRunBtn.addEventListener("click", () => {
        this.executeBootCmd(bootInput.value);
      });
    }

    if (cliBtn) {
      cliBtn.addEventListener("click", () => {
        if (window.soundEngine) window.soundEngine.unlock();
        this.switchMode("cli");
      });
    }

    if (guiBtn) {
      guiBtn.addEventListener("click", () => {
        if (window.soundEngine) {
          window.soundEngine.unlock();
          window.soundEngine.play();
        }
        this.switchMode("gui");
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", () => {
        if (window.soundEngine) window.soundEngine.unlock();
        this.switchMode("gui");
      });
    }

    // Keyboard shortcuts during boot
    window.addEventListener("keydown", (e) => {
      if (document.activeElement === bootInput) return;
      if (this.currentMode === "boot") {
        if (e.key === "1") {
          if (window.soundEngine) window.soundEngine.unlock();
          this.switchMode("cli");
        } else if (e.key === "2" || e.key === "Enter") {
          if (window.soundEngine) {
            window.soundEngine.unlock();
            window.soundEngine.play();
          }
          this.switchMode("gui");
        } else if (e.key === "Escape") {
          this.switchMode("gui");
        }
      }
    });
  }

  executeBootCmd(cmd) {
    const raw = (cmd || "").trim();
    if (!raw) {
      this.switchMode("gui");
      return;
    }

    if (window.soundEngine) {
      window.soundEngine.unlock();
      window.soundEngine.play();
      window.soundEngine.playKeyClick(true);
    }

    if (raw === "1" || raw.toLowerCase() === "cli" || raw.toLowerCase() === "sudo dnf cli") {
      this.switchMode("cli");
      return;
    }

    if (raw === "2" || raw.toLowerCase() === "gui" || raw.toLowerCase() === "sudo dnf gui") {
      this.switchMode("gui");
      return;
    }

    // Switch to GUI mode and execute command in terminal
    this.switchMode("gui");
    this.toggleFloatingTerminal(true);
    if (this.floatingTerminal) {
      this.floatingTerminal.execute(raw);
    }
  }

  switchMode(mode) {
    if (this.bootTimer) clearTimeout(this.bootTimer);
    this.currentMode = mode;
    localStorage.setItem("nitin_portfolio_mode", mode);

    const bootScreen = document.getElementById("boot-screen");
    const cliView = document.getElementById("cli-mode-view");
    const guiView = document.getElementById("gui-mode-view");

    if (bootScreen) bootScreen.classList.add("hidden");

    if (mode === "cli") {
      if (guiView) guiView.classList.remove("active");
      if (cliView) {
        cliView.classList.add("active");
        const cliInput = document.getElementById("cli-input");
        if (cliInput) cliInput.focus();
      }
      if (this.cliTerminal && this.cliTerminal.container.children.length === 0) {
        this.cliTerminal.printLine(`<span class="term-title">=== NITIN MISHRA — FULL CLI INTERFACE ===</span>`);
        this.cliTerminal.printLine(`Type '<span class="term-highlight">help</span>' for manual, '<span class="term-highlight">gui</span>' for cozy visual room, or '<span class="term-highlight">projects</span>' for portfolio work.<br>`);
      }
    } else {
      if (cliView) cliView.classList.remove("active");
      if (guiView) {
        guiView.classList.add("active");
        this.navigateToSection(this.currentSection);
      }
    }

    if (window.soundEngine) window.soundEngine.playChime(true);
  }

  // =========================================================================
  // NAVIGATION & SCENE SWITCHING
  // =========================================================================
  initNavigation() {
    const navButtons = document.querySelectorAll(".nav-tab-btn");
    navButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-section");
        if (target) {
          this.navigateToSection(target);
          if (window.soundEngine) window.soundEngine.playKeyClick(true);
        }
      });
    });

    // Header buttons
    const cliToggle = document.getElementById("header-cli-btn");
    if (cliToggle) {
      cliToggle.addEventListener("click", () => this.switchMode("cli"));
    }

    const floatingTermBtn = document.getElementById("header-floating-term-btn");
    if (floatingTermBtn) {
      floatingTermBtn.addEventListener("click", () => this.toggleFloatingTerminal());
    }

    const recruiterBtn = document.getElementById("header-recruiter-btn");
    if (recruiterBtn) {
      recruiterBtn.addEventListener("click", () => this.openRecruiterModal());
    }

    // Home Section Action Buttons
    const exploreBtn = document.getElementById("home-explore-btn");
    if (exploreBtn) {
      exploreBtn.addEventListener("click", () => this.navigateToSection("about"));
    }
    const viewProjectsBtn = document.getElementById("home-projects-btn");
    if (viewProjectsBtn) {
      viewProjectsBtn.addEventListener("click", () => this.navigateToSection("projects"));
    }
    const openTermBtn = document.getElementById("home-terminal-btn");
    if (openTermBtn) {
      openTermBtn.addEventListener("click", () => this.toggleFloatingTerminal(true));
    }
    const resumeBtn = document.getElementById("home-resume-btn");
    if (resumeBtn) {
      resumeBtn.addEventListener("click", () => this.openResumeModal());
    }
  }

  navigateToSection(sectionId) {
    this.currentSection = sectionId;

    // Update Nav Tab UI
    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
      if (btn.getAttribute("data-section") === sectionId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update Section Content Visibility
    document.querySelectorAll(".gui-section").forEach((sec) => {
      if (sec.id === `section-${sectionId}`) {
        sec.classList.add("active");
      } else {
        sec.classList.remove("active");
      }
    });

    // Switch Background Media
    this.updateBackgroundMedia(sectionId);
  }

  updateBackgroundMedia(sectionId) {
    const mediaMap = {
      home: "bg-media-home",
      about: "bg-media-about",
      skills: "bg-media-skills",
      projects: "bg-media-project",
      experience: "bg-media-experience",
      contact: "bg-media-contact"
    };

    const targetMediaId = mediaMap[sectionId] || "bg-media-home";

    document.querySelectorAll(".scene-media").forEach((el) => {
      if (el.id === targetMediaId) {
        el.classList.add("active");
        if (el.tagName === "VIDEO") {
          el.muted = true; // explicitly keep video muted
          el.currentTime = 0;
          el.play().catch(() => {});
        }
      } else {
        el.classList.remove("active");
        if (el.tagName === "VIDEO") {
          el.pause();
        }
      }
    });
  }

  // =========================================================================
  // TERMINAL ENGINES
  // =========================================================================
  initTerminals() {
    this.cliTerminal = new window.PortfolioTerminal("cli-output", "cli-input", false);
    this.floatingTerminal = new window.PortfolioTerminal("floating-term-output", "floating-term-input", true);

    const closeBtn = document.getElementById("floating-term-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.toggleFloatingTerminal(false));
    }
  }

  toggleFloatingTerminal(forceOpen = null) {
    const term = document.getElementById("floating-terminal");
    if (!term) return;

    const isOpen = term.classList.contains("open");
    const shouldOpen = forceOpen !== null ? forceOpen : !isOpen;

    if (shouldOpen) {
      term.classList.add("open");
      const input = document.getElementById("floating-term-input");
      if (input) input.focus();
      if (window.soundEngine) window.soundEngine.playBeep(980, 0.05);
      this.triggerAchievement("Power User", "Opened the floating terminal window in GUI mode!");
    } else {
      term.classList.remove("open");
    }
  }

  initFloatingTerminalDrag() {
    const term = document.getElementById("floating-terminal");
    const titlebar = document.getElementById("floating-term-titlebar");
    if (!term || !titlebar) return;

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let winX = 0;
    let winY = 0;
    let rafId = null;

    titlebar.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest("button")) return;
      isDragging = true;
      document.body.style.userSelect = "none";
      term.classList.add("dragging");

      const rect = term.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      winX = rect.left;
      winY = rect.top;

      term.style.right = "auto";
      term.style.bottom = "auto";
      term.style.left = `${winX}px`;
      term.style.top = `${winY}px`;
      if (window.soundEngine) window.soundEngine.playKeyClick();
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        const newX = Math.max(10, Math.min(window.innerWidth - term.offsetWidth - 10, winX + deltaX));
        const newY = Math.max(60, Math.min(window.innerHeight - term.offsetHeight - 10, winY + deltaY));
        term.style.left = `${newX}px`;
        term.style.top = `${newY}px`;
      });
    }, { passive: true });

    window.addEventListener("mouseup", () => {
      if (isDragging) {
        isDragging = false;
        document.body.style.userSelect = "";
        term.classList.remove("dragging");
        cancelAnimationFrame(rafId);
      }
    });
  }

  // =========================================================================
  // MUSIC PLAYER & VISUALIZER
  // =========================================================================
  initMusicPlayerUI() {
    const playBtn = document.getElementById("m-play-btn");
    const nextBtn = document.getElementById("m-next-btn");
    const prevBtn = document.getElementById("m-prev-btn");
    const muteBtn = document.getElementById("m-mute-btn");
    const titleEl = document.getElementById("m-title-text");
    const playlistToggle = document.getElementById("m-playlist-btn");
    const playlistDropdown = document.getElementById("music-playlist-dropdown");

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (window.soundEngine) {
          const isPlaying = window.soundEngine.togglePlay();
          playBtn.innerHTML = isPlaying ? "⏸" : "▶";
          this.updateMusicUI();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (window.soundEngine) {
          window.soundEngine.nextTrack();
          this.updateMusicUI();
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        if (window.soundEngine) {
          window.soundEngine.prevTrack();
          this.updateMusicUI();
        }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        if (window.soundEngine) {
          const isMuted = window.soundEngine.toggleMute();
          muteBtn.innerHTML = isMuted ? "🔇" : "🔊";
        }
      });
    }

    if (playlistToggle && playlistDropdown) {
      playlistToggle.addEventListener("click", () => {
        playlistDropdown.classList.toggle("open");
      });

      // Populate playlist items
      if (window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.musicTracks) {
        playlistDropdown.innerHTML = "";
        window.PORTFOLIO_DATA.musicTracks.forEach((t, i) => {
          const item = document.createElement("div");
          item.className = `playlist-item ${i === 0 ? "active" : ""}`;
          item.innerHTML = `<span>${t.title}</span> <span style="opacity:0.6">${t.genre}</span>`;
          item.addEventListener("click", () => {
            if (window.soundEngine) {
              window.soundEngine.selectTrack(i);
              window.soundEngine.play();
              this.updateMusicUI();
              playlistDropdown.classList.remove("open");
            }
          });
          playlistDropdown.appendChild(item);
        });
      }
    }
  }

  updateMusicUI() {
    const titleEl = document.getElementById("m-title-text");
    const playBtn = document.getElementById("m-play-btn");
    if (!window.soundEngine) return;

    const track = window.soundEngine.getCurrentTrack();
    if (titleEl && track) {
      titleEl.textContent = `${track.title} [${track.genre}]`;
    }
    if (playBtn) {
      playBtn.innerHTML = window.soundEngine.isPlaying ? "⏸" : "▶";
    }

    // Update playlist dropdown active highlight
    const items = document.querySelectorAll(".playlist-item");
    items.forEach((item, idx) => {
      if (idx === window.soundEngine.currentTrackIndex) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  }

  initAudioVisualizer() {
    const canvas = document.getElementById("music-waveform-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const render = () => {
      this.visAnimId = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      if (window.soundEngine && window.soundEngine.analyser && window.soundEngine.isPlaying && !window.soundEngine.isMuted) {
        const bufferLength = window.soundEngine.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        window.soundEngine.analyser.getByteFrequencyData(dataArray);

        const barWidth = (width / 12);
        for (let i = 0; i < 12; i++) {
          const val = dataArray[i * 2] || 0;
          const barHeight = Math.max(3, (val / 255) * height);
          ctx.fillStyle = `hsl(${180 + i * 8}, 100%, 65%)`;
          ctx.fillRect(i * (barWidth + 1), height - barHeight, barWidth - 1, barHeight);
        }
      } else {
        // Flat baseline when paused / muted
        const barWidth = (width / 12);
        ctx.fillStyle = "rgba(0, 242, 254, 0.25)";
        for (let i = 0; i < 12; i++) {
          ctx.fillRect(i * (barWidth + 1), height - 2, barWidth - 1, 2);
        }
      }
    };
    render();
  }

  // =========================================================================
  // OSCILLOSCOPE WAVEFORM HUD
  // =========================================================================
  initOscilloscopes() {
    const canvasLeft = document.getElementById("canvas-osc-left");
    const canvasRight = document.getElementById("canvas-osc-right");
    if (!canvasLeft || !canvasRight) return;

    const ctxL = canvasLeft.getContext("2d");
    const ctxR = canvasRight.getContext("2d");

    let phase = 0;

    const drawOsc = () => {
      this.oscAnimId = requestAnimationFrame(drawOsc);
      phase += 0.05;

      // Draw Left Oscilloscope (Sine + Square composite for software)
      ctxL.clearRect(0, 0, canvasLeft.width, canvasLeft.height);
      ctxL.strokeStyle = "#00f2fe";
      ctxL.lineWidth = 1.8;
      ctxL.shadowColor = "#00f2fe";
      ctxL.shadowBlur = 8;
      ctxL.beginPath();

      for (let x = 0; x < canvasLeft.width; x++) {
        const y = canvasLeft.height / 2 + Math.sin(x * 0.05 + phase) * 14 + Math.cos(x * 0.02 - phase) * 6;
        if (x === 0) ctxL.moveTo(x, y);
        else ctxL.lineTo(x, y);
      }
      ctxL.stroke();

      // Draw Right Oscilloscope (PWM pulse / SPI trace for hardware)
      ctxR.clearRect(0, 0, canvasRight.width, canvasRight.height);
      ctxR.strokeStyle = "#f6d365";
      ctxR.lineWidth = 1.8;
      ctxR.shadowColor = "#f6d365";
      ctxR.shadowBlur = 8;
      ctxR.beginPath();

      for (let x = 0; x < canvasRight.width; x++) {
        const pulse = Math.sin(x * 0.08 + phase) > 0 ? 12 : -12;
        const y = canvasRight.height / 2 + pulse + Math.sin(x * 0.02) * 4;
        if (x === 0) ctxR.moveTo(x, y);
        else ctxR.lineTo(x, y);
      }
      ctxR.stroke();
    };

    drawOsc();
  }

  // =========================================================================
  // PROJECT MODALS & CASE STUDIES
  // =========================================================================
  initProjectModals() {
    const modalBackdrop = document.getElementById("project-modal-backdrop");
    const modalClose = document.getElementById("modal-close-btn");

    if (modalClose && modalBackdrop) {
      modalClose.addEventListener("click", () => {
        modalBackdrop.classList.remove("open");
      });
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) {
          modalBackdrop.classList.remove("open");
        }
      });
    }

    // Attach click triggers on project cards
    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", () => {
        const pId = card.getAttribute("data-project-id");
        this.openProjectCaseStudy(pId);
      });
    });
  }

  openProjectCaseStudy(projectId) {
    const data = window.PORTFOLIO_DATA;
    if (!data || !data.projects) return;

    const project = data.projects.find((p) => p.id === projectId);
    if (!project) return;

    const modalBackdrop = document.getElementById("project-modal-backdrop");
    const titleEl = document.getElementById("modal-project-title");
    const tagEl = document.getElementById("modal-project-tagline");
    const problemEl = document.getElementById("modal-project-problem");
    const approachEl = document.getElementById("modal-project-approach");
    const outcomeEl = document.getElementById("modal-project-outcome");
    const metricsEl = document.getElementById("modal-project-metrics");
    const repoBtn = document.getElementById("modal-project-repo-btn");

    if (titleEl) titleEl.textContent = project.title;
    if (tagEl) tagEl.textContent = project.tagline;
    if (problemEl) problemEl.textContent = project.problem;
    if (approachEl) approachEl.textContent = project.approach;
    if (outcomeEl) outcomeEl.textContent = project.outcome;

    if (metricsEl) {
      metricsEl.innerHTML = project.metrics
        .map((m) => `<div class="metric-box"><span>⚡ ${m}</span></div>`)
        .join("");
    }

    if (repoBtn) {
      repoBtn.href = project.githubUrl;
    }

    if (modalBackdrop) {
      modalBackdrop.classList.add("open");
      if (window.soundEngine) window.soundEngine.playChime(true);
      this.triggerAchievement("Case Study Unlocked", `Inspected hardware & firmware for ${project.title}`);
    }
  }

  openResumeModal() {
    const resumeModal = document.getElementById("resume-modal-backdrop");
    if (resumeModal) {
      resumeModal.classList.add("open");
      if (window.soundEngine) window.soundEngine.playKeyClick(true);
    }
  }

  openRecruiterModal() {
    const modal = document.getElementById("recruiter-modal-backdrop");
    if (modal) {
      modal.classList.add("open");
      if (window.soundEngine) window.soundEngine.playChime(true);
    }
  }

  // =========================================================================
  // CONTACT FORM
  // =========================================================================
  initContactForm() {
    const form = document.getElementById("contact-form");
    const stamp = document.getElementById("contact-stamp-success");

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("c-name").value.trim();
        const email = document.getElementById("c-email").value.trim();
        const message = document.getElementById("c-msg").value.trim();

        if (!name || !email || !message) {
          alert("Please fill in all contact fields!");
          return;
        }

        // Animated submission & stamp
        if (stamp) {
          stamp.style.display = "block";
          if (window.soundEngine) window.soundEngine.playChime(true);
          this.triggerAchievement("Message Transmitted", "Dispatched packet over the wire to Nitin!");
          form.reset();
        }
      });
    }

    // Modal close handlers for resume and recruiter
    const rClose = document.getElementById("resume-modal-close");
    const rModal = document.getElementById("resume-modal-backdrop");
    if (rClose && rModal) {
      rClose.addEventListener("click", () => rModal.classList.remove("open"));
      rModal.addEventListener("click", (e) => { if (e.target === rModal) rModal.classList.remove("open"); });
    }

    const rcClose = document.getElementById("recruiter-modal-close");
    const rcModal = document.getElementById("recruiter-modal-backdrop");
    if (rcClose && rcModal) {
      rcClose.addEventListener("click", () => rcModal.classList.remove("open"));
      rcModal.addEventListener("click", (e) => { if (e.target === rcModal) rcModal.classList.remove("open"); });
    }
  }

  // =========================================================================
  // STATUS BAR & PIXEL PET
  // =========================================================================
  initStatusBar() {
    const clockEl = document.getElementById("status-clock-text");
    const petEl = document.getElementById("status-pixel-pet");
    const petBubble = document.getElementById("pet-speech-bubble");

    const updateClock = () => {
      const d = new Date();
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (clockEl) clockEl.textContent = `🕒 ${timeStr}`;
    };
    updateClock();
    setInterval(updateClock, 1000);

    const petQuotes = [
      "Meow! Oscilloscopes are warmed up! ⚡",
      "Purr... Brewing single-origin pour-over ☕",
      "Tip: Press ` (backtick) for quick terminal!",
      "Zero race conditions detected in memory!",
      "Check out the STM32 NeuralScope case study! 🔬"
    ];

    if (petEl && petBubble) {
      petEl.addEventListener("click", () => {
        const randQuote = petQuotes[Math.floor(Math.random() * petQuotes.length)];
        petBubble.textContent = randQuote;
        petBubble.classList.add("show");
        if (window.soundEngine) window.soundEngine.playBeep(1200, 0.04);
        setTimeout(() => petBubble.classList.remove("show"), 3500);
        this.triggerAchievement("Pet the Cat", "Interacted with the desktop pixel companion!");
      });
    }
  }

  // =========================================================================
  // GLOBAL SHORTCUTS & EASTER EGGS
  // =========================================================================
  initGlobalShortcuts() {
    window.addEventListener("keydown", (e) => {
      // Toggle floating terminal with ` or Ctrl+K
      if (e.key === "`" || (e.ctrlKey && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        this.toggleFloatingTerminal();
      }

      // Konami Code Tracker
      if (e.key === this.konamiCode[this.konamiIndex]) {
        this.konamiIndex++;
        if (this.konamiIndex === this.konamiCode.length) {
          this.triggerKonamiParty();
          this.konamiIndex = 0;
        }
      } else {
        this.konamiIndex = 0;
      }
    });
  }

  triggerKonamiParty() {
    this.triggerAchievement("🎮 KONAMI CODE UNLOCKED", "Supercharge mode activated! Matrix snowfall ignited.");
    document.body.classList.toggle("tod-cyber");
    if (window.soundEngine) {
      window.soundEngine.playChime(true);
      window.soundEngine.play();
    }
  }

  triggerAchievement(title, desc) {
    const key = `${title}:${desc}`;
    if (this.achievementsUnlocked.has(key)) return;
    this.achievementsUnlocked.add(key);

    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <div style="font-size:1.4rem">🏆</div>
      <div>
        <div style="font-weight:700; font-size:0.9rem; color:var(--accent-amber)">${title}</div>
        <div style="font-size:0.78rem; opacity:0.85">${desc}</div>
      </div>
    `;
    container.appendChild(toast);

    if (window.soundEngine) window.soundEngine.playChime(true);

    setTimeout(() => {
      toast.style.transition = "opacity 0.4s ease, transform 0.4s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  }

  initTimeOfDaySync() {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
      document.body.className = "tod-morning";
    } else if (hour >= 12 && hour < 17) {
      document.body.className = "tod-day";
    } else if (hour >= 17 && hour < 20) {
      document.body.className = "tod-golden";
    } else {
      document.body.className = "tod-night";
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.app = new PortfolioApp();
  window.app.init();
});
