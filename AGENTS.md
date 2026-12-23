# AGENTS.md — takt (Bank Heist Keynote Game)

## 1. Project Identity & Core Pillar

- **Concept:** You are an undercover mule giving a high-stakes presentation at a bank's HQ while secretly hacking their internal servers through the speaker network.
- **The Product (`takt`):** A presentation remote control with an integrated screen for viewing speaker notes. In-game, `takt` is your physical covert tool—showing your teleprompter notes *and* your secret hacking interface at the same time.
- **Golden Rule (Non-Negotiable):** Build a genuinely fun, chaotic, goofy game first—**never** a stiff corporate advergame or product demo. `takt` is the comedic heist prop that makes the gameplay mechanic work, not a marketing billboard.
- **Time Constraint:** 3-hour vibe-coded build. Prioritize a playable, juicy core loop immediately. Add features, minigames, and randomization incrementally.

---

## 2. The 3-Screen Layout

All three views are visible simultaneously to create split-brain tension:

```text
+-----------------------------------+-----------------------------------+
|        PRESENTATION SCREEN        |           AUDIENCE VIEW           |
|  (What the bank execs see:        |  (Paper-cutout boardroom crowd:   |
|   corporate slides, fake charts,  |   Engaged / Bored / Suspicious    |
|   glitches when you mess up)      |   + live reactions & meter)       |
+-----------------------------------+-----------------------------------+
|                        TAKT DEVICE SCREEN                             |
|   [ Speaker Notes (TypeRacer) ]   |   [ Secret Hack Minigame Panel ]  |
|   Live text stream you must type  |   Fake-but-grounded terminal/UI   |
|   smoothly without stalling       |   (error codes, bypasses, steps)  |
+-----------------------------------+-----------------------------------+
```

1. **Presentation Screen:** Corporate bank slides synced to your speech progress. Reacts to your performance (e.g., confident charts when flowing, awkward typos or accidental terminal leaks/glitches when you screw up).
2. **Audience View:** Live crowd reading your vibe across three states:
   - **Engaged** (nodding, smiling, clapping)
   - **Bored** (yawning, checking watches, slouching)
   - **Suspicious** (primary fail state—squinting, leaning in, whispering, calling security)
3. **takt Screen:** Stylized handheld presentation clicker with an integrated display split between:
   - **Speaker Notes:** TypeRacer-style prompt you type to keep talking.
   - **Hacking Panel:** Sequential spy/heist minigames using realistic-feeling tech flavor (e.g., `ERR_403_VAULT_LOCK`, `TLS_HANDSHAKE_TIMEOUT`, `PORT_443_ROUTING`, `AUTH_TOKEN_DRIFT`), while staying fast and arcade-fun.

---

## 3. Core Gameplay Loop & Input Design

### Loop
- Keep the presentation flowing by typing speaker notes continuously while completing hacking minigames to breach the bank's servers before the presentation ends.
- **Suspicion triggers:**
  - Typing mistakes / gibberish
  - Pausing too long between words
  - Stopping abruptly mid-sentence (classic "why did the speaker freeze?" moment)
  - Failing a hack step (triggers an audible error beep or brief slide glitch)
- **Win:** Complete all hack stages and wrap the speech before suspicion hits 100%.
- **Lose:** Suspicion hits 100% (security storms the podium) or the speech finishes before the hack completes.

### Input Routing (Keyboard + Mouse Hybrid)
- **Speech** uses the keyboard (continuous typing).
- **Hacking minigames** use **mouse, keyboard, or both**, depending on the minigame.
- **Critical Rule:** Prevent keyboard collisions between typing speech and keyboard-based minigames. Use an explicit, unmistakable active-focus indicator on the `takt` screen (e.g., clicking into a keyboard minigame or holding/toggling a quick focus key like `Tab` / `Esc`) so keystrokes always route predictably—and remember that switching focus away from speech naturally creates a risky pause that builds suspicion!

---

## 4. Art Direction, Tone & Juice

- **Visual Style:** **Paper Mario meets Operation: Tango**
  - *Stage, Slides & Audience (Paper Mario):* Layered 2.5D pop-up diorama built with crisp SVG/HTML cutouts, bold dark outlines, paper drop shadows, 3D card-flip/tilt animations (`rotateX` / `rotateY`), and exaggerated comedic expressions.
  - *takt Device & Hacking UI (Operation: Tango):* Bold spy-thriller geometry, high-contrast colors, tactile clicker hardware frame, clean vector telemetry, and snappy tactical micro-interactions.
