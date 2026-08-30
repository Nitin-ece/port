# Page-Wise Overview — Elements, View, Motion & Optimization

For each page: what's on it, how the camera/composition works, how to keep it from feeling like a static image, and how to optimize it. A global "cool features" and architecture section follows at the end.

---

## 0. Boot Screen

**Elements**
- Full-black background, monospace font, faint CRT scanline overlay
- Typed boot log lines, blinking cursor, final `sudo dnf install interface` prompt with `[1] cli [2] gui` choice

**View**
- Full-viewport, no chrome, nothing else on screen — total focus

**Make it not static**
- Lines type in at slightly randomized speed (not a uniform typewriter) so it reads like a real log, not an animation loop
- Occasional flicker/jitter on the CRT overlay (subtle, 1-2% opacity shift)
- Cursor blinks at true terminal rate (~530ms); on interaction, a soft key-press sound per keystroke
- Skippable — holding any key fast-forwards the log, so returning/impatient visitors aren't stuck

**Optimize**
- This is your **first paint** — keep it to inline CSS/SVG only, zero external image loads, so it renders instantly while heavier GUI assets preload silently behind it
- Use this screen's forced user-gesture to also unlock the Web Audio context for the music player, so autoplay works the instant GUI loads

---

## 1. Home

**Elements**
- Full wide room scene (desk, window, bed, bookshelf)
- Header (name, role tags)
- Nav window (glass), open by default
- Music player (glass, bottom-left)
- Status bar (glass, bottom-right)
- Terminal-access icon

**View**
- Widest, most "zoomed out" camera angle — the establishing shot every other section pans away from and returns to

**Make it not static**
- Parallax: mountains drift slowest, midground room drifts a little, desk items drift most, on mouse-move or gyroscope (mobile)
- Ambient loops: fairy lights twinkle on a slow random cycle, steam rises from the coffee mug, snow drifts past the window, monitor screens flicker with scrolling code
- A subtle "breathing" animation on the sleeping character (slow rise/fall) sells that the scene is alive, not a photo
- Idle pixel pet occasionally does a small animation (stretch, blink) every 10-20s at random

**Optimize**
- This is the only scene that must be fully loaded before interaction — preload it eagerly, lazy-load all five other scenes in the background once Home is visible
- Cap parallax layers at 3-4; more layers add GPU cost without a perceptible gain
- Serve as WebP with an AVIF fallback check

---

## 2. About

**Elements**
- Bookshelf/corkboard close-up
- About.me glass window: bio text, "currently learning" list, a personal one-liner
- Same persistent chrome (nav, player, status bar, terminal icon)

**View**
- Camera pans/zooms from Home's wide shot into the bookshelf corner — a directional move, not a hard cut

**Make it not static**
- Pan/zoom transition uses easing (ease-in-out, ~600-800ms) so it feels like a camera move, not a slide
- Sticky notes and books are individually hoverable — hovering a book nudges it slightly and can reveal a tooltip/fact (a nice easter-egg layer without cluttering the main bio)
- Text in the about.me window fades/types in on first view rather than appearing instantly

**Optimize**
- Reuse the Home scene's DOM chrome components exactly (nav, player, status bar) — only the background image and the content window's children should re-render, keeping transitions cheap
- Bio text lives as real semantic HTML (h1/p tags) inside the glass window for SEO/accessibility, never inside the image

---

## 3. Skills

**Elements**
- Dual-monitor close-up
- Left "monitor app window": languages/frameworks list
- Right "monitor app window": hardware/embedded skills list
- Skill levels shown as oscilloscope-style bar traces rather than plain progress bars

**View**
- Camera pushes in tight on the desk, monitors fill most of the frame

**Make it not static**
- Skill bars animate in like a trace being drawn left-to-right on load (matches the oscilloscope motif already in your reference art)
- Monitor screens show a very slow, looping fake code/circuit scroll in the background of each "app window," like the screens are actually on
- Hovering a skill highlights just that bar and dims the rest slightly, drawing focus

**Optimize**
- Keep the "scrolling code" background effect to CSS animation or a small looping sprite, not a video file — much lighter
- Group skills into 3-4 categories max per monitor so the section stays scannable at a glance, which also keeps the DOM light

---

## 4. Projects (3-4 featured)

**Elements**
- Corkboard/drawer close-up, one physical object per project (pinned card / labeled folder)
- Clicking an object opens a floating case-study window: title, hook, tech tags, problem→approach→outcome, live/repo links, a screenshot

