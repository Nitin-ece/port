# PRD — Dual-Interface Pixel-Art Portfolio (CLI + GUI)

**Owner:** Nitin Mishra
**Tone:** Hybrid — professional core, playful flourishes
**Art pipeline:** DALL-E / ChatGPT image
**Status:** Draft v1

---

## 1. Vision

A portfolio that greets every visitor with a real terminal boot sequence, lets them choose how they want to explore (typing commands or clicking through a cozy illustrated "hacker bedroom"), and keeps that choice consistent throughout. The GUI mode is one continuous pixel-art room where the "camera" moves to a new part of the room for each section, while a persistent glass-morphic shell (nav, music player, status bar) never moves. A terminal is always one click away, even inside GUI mode.

**Differentiator:** most developer portfolios pick either "quirky terminal" or "pretty visual site." This does both, and treats the terminal as a first-class citizen inside the visual mode instead of a gimmick you leave behind.

---

## 2. Sections to include

| # | Section | Exists as room area | Primary goal |
|---|---|---|---|
| 0 | Boot / Mode select | Black terminal screen | Set tone, let user pick CLI or GUI, unlock audio |
| 1 | Home | Wide desk + window shot | Establish identity, mood, entry point to nav |
| 2 | About | Bookshelf / sticky-note wall | Who you are, how you work, personality |
| 3 | Skills | Dual-monitor close-up | Tech stack, shown as "what's running on screen" |
| 4 | Projects | Corkboard / desk drawers | 3–4 deep-dive case studies |
| 5 | Experience | Wall calendar / corkboard timeline | Roles, timeline, milestones |
| 6 | Contact | Notebook / phone on desk | Get in touch, socials, resume download |

Plus two systems that run **across every section**, not tied to one screen:
- **Music player** (bottom-left glass widget, persistent)
- **Terminal access** (icon in the shell, persistent)

---

## 3. Global / persistent systems

### 3.1 Boot sequence (first thing every visitor sees)
- Black screen, monospace green-on-black, scanline/CRT flicker overlay
- Typewriter-speed fake boot log (`[ OK ] Mounted /home/nitin`, `[ OK ] Starting lofi.service`, etc.), ~2–3s total, skippable with any keypress
- Ends on a live prompt:
```
nitin@portfolio:~$ sudo dnf install interface
Resolving dependencies...
Choose your interface:
  [1] cli   - terminal, for people who type
  [2] gui   - visual, for people who click
> _
```
- Choice is saved (localStorage) so returning visitors skip straight to their mode
- First keystroke here also unlocks the Web Audio context, so music can autoplay the moment GUI mode loads (browsers block autoplay-with-sound until a user gesture — this is that gesture)

