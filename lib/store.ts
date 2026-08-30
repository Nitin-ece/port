import { create } from "zustand";

export type InterfaceMode = "boot" | "cli" | "gui";
export type GuiSection = "home" | "about" | "skills" | "projects" | "experience" | "contact";
export type TimeOfDay = "morning" | "day" | "golden" | "night";

export interface WindowState {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  visible: boolean;
  closable?: boolean;
}

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  desc: string;
}

export const SECTION_CAMERA_TARGETS: Record<GuiSection, CameraState> = {
  home: { x: 0, y: 0, scale: 1 },
  about: { x: -28, y: -12, scale: 1.12 },
  skills: { x: 26, y: 16, scale: 1.18 },
  projects: { x: 30, y: -8, scale: 1.12 },
  experience: { x: -14, y: -24, scale: 1.15 },
  contact: { x: 18, y: 28, scale: 1.15 },
};

// Non-overlapping 3-column desktop layout with consistent 16px padding & gaps
const INITIAL_WINDOWS: Record<string, WindowState> = {
  nav: {
    id: "nav",
    title: "NAVIGATION — Fedora 40",
    x: 20,
    y: 70,
    width: 250,
    height: 320,
    zIndex: 10,
    minimized: false,
    maximized: false,
    visible: true,
    closable: false,
  },
  music: {
    id: "music",
    title: "AUDIO SYNTH // PipeWire",
    x: 20,
    y: 406,
    width: 250,
    height: 280,
    zIndex: 11,
    minimized: false,
    maximized: false,
    visible: true,
    closable: true,
  },
  about: {
    id: "about",
    title: "ABOUT — nitin@fedora",
    x: 286,
    y: 70,
    width: 530,
    height: 616,
    zIndex: 12,
    minimized: false,
    maximized: false,
    visible: true,
    closable: true,
  },
  terminal: {
    id: "terminal",
    title: "TERMINAL — [nitin@fedora ~]",
    x: 832,
    y: 70,
    width: 540,
    height: 360,
    zIndex: 20,
    minimized: false,
    maximized: false,
    visible: true,
    closable: true,
  },
  system: {
    id: "system",
    title: "SYSTEM MONITOR — htop.service",
    x: 832,
    y: 446,
    width: 540,
    height: 240,
    zIndex: 13,
    minimized: false,
    maximized: false,
    visible: true,
    closable: true,
  },
  motivation: {
    id: "motivation",
    title: "BENCHMARK & MOTIVATION",
    x: 832,
    y: 446,
    width: 540,
    height: 240,
    zIndex: 14,
    minimized: false,
    maximized: false,
    visible: false,
    closable: true,
  },
  projectDetail: {
    id: "projectDetail",
    title: "ENGINEERING CASE STUDY",
    x: 360,
    y: 80,
    width: 680,
    height: 560,
    zIndex: 35,
    minimized: false,
    maximized: false,
    visible: false,
    closable: true,
  },
  skillsHud: {
    id: "skillsHud",
    title: "TOOLCHAINS & HARDWARE LAB",
    x: 286,
    y: 70,
    width: 530,
    height: 616,
    zIndex: 15,
    minimized: false,
    maximized: false,
    visible: false,
    closable: true,
  },
  experienceTimeline: {
    id: "experienceTimeline",
    title: "CAREER TIMELINE & ARCHITECTURE",
    x: 286,
    y: 70,
    width: 530,
    height: 616,
    zIndex: 15,
    minimized: false,
    maximized: false,
    visible: false,
    closable: true,
  },
  contactNotebook: {
    id: "contactNotebook",
    title: "CONTACT NOTEBOOK & KEYS",
    x: 286,
    y: 70,
    width: 530,
    height: 616,
    zIndex: 15,
    minimized: false,
    maximized: false,
    visible: false,
    closable: true,
  },
};

interface PortfolioStoreState {
  mode: InterfaceMode;
  section: GuiSection;
  camera: CameraState;
  windows: Record<string, WindowState>;
  activeWindowId: string | null;
  topZIndex: number;
  timeOfDay: TimeOfDay;
  selectedProjectId: string | null;
  toasts: ToastMessage[];
  achievements: Set<string>;

  // Window Manager Actions
  setMode: (mode: InterfaceMode) => void;
  setSection: (section: GuiSection) => void;
  openWindow: (id: string) => void;
  closeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  moveWindow: (id: string, x: number, y: number) => void;
  toggleMinimizeWindow: (id: string) => void;
  toggleMaximizeWindow: (id: string) => void;
  openProjectCaseStudy: (projectId: string) => void;
  setTimeOfDay: (tod: TimeOfDay) => void;
  addToast: (title: string, desc: string) => void;
  removeToast: (id: string) => void;
}