**View**
- Medium-close camera on the corkboard/desk area; objects are laid out left-to-right or in a small grid matching the number of projects

**Make it not static**
- Each object has a hover state: slight lift + soft glow/shadow, like it's being picked up off the board
- Opening a case study animates the window growing outward from the clicked object's position (not a generic centered pop-up) — ties the interaction physically to the room
- Only one case-study window open at a time; closing one animates it shrinking back into its object

**Optimize**
- Load project screenshots lazily, only when their case-study window is actually opened, not upfront
- Keep case-study copy tight (2-3 sentences per section as scoped) so the window doesn't require internal scrolling on most screens

---

## 5. Experience

**Elements**
- Wall corkboard/calendar close-up styled as a vertical timeline
- Pinned entries connected by string; each entry = role title, company, dates, 1-2 line summary

**View**
- Camera framed vertically-biased even in a landscape composition, since this is inherently a top-to-bottom timeline

**Make it not static**
- Entries reveal progressively as the user scrolls or clicks through pins (staggered fade/slide-in), rather than all appearing at once
- The connecting string can subtly animate drawing itself between pins on first load
- Clicking a pin expands that entry's detail inline (accordion-style) instead of opening a separate window, keeping the timeline metaphor intact

**Optimize**
- If the timeline is long, virtualize/only render entries near the viewport rather than mounting the full list at once
- This section benefits from `prefers-reduced-motion` fallback — swap staggered reveal for a simple instant list

---

## 6. Contact

**Elements**
- Notebook/phone close-up
- Real form (name, email, message), direct email, resume download button, social icons (GitHub, LinkedIn, X, email)

**View**
- Tight close-up on the notebook page, framed like you're looking down at the desk

**Make it not static**
- Form fields are styled as "handwriting" on the notebook page (custom pixel-font input styling) rather than generic input boxes
- On successful submit, a small stamp/doodle animation appears on the page ("sent ✓") instead of a plain success banner
- Social icons have a tiny bounce/glow on hover, matching the tactile feel of the rest of the room

**Optimize**
- Form should submit via a lightweight backend (Formspree/Resend/serverless function) with client-side validation before submit, so there's no wasted round-trip on obviously invalid input
- Resume download should be a static pre-generated PDF, not generated on the fly, for instant response

---

## Cool features worth adding (cross-cutting)

- **Time-of-day sync:** subtly shift the room's lighting/color grade based on the visitor's local clock (matches the "10:47" clock detail already in your reference art) — small CSS filter/overlay change, big perceived polish
- **Achievement/easter-egg system:** small toast notifications for discovering hidden things (`sl` command, hovering the pixel pet enough times, finding a hidden book) — gives repeat visitors a reason to poke around
- **Konami code or secret command:** unlocks a fun visual (e.g. it starts snowing indoors, or the character wakes up and waves) — cheap to build, very shareable
- **Custom pixel cursor** in GUI mode for full immersion (with a normal cursor fallback for accessibility)
- **Sound design, opt-in:** soft key-click in CLI mode, faint ambient room tone (rain/wind) in GUI mode, both mutable from the music player
- **"Skip to essentials" link:** a small, always-visible link for time-pressed recruiters that jumps straight to a plain-text resume/contact view, bypassing the whole experience — protects you from losing busy visitors to a slow, delightful site

---

## Architecture recap

- **Framework:** Next.js + TypeScript, Vercel deploy
- **Styling:** Tailwind + `image-rendering: pixelated`, `backdrop-filter: blur()` for glass panels
- **Animation:** Framer Motion for pans/crossfades/staggered reveals; CSS animation for lightweight ambient loops (lights, steam, snow)
- **Terminal:** custom command parser (shared between full CLI mode and the floating in-GUI terminal) so command logic is written once
- **Audio:** Howler.js for playback + playlist, Web Audio AnalyserNode for the visualizer
- **State:** Zustand — tracks interface mode, active section, music state, terminal open/closed, discovered easter eggs
- **Content:** projects/experience/skills data in local JSON or MDX, decoupled from layout components, so updating content never touches animation/layout code
- **Data flow:** one `SceneShell` component renders persistent chrome (nav, player, status bar, terminal icon) and swaps only the background image + active content window based on the current section in global state — this is what keeps the "one continuous room" feeling instead of separate pages
