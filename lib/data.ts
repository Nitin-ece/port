export interface SkillItem {
  name: string;
  level: number;
  category: string;
  note: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  tagline: string;
  tags: string[];
  badge: string;
  iconName: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
  liveUrl: string;
  githubUrl: string;
  metrics: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  highlights: string[];
  tags: string[];
}

export interface TrackItem {
  title: string;
  artist: string;
  genre: string;
  bpm: number;
  baseFreq: number;
  url?: string;
}

export const PORTFOLIO_DATA = {
  profile: {
    name: "Nitin Mishra",
    tagline: "Crafting at the intersection of Silicon & Software",
    roles: ["Electronics Engineer", "Full-Stack Developer", "Embedded Systems", "Hardware Architect"],
    status: "[READY] Available for high-impact engineering roles & advisory",
    location: "India / Remote Worldwide",
    email: "nitin.mishra.work@gmail.com",
    github: "https://github.com/nitinmishra",
    linkedin: "https://linkedin.com/in/nitinmishra",
    twitter: "https://x.com/nitinmishra_dev",
    bio: [
      "I am an Electronics & Communication Engineer with a focus on high-performance software, real-time embedded firmware, and modern web systems. My engineering bridges the gap between bare-metal silicon and reactive digital experiences.",
      "From drafting multi-layer ARM Cortex-M PCB schematics and developing deterministic FreeRTOS sensor hubs to architecting resilient distributed web systems with TypeScript, Rust, and Node.js — I focus on turning complex physical and digital challenges into reliable infrastructure.",
      "When I am not analyzing bus signals with an oscilloscope or profiling React render trees, I spend time tuning audio DSP pipelines, brewing single-origin pour-overs, and contributing to open-source toolchains."
    ],
    motto: "CODE // CIRCUIT // COFFEE // REPEAT",
    currentlyLearning: [
      "Rust Embedded & async-embedded HAL",
      "RISC-V Microarchitecture Design",
      "WebGPU & Canvas Shader Pipelines",
      "TinyML & Quantized Neural Inference",
      "High-speed Differential Signal Integrity"
    ],
    benchNotes: [
      {
        id: "keyboard",
        title: "Custom Mechanical Keyboard",
        desc: "Hand-routed PCB with ATmega32U4 controller and custom QMK firmware."
      },
      {
        id: "rig",
        title: "100MHz Digital Logic Rig",
        desc: "Captured transient I2C bus arbitration collisions and solved microsecond race conditions."
      },
      {
        id: "synth",
        title: "CyberSynth Polyphonic Worklet",
        desc: "8-voice polyphonic DSP synthesizer with anti-aliased band-limited BLEP oscillators."
      }
    ]
  },

  skills: {
    software: [
      { name: "C / C++ (C++20)", level: 92, category: "Languages", note: "Firmware, Memory Safety, Algorithms" },
      { name: "TypeScript & JavaScript", level: 95, category: "Languages", note: "Modern Web, Node runtime, Next.js" },
      { name: "Python / AsyncIO", level: 90, category: "Languages", note: "Data pipelines, automation, test harnesses" },
      { name: "Rust", level: 82, category: "Languages", note: "Embedded Rust, safe concurrent systems" },
      { name: "React / Next.js", level: 94, category: "Frameworks", note: "State machines, interactive UI, SSR" },
      { name: "Node.js / Fastify", level: 88, category: "Frameworks", note: "REST, WebSockets, Microservices" },
      { name: "Docker & Linux Toolchain", level: 89, category: "DevOps", note: "Containerization, Shell scripting, CI/CD" },
      { name: "PostgreSQL & Redis", level: 85, category: "Databases", note: "Schema design, caching, time-series" }
    ] as SkillItem[],
    hardware: [
      { name: "STM32 & ARM Cortex-M", level: 94, category: "Microcontrollers", note: "HAL, Bare-metal registers, DMA, Timers" },
      { name: "ESP32 & FreeRTOS", level: 92, category: "Microcontrollers", note: "Dual-core task scheduling, Wi-Fi/BLE" },
      { name: "KiCad & Altium PCB Design", level: 88, category: "EDA / Hardware", note: "Multi-layer routing, impedance matching" },
      { name: "Serial Protocols (I2C, SPI, UART, CAN)", level: 96, category: "Protocols", note: "Bus arbitration, timing constraints, bit-banging" },
      { name: "Oscilloscopes & Logic Analyzers", level: 90, category: "Lab Diagnostics", note: "Signal integrity, glitch capture, FFT" },
      { name: "Soldering & SMT Assembly", level: 86, category: "Prototyping", note: "Hot air rework, 0603 passives, QFN packages" },
      { name: "FPGA & Verilog Basics", level: 75, category: "Digital Logic", note: "FSM state design, clock domains" }
    ] as SkillItem[]
  },

  projects: [
    {
      id: "neural-scope",
      title: "NeuralScope Edge AI Hub",
      category: "Embedded & Edge ML",
      tagline: "Real-time acoustic fault detection on ARM Cortex-M4 microcontroller.",
      tags: ["C++", "FreeRTOS", "TinyML", "STM32F4", "DSP", "KiCad"],
      badge: "FEATURED HARDWARE",
      iconName: "Cpu",
      summary: "An ultra-low-power industrial sensor node running quantized neural networks directly on a custom STM32 PCB to predict mechanical pump failures before breakdown.",
      problem: "Industrial vibration monitoring equipment often requires expensive high-bandwidth networking or proprietary cloud gateways, leading to latency and excessive power consumption.",
      approach: "Designed a compact 4-layer PCB with MEMS accelerometers and microphone front-end. Implemented CMSIS-NN DSP pipeline for real-time FFT feature extraction, feeding a lightweight int8 neural network running under 64KB RAM with FreeRTOS priority queues.",
      outcome: "Achieved 97.4% fault classification accuracy with sub-25ms inference latency and under 18mW power consumption on a single 3.7V LiPo battery.",
      liveUrl: "https://github.com/nitinmishra/neural-scope",
      githubUrl: "https://github.com/nitinmishra/neural-scope",
      metrics: ["<25ms Latency", "97.4% Accuracy", "18mW Power", "64KB RAM"]
    },
    {
      id: "retro-os-kernel",
      title: "RetroOS Web Terminal & Micro-Kernel",
      category: "Full-Stack & Systems",
      tagline: "Interactive virtual x86/RISC-V browser environment with custom shell.",
      tags: ["TypeScript", "WebAssembly", "C", "Canvas", "Web Workers"],
      badge: "CORE SOFTWARE",
      iconName: "Terminal",
      summary: "A high-performance simulated operating system shell in the browser featuring virtual filesystem (VFS), multitasking job control, and WebAssembly instruction decoding.",
      problem: "Traditional terminal emulators in the web are either simplistic string parsers or heavyweight sluggish virtual machines that take megabytes to load.",
      approach: "Engineered a custom modular kernel in TypeScript with a virtual memory manager, streaming VT100 ANSI escape parser, and cooperative task scheduling running on a Dedicated Web Worker with zero-copy SharedArrayBuffer rendering.",
      outcome: "Loads in <120ms, maintains rock-solid 60 FPS under heavy I/O streams, and powers educational systems programming labs for over 15,000+ users.",
      liveUrl: "https://github.com/nitinmishra/retro-os-kernel",
      githubUrl: "https://github.com/nitinmishra/retro-os-kernel",
      metrics: ["<120ms Load", "60 FPS Stream", "15k+ Users", "Zero Deps"]
    },
    {
      id: "omni-trace-iot",
      title: "OmniTrace Smart Telemetry Gateway",
      category: "IoT & Distributed Systems",
      tagline: "High-throughput CAN/Modbus to Cloud MQTT bridge with local offline buffer.",
      tags: ["Rust", "ESP32-S3", "MQTT", "TimescaleDB", "React", "Docker"],
      badge: "FULL-STACK IOT",
      iconName: "Radio",
      summary: "An end-to-end telemetry pipeline streaming 1,000+ sensor metrics per second from vehicle ECUs and solar inverters to a reactive analytics dashboard.",
      problem: "Remote field deployments experience frequent cellular network dropouts, leading to corrupted time-series data and missing historical sensor trends.",
      approach: "Wrote high-reliability firmware in Rust using embedded HAL for robust CAN bus parsing, backed by SPI Flash ring buffer for zero data loss during network outages. Built an accompanying reactive Next.js telemetry dashboard with WebSockets and TimescaleDB.",
      outcome: "Processed over 45,000,000 telemetry packets with 99.99% data integrity and automatic recovery across 120+ active field nodes.",
      liveUrl: "https://github.com/nitinmishra/omni-trace-iot",
      githubUrl: "https://github.com/nitinmishra/omni-trace-iot",
      metrics: ["45M+ Packets", "99.99% Integrity", "1000 msg/sec", "Zero Data Loss"]
    },
    {
      id: "cybersynth-dsp",
      title: "CyberSynth Polyphonic Web Synthesizer",
      category: "Audio DSP & Web Audio",
      tagline: "8-voice polyphonic subtractive synthesizer with custom oscillators & filters.",
      tags: ["Web Audio API", "AudioWorklet", "C++ / WASM", "Tailwind", "Canvas"],
      badge: "CREATIVE TECH",
      iconName: "Music",
      summary: "A studio-grade polyphonic software synthesizer running ultra-low latency DSP algorithms directly in the browser with MIDI controller support.",
      problem: "Standard web audio nodes suffer from jitter and latency when modulating fast filter envelopes and unison detuned waveforms.",
      approach: "Implemented custom AudioWorklet DSP processors with anti-aliased band-limited BLEP oscillators, 4-pole resonant ladder filter models, and an interactive real-time visual oscilloscope rendered on HTML5 Canvas.",
      outcome: "Achieved sub-5ms audio buffer latency with rich analog-modeled warmth, featured on WebAudio Weekly and GitHub Trending.",
      liveUrl: "https://github.com/nitinmishra/cybersynth-dsp",
      githubUrl: "https://github.com/nitinmishra/cybersynth-dsp",
      metrics: ["<5ms Latency", "8-Voice Poly", "Custom BLEP", "MIDI Ready"]
    }
  ] as ProjectItem[],

  experience: [
    {
      period: "2023 — PRESENT",
      role: "Lead Embedded & Full-Stack Systems Engineer",
      company: "Aether Dynamics & Robotics Labs",
      location: "Remote / Hybrid",
      highlights: [
        "Architected multi-core ESP32-S3 and STM32 firmware for autonomous telemetry rovers and sensor payloads.",
        "Engineered real-time browser control station using WebSockets, WebRTC low-latency video, and React.",
        "Reduced fleet sensor packet loss from 4.2% to 0.03% by introducing custom reliable UDP packet framing."
      ],
      tags: ["STM32", "C++20", "Rust", "WebSockets", "React", "KiCad"]
    },
    {
      period: "2021 — 2023",
      role: "Firmware & IoT Software Developer",
      company: "Nexus IoT Solutions",
      location: "Bengaluru, India",
      highlights: [
        "Designed schematic and 4-layer PCB layout for smart energy metering nodes with Modbus and RS-485 interfaces.",
        "Authored FreeRTOS tasks and low-power sleep state machines cutting standby power drain by 65%.",
        "Built internal automated hardware-in-the-loop (HIL) test suites with Python and logic analyzers."
      ],
      tags: ["FreeRTOS", "ESP-IDF", "Python", "MQTT", "Altium", "CAN Bus"]
    },
    {
      period: "2019 — 2021",
      role: "Junior Electronics Engineer & Web Developer",
      company: "MicroCore Technologies",
      location: "New Delhi, India",
      highlights: [
        "Programmed 8-bit and 32-bit AVR / PIC microcontrollers for industrial motor controllers and HMI displays.",
        "Developed customer diagnostic web portal with JavaScript, Node.js, and Chart.js for live sensor telemetry.",
        "Authored technical documentation, board schematics, and manufacturing gerber guidelines."
      ],
      tags: ["C", "AVR", "Node.js", "JavaScript", "I2C/SPI", "Eagle"]
    }
  ] as ExperienceItem[],

  musicTracks: [
    { title: "01. Beauty and the Beast", artist: "Stevie Wonder & Ariana Grande", genre: "Pop / Soundtrack", bpm: 84, baseFreq: 220, url: "/music/beauty and the beast.m4a" },
    { title: "02. Call Me Maybe", artist: "Carly Rae Jepsen", genre: "Dance Pop", bpm: 120, baseFreq: 261.63, url: "/music/call me maybe.m4a" },
    { title: "03. Hot N Cold", artist: "Katy Perry", genre: "Synth Pop", bpm: 132, baseFreq: 293.66, url: "/music/hot n cold.mp3" },
    { title: "04. Lush Life", artist: "Zara Larsson", genre: "Electropop", bpm: 98, baseFreq: 329.63, url: "/music/lush life.m4a" },
    { title: "05. Poker Face", artist: "Lady Gaga", genre: "Electro Dance", bpm: 119, baseFreq: 220, url: "/music/poker face.mp3" },
    { title: "06. Rockabye", artist: "Clean Bandit ft. Anne-Marie", genre: "Dancehall Pop", bpm: 102, baseFreq: 196, url: "/music/rockabye.m4a" },
    { title: "07. We Found Love", artist: "Rihanna ft. Calvin Harris", genre: "Electro House", bpm: 128, baseFreq: 261.63, url: "/music/we found love.m4a" }
  ] as TrackItem[],

  neofetch: `
       .---.          nitin@portfolio-workstation
      /     \\         --------------------------
     | () () |        OS: NitinOS x86_64 / Cozy Lofi Kernel 6.12
      \\  _  /         Host: Dual-Core Silicon & Breadboard Rig
       \`---\`          Uptime: Continuous Engineering & Coffee
      /     \\         Shell: zsh 5.9 / agy-term 2.0
     |       |        Resolution: 3840x2160 (Dual 4K Setup)
     |  | |  |        WM: Glassmorphic Floating HUD
     \`--\` \`--\`        Terminal: Retro CRT 80x25 with Scanlines
                      CPU: STM32F4 / Cortex-M4 + Core i9 Hyperthread
                      GPU: Custom Canvas Oscilloscope & WebGPU
                      Memory: 64KB RAM (Embedded) / 32GB (Host)
                      Palette: [■■■ Teal] [■■■ Amber] [■■■ Jade] [■■■ Rose]
`
};