### 3.2 Accessing the terminal from inside GUI mode
This was one of your open questions — recommended approach:
- A small terminal icon sits permanently in the top-right of the shell (next to or inside the nav window's title bar), styled like a taskbar icon
- Clicking it **does not navigate away** — it spawns a floating, draggable terminal window on top of the current GUI scene (like opening an app on a desktop), with its own title bar (`terminal — nitin@portfolio`) and a close (×) button
- Same command parser and command set as full CLI mode runs inside this floating window
- Keyboard shortcut for power users: `` ` `` (backtick) or `Ctrl+K` toggles it open/closed from anywhere in GUI mode
- Running `gui` while in full CLI mode transitions back into the visual shell; closing the floating terminal in GUI mode just closes the window, it never destroys GUI state underneath

### 3.3 Music player (persistent, bottom-left)
- Glass panel, always visible, same position on every section
- Shows: track title (marquee if long), play/pause, prev/next, a live waveform/bar visualizer driven by Web Audio's AnalyserNode
- Clicking the panel expands it upward into a playlist list (glass dropdown) — track list, click to jump, volume slider
- Autoplays (muted-safe fallback) once the boot-screen gesture unlocks audio; visible mute toggle for anyone who doesn't want sound

### 3.4 Status bar (bottom-right, repurposed from decorative widgets)
Rather than fake ambient stats, make these real and interesting:
- A small "system stats" readout: live local time (visitor's browser time, matches the room's day/night lighting later if you build that), GitHub contribution streak pulled from the GitHub API, or a simple "uptime since last deploy" counter
- The pixel pet stays purely decorative — idle animation, maybe reacts on hover/click with a small speech bubble easter egg

---

## 4. CLI mode — structure

### 4.1 Command tree
```
help                  → lists all commands
about_me              → bio, same content as GUI About section
tech_stack            → skills list, grouped (languages / frameworks / hardware / tools)
projects              → lists project names, `projects <name>` opens detail
projects <name>       → full case study for one project
experience            → timeline of roles
contact               → email, socials, resume link
resume                → triggers resume PDF download
whoami                → short one-liner identity + role tags
neofetch              → ASCII-art system-info card that doubles as an at-a-glance skills/stats summary
music                 → shows now-playing, `music next` / `music pause` / `music list`
gui                   → transitions into GUI mode
clear                 → clears terminal
sudo dnf install coffee   → easter egg, playful response
ls / cat resume.txt   → filesystem-flavored aliases for resume / contact, for people who "ls" out of habit
sl                     → easter egg (classic steam-train joke) for the terminally curious
```

### 4.2 Behavior requirements
- Command history via ↑ / ↓
- Tab-completion against the known command list
- Unknown command → friendly error with a "did you mean…" suggestion
- Every command's output is real, readable DOM text (this doubles as your SEO/accessible content layer)
- Blinking block cursor, monospace font, green/amber-on-black default theme (could offer a `theme` command later as a stretch goal)

---

## 5. GUI mode — section-by-section spec

Each entry below has: **layout**, **content**, **interaction**, and a **DALL-E prompt** for the background scene. All prompts share a locked style block — reuse it verbatim in every prompt so the six scenes stay visually consistent. Because DALL-E doesn't guarantee pixel-perfect character/palette consistency across separate generations the way Midjourney's `--cref` does, see §7 for a mitigation plan.

**Shared style block** (paste at the start of every prompt):
> "32-bit pixel art, cozy lofi bedroom interior, warm indoor lighting mixed with cool blue evening light from a large window, snowy mountain village visible through the window, wooden desk and furniture, string fairy lights, muted warm palette with teal and amber accents, slightly elevated 3/4 perspective, no text or UI elements rendered in the image, no watermark, highly detailed pixel shading, consistent single male character with short dark hair wearing a navy hoodie"

---

### 5.1 Home
**Layout:** the full wide room shot — desk, window, bed, bookshelf all visible at once. This is the "establishing shot."
**Content:** name, role tags, one-line tagline, a subtle prompt to explore (e.g. a blinking `> select a section` in the nav window).
**Interaction:** ambient motion only — parallax on mouse move, twinkling fairy lights, steam rising from the coffee mug, snow drifting outside the window. Nav window is open by default.
**Image prompt:**
> [shared style block] + "wide shot of the entire bedroom scene, dual-monitor desk on the left with code and a circuit diagram glowing on screen, a sleeping figure in bed on the right under a patchwork blanket, bookshelf and pinned sticky notes on the back wall, warm desk lamp lit, evening mountain view through the window, cinematic wide composition"

### 5.2 About
**Layout:** camera pans/zooms toward the bookshelf and sticky-note wall; desk recedes to the edge of frame.
**Content:** real bio text in a glass "about.me" window (professional core: what you do and how; playful flourish: a "Code. Circuit. Coffee. Repeat." style personal line), a short "currently learning" list, maybe a fun fact.
**Interaction:** clicking a book on the shelf could reveal a small factoid/easter egg (stretch goal); character could be shown awake/turned toward the viewer here instead of asleep, for a "getting to know you" feel.
**Image prompt:**
> [shared style block] + "close-up view of a wooden bookshelf and corkboard wall, pinned handwritten sticky notes, small motivational quotes, a shelf with electronics books and a small potted plant, warm fairy lights draped along the shelf edge, cozy intimate framing, character partially visible at the edge of frame looking toward the viewer"

### 5.3 Skills
**Layout:** close-up on the two monitors on the desk.
**Content:** skills grouped and displayed *as if running in the apps on screen* — left monitor = code editor window listing languages/frameworks with small proficiency indicators styled like oscilloscope bars; right monitor = a circuit-design tool listing hardware/embedded skills (matches your "electronics engineer" identity).
**Interaction:** hovering a skill highlights its "app window"; skill bars animate in like an oscilloscope trace on load.
**Image prompt:**
> [shared style block] + "close-up of a two-monitor desk setup, left screen showing a dark-themed code editor with colorful syntax-highlighted text, right screen showing a circuit schematic diagram with glowing green traces, an oscilloscope and small microcontroller board beside the keyboard, warm desk lamp light spilling across the desk, shallow depth of field feel"

### 5.4 Projects (3–4 featured)
**Layout:** camera pulls back slightly to the desk's corkboard/drawers area — each project = a physical object (a pinned card, an open notebook page, a small labeled box).
**Content per project:** name, one-line hook, tech tags, 2–3 sentence case study (problem → approach → outcome), links (live/repo). Clicking an object opens a floating "app window" with the full case study, screenshot, and links — same window styling as the About panel for consistency.
**Interaction:** hover = slight lift/glow on the object; click = window opens; only one project window open at a time.
**Image prompt:**
> [shared style block] + "close-up of a corkboard above a wooden desk with several pinned index cards and small labeled sticky notes arranged in a grid, a small circuit board and a soldering iron resting nearby, desk drawers slightly open with folders visible, warm overhead light, tidy but lived-in workspace feel"

### 5.5 Experience
**Layout:** camera moves to a wall calendar / corkboard section styled as a vertical timeline — pinned notes connected by string, like the notebook's "TODAY / IDEAS" page brought to wall scale.
**Content:** roles/timeline entries (title, company, dates, 1–2 line summary), most recent at top or bottom (decide based on scroll direction).
**Interaction:** scrolling or clicking a pin expands that entry's detail inline; a thin string/thread visually connects entries in order.
**Image prompt:**
> [shared style block] + "close-up of a wall-mounted corkboard calendar with several photographs and note cards pinned in a vertical line connected by red string, a small desk lamp casting warm light across the board, faint circuit-diagram sketch pinned in one corner, cozy nostalgic feel"

### 5.6 Contact
**Layout:** camera settles on the open notebook / desk phone area.
**Content:** a real contact form (name, email, message) styled as a notebook page you're "writing on," plus direct email, resume download button, and social icons (GitHub, LinkedIn, X, email) matching the ones already in the reference image.
**Interaction:** form submits via a backend (e.g. Formspree/Resend); success state shown as a little "message sent" stamp/doodle on the notebook page.
**Image prompt:**
> [shared style block] + "close-up of an open notebook on a wooden desk with a handwritten to-do list and a small hand-drawn circuit sketch, a pen resting on the page, a smartphone lying beside it, warm desk lamp light, small potted succulent nearby, cozy still-life composition"

---

## 6. Copy tone guide (hybrid)

- **Headlines / labels / nav / command names:** clean, professional, no jokes (e.g. "Electronics Engineer · Developer · Problem Solver")
- **Body copy in About / project case studies:** professional substance, plain language, first person
- **Micro-copy / easter eggs / empty states / terminal flavor text:** where the personality lives — playful command responses (`sudo dnf install coffee` → a fun one-liner), loading messages, 404s, the pixel pet's hover reaction
- Rule of thumb: anything a recruiter skims (headlines, project outcomes, contact) stays professional; anything a curious visitor digs for (terminal easter eggs, hover states) can be playful

---

## 7. Asset production plan & DALL-E consistency risk

**Risk:** DALL-E generates each image independently — running all six prompts separately will likely produce six scenes with slightly different color grading, character proportions, and window/furniture placement.

**Mitigation, in order of preference:**
1. Generate the **Home** wide-shot first, get it exactly right, then use ChatGPT's image *edit* capability ("edit this image: zoom into the bookshelf area, keep everything else the same style") for each subsequent section instead of fresh prompts — this reuses the actual pixels/palette rather than re-imagining them.
2. If edits drift too much, generate all six normally, then do a manual pixel-art cleanup pass (Aseprite) to unify palette and character proportions — budget time for this, it's the single highest-effort part of the whole project.
3. Fallback: build the room from a pre-made pixel-art tileset/asset pack and compose the six camera angles yourself in an editor — slower up front, perfectly consistent forever, and easiest to update later (e.g. swapping a project's sticky note text).

---

## 8. Non-functional requirements

- **Accessibility:** every piece of content that appears in the art (bio, skills, project text) must also exist as real, readable DOM text — not baked into the image. Full keyboard navigation for both CLI and GUI modes. Respect `prefers-reduced-motion` (disable parallax/Ken Burns pans).
- **SEO:** since content is DOM-based per the above, standard meta tags + OG image (a cropped Home scene) will work fine despite the visual complexity.
- **Performance:** WebP for all scene images, lazy-load non-active scenes, preload only the Home scene on first paint.
- **Mobile:** this composition is desktop-first. Plan a simplified mobile mode — cropped portrait scene per section, nav collapses to a bottom tab bar, CLI mode becomes the recommended default on small screens if GUI doesn't hold up.
- **Audio:** must comply with autoplay policies — the boot screen's first keypress/click is the unlock gesture; always ship a visible mute control.

---

## 9. Open questions

1. Do you want a day/night or seasonal variant of the room (e.g. matches visitor's local time), or one fixed evening mood throughout?
2. Should the floating terminal-in-GUI be a single instance (one window, reused) or allow multiple terminal windows open at once?
3. For the Projects section — do you have the 3–4 projects picked already, or do you want help selecting/writing the case studies next?
4. Contact form backend — do you have a preference (Formspree, Resend, a custom API route) or should I recommend one?

---

## 10. Build order (recap)

1. Content: finalize bio, 3–4 project write-ups, experience timeline, contact copy, full CLI command outputs
2. Boot sequence + full CLI mode (also serves as the mobile/low-power fallback)
3. GUI shell (nav, music player, status bar) + Home scene end-to-end
4. Remaining 5 scenes + content windows
5. Terminal-in-GUI + music player polish (visualizer, playlist)
6. Accessibility, performance, mobile pass
7. Launch: domain, OG image, favicon