export const usePortfolioStore = create<PortfolioStoreState>((set, get) => ({
  mode: "boot",
  section: "home",
  camera: SECTION_CAMERA_TARGETS.home,
  windows: INITIAL_WINDOWS,
  activeWindowId: "terminal",
  topZIndex: 30,
  timeOfDay: "night",
  selectedProjectId: null,
  toasts: [],
  achievements: new Set<string>(),

  setMode: (mode) => {
    set({ mode });
    if (typeof window !== "undefined") {
      localStorage.setItem("nitin_portfolio_mode", mode);
    }
  },

  setSection: (section) => {
    const camera = SECTION_CAMERA_TARGETS[section] || SECTION_CAMERA_TARGETS.home;
    const { windows } = get();

    // Contextually reveal section windows
    const updatedWindows = { ...windows };
    if (section === "home") {
      updatedWindows.about = { ...updatedWindows.about, visible: true, minimized: false };
      updatedWindows.skillsHud = { ...updatedWindows.skillsHud, visible: false };
      updatedWindows.experienceTimeline = { ...updatedWindows.experienceTimeline, visible: false };
      updatedWindows.contactNotebook = { ...updatedWindows.contactNotebook, visible: false };
    } else if (section === "about") {
      updatedWindows.about = { ...updatedWindows.about, visible: true, minimized: false };
      updatedWindows.skillsHud = { ...updatedWindows.skillsHud, visible: false };
      updatedWindows.experienceTimeline = { ...updatedWindows.experienceTimeline, visible: false };
      updatedWindows.contactNotebook = { ...updatedWindows.contactNotebook, visible: false };
    } else if (section === "skills") {
      updatedWindows.skillsHud = { ...updatedWindows.skillsHud, visible: true, minimized: false };
      updatedWindows.about = { ...updatedWindows.about, visible: false };
      updatedWindows.experienceTimeline = { ...updatedWindows.experienceTimeline, visible: false };
      updatedWindows.contactNotebook = { ...updatedWindows.contactNotebook, visible: false };
    } else if (section === "experience") {
      updatedWindows.experienceTimeline = { ...updatedWindows.experienceTimeline, visible: true, minimized: false };
      updatedWindows.skillsHud = { ...updatedWindows.skillsHud, visible: false };
      updatedWindows.about = { ...updatedWindows.about, visible: false };
      updatedWindows.contactNotebook = { ...updatedWindows.contactNotebook, visible: false };
    } else if (section === "contact") {
      updatedWindows.contactNotebook = { ...updatedWindows.contactNotebook, visible: true, minimized: false };
      updatedWindows.skillsHud = { ...updatedWindows.skillsHud, visible: false };
      updatedWindows.about = { ...updatedWindows.about, visible: false };
      updatedWindows.experienceTimeline = { ...updatedWindows.experienceTimeline, visible: false };
    }

    set({
      section,
      camera,
      windows: updatedWindows,
    });
  },

  openWindow: (id) => {
    const { windows, topZIndex } = get();
    const target = windows[id];
    if (!target) return;
    const nextZ = topZIndex + 1;

    set({
      windows: {
        ...windows,
        [id]: {
          ...target,
          visible: true,
          minimized: false,
          zIndex: nextZ,
        },
      },
      activeWindowId: id,
      topZIndex: nextZ,
    });
  },

  closeWindow: (id) => {
    const { windows } = get();
    const target = windows[id];
    if (!target || target.closable === false) return;

    set({
      windows: {
        ...windows,
        [id]: {
          ...target,
          visible: false,
        },
      },
      activeWindowId: null,
    });
  },

  focusWindow: (id) => {
    const { windows, topZIndex } = get();
    const target = windows[id];
    if (!target) return;
    const nextZ = topZIndex + 1;

    set({
      windows: {
        ...windows,
        [id]: {
          ...target,
          zIndex: nextZ,
        },
      },
      activeWindowId: id,
      topZIndex: nextZ,
    });
  },

  moveWindow: (id, x, y) => {
    const { windows } = get();
    const target = windows[id];
    if (!target) return;

    set({
      windows: {
        ...windows,
        [id]: {
          ...target,
          x,
          y,
        },
      },
    });
  },

  toggleMinimizeWindow: (id) => {
    const { windows } = get();
    const target = windows[id];
    if (!target) return;

    set({
      windows: {
        ...windows,
        [id]: {
          ...target,
          minimized: !target.minimized,
        },
      },
    });
  },

  toggleMaximizeWindow: (id) => {
    const { windows } = get();
    const target = windows[id];
    if (!target) return;

    set({
      windows: {
        ...windows,
        [id]: {
          ...target,
          maximized: !target.maximized,
        },
      },
    });
  },

  openProjectCaseStudy: (projectId) => {
    const { windows, topZIndex } = get();
    const target = windows.projectDetail;
    const nextZ = topZIndex + 1;

    set({
      selectedProjectId: projectId,
      windows: {
        ...windows,
        projectDetail: {
          ...target,
          visible: true,
          minimized: false,
          zIndex: nextZ,
        },
      },
      activeWindowId: "projectDetail",
      topZIndex: nextZ,
    });
  },

  setTimeOfDay: (tod) => set({ timeOfDay: tod }),

  addToast: (title, desc) => {
    const key = `${title}:${desc}`;
    const { achievements } = get();
    if (achievements.has(key)) return;

    achievements.add(key);
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, title, desc }],
      achievements: new Set(achievements),
    }));

    setTimeout(() => {
      get().removeToast(id);
    }, 4500);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