- **Tone:** Chaotic, fast, goofy corporate heist comedy. High energy, punchy copy, absurd corporate jargon paired with frantic hacker panic.
- **Copy & Punctuation:** Write all UI and display text—slide decks, audience quips, HUD labels, buttons, and overlays—with proper capitalization and punctuation (standard English sentence/title case, never all-lowercase). Keep only the product brand name `takt` and the typeable speaker notes script lowercase (speaker notes still keep punctuation for natural pause breaks, just no capitals so typing stays fluid).
- **High-ROI Juice (Prioritize Early):**
  - Procedural **Web Audio API** sound effects (clicky keystrokes, slide clicker snaps, synth hack chimes, error buzzers, audience murmurs/gasps, rising tension pulse). Zero external audio hunting.
  - Spring-based animations (`motion/react`), screen shake on mistakes/glitches, pop-up comic reaction bubbles from the audience, and dramatic lighting/color shifts as suspicion climbs.

---

## 5. Recommended Tech Stack (3-Hour Speedrun)

- **Framework:** Vite + React + TypeScript
- **Styling:** Tailwind CSS (fast layout, bold borders, paper shadows, tactical UI)
- **Animation:** `motion` (Framer Motion) for 2.5D Paper Mario flips, squash-and-stretch, and snappy UI transitions
- **Icons:** `lucide-react` for crisp Operation: Tango–style spy/UI icons
- **Visual Assets:** Inline/component SVGs + CSS 3D transforms (instant iteration, crisp at any resolution, easy to animate by state)
- **Audio:** Lightweight procedural Web Audio API synthesizer module (`src/audio/sfx.ts`)

---

## 6. Architecture & Future-Proofing (Randomization Later)

Keep the engine decoupled from content so features and randomization can be dropped in cleanly without rewriting core logic:

- **Modular Minigame Contract (`src/minigames/`):**
  - Every hacking minigame should conform to a simple shared component interface (e.g., `onSuccess`, `onFail`, `onProgress`, `inputMode: 'mouse' | 'keyboard' | 'hybrid'`, `isFocused`).
  - Register minigames in a central registry (`src/minigames/registry.ts`) so adding or shuffling minigames is a one-line change.
- **Data-Driven Speeches & Slides (`src/data/`):**
  - Store speeches, slide visuals/titles, and audience reaction quips as plain typed data structures.
  - Start with 1–2 tightly written handcrafted runs for the 3-hour build; keep selection abstracted behind a loader function so randomized speeches, dynamic slide decks, and shuffled minigame sequences can be added later with zero engine refactor.
- **Centralized Game State:**
  - Keep core loop state minimal and readable: `phase` (`title | playing | won | lost`), `suspicion` (`0–100`), `audienceMood` (`engaged | bored | suspicious`), `speechProgress`, `hackStage`, `activeFocus` (`speech | hack`).

---

## 7. Build Order & Working Rules for Agents

Build strictly in playable vertical slices—the app must run and be playable after every step:

1. **Slice 1 — Core Skeleton:** 3-screen layout, working TypeRacer speaker notes, suspicion meter (typos + idle/abrupt pause detection), 1 mouse-based hack minigame, win/lose screens.
2. **Slice 2 — Paper Mario x Tango Juice:** Animated SVG audience cutouts with mood states, dynamic corporate slides that react/glitch, tactile `takt` hardware bezel, Web Audio SFX, screen shake, and transitions.
3. **Slice 3 — Minigame Variety:** Add 2–3 distinct hacking minigames mixing mouse, keyboard, and hybrid controls with clean focus switching.
4. **Slice 4 — Replayability (Later):** Randomized speech segments, shuffled minigame playlists, escalating difficulty modifiers, and score/rank screen.

### Agent Guardrails
- Keep changes small, direct, and modular—avoid over-engineering or dead abstractions.
- Prefer existing libraries (`motion`, `lucide-react`, Tailwind) over hand-rolling complex primitives.
- Never block progress waiting for external art/audio files; synthesize with SVG, CSS, and Web Audio.
- Always verify the dev build compiles cleanly after edits.
