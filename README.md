# CALLIGRAPHY ARCHIMEDES

**Game ID:** G1522  
**Genre:** 2D Physics Puzzle  
**Platform:** Desktop Browser (HTML5 Canvas)

---

## Game Description

**CALLIGRAPHY ARCHIMEDES** is a single-screen, rotation-driven 2D physics puzzle game set inside hand-inked scroll parchment studios. Players operate antique bronze Archimedes screw-pumps to lift water parcels through channels into upper cisterns while compensating for cyclic thermal expansion and contraction and avoiding moving blotting ink spills.

## Gameplay Objective

Align and rotate the Archimedes screw-pumps in each parchment studio to lift the required number of water parcels into the Upper Cistern before ink obstructions or misalignments cause too many parcels to be lost.

---

## Controls

| Action | Keyboard | Mouse |
| :--- | :--- | :--- |
| Select Archimedes Screw | `Tab` | Left-click on screw |
| Rotate Clockwise | `D` / `ArrowRight` / `E` | Mouse wheel down |
| Rotate Anticlockwise | `A` / `ArrowLeft` / `Q` | Mouse wheel up |
| Adjust Inclination (Align) | `W` / `ArrowUp` & `S` / `ArrowDown` | — |
| Pause / Resume | `P` / `Escape` | Click Pause menu buttons |
| Restart Level | `R` | Click Restart in Pause |
| Campaign Scrolls (Level Select) | `L` (or `0`–`4` in Level Select) | Click level cards |
| Menu Navigation | `ArrowUp` / `ArrowDown` + `Enter` | Hover & Left-click |

---

## Five-Level Campaign

| Level | Name | Description |
| :--- | :--- | :--- |
| **0** | **Training Studio** | Interactive 6-step onboarding teaching selection, CW/CCW rotation, alignment, water lifting, thermal & ink indicators, and restart. |
| **1** | **The First Lift** | Controlled parchment studio introducing basic screw alignment and clockwise water lifting to deliver 3 parcels. |
| **2** | **Thermal Expansion** | Two-stage CW/CCW screw relay under cycling ambient temperature that shifts screw length, clearance speed, and target alignment. |
| **3** | **The Blotting Chamber** | Combines thermal drift with oscillating blotting ink spills that obstruct channels and contaminate water parcels. |
| **4** | **The Grand Cistern** | High-pressure 3-stage finale combining alternating CW/CCW screws, rapid thermal cycles, and three moving ink hazards. |

---

## Enhanced Experience & Interface Features

- **Cinematic Introduction:** Animated parchment scroll unroll, calligraphy brush-stroke title reveal, bronze Archimedes screw illustration, subtle water droplet animation, and skip option (`Space`, `Enter`, `Escape`, or click).
- **Enhanced Main Menu & Transitions:** Parchment-themed layout with smooth screen transitions, animated hover states, tactile click feedback, and full keyboard/mouse navigation.
- **Interactive Settings:** Real-time controls for Master Volume, Sound Effects, Visual Effects, Gameplay Hints, Audio Mute, and Progress Reset, persisted in `localStorage`.
- **Campaign Scrolls (Level Selection):** Displays all five levels with difficulty indicators, unlock state, best scores, and best completion times.
- **Interactive Training Studio (Level 0):** Guided 6-step onboarding with live HUD step banners and visual callouts.
- **Player Profile & Progress:** Tracks levels completed, total water parcels delivered, best times, and ink hazards survived.
- **Persistent Save & Resume:** Automatically records campaign progress and active level state so players can continue where they left off.
- **Enhanced Visuals & Procedural Audio:** Multi-layered water ripple and ink spill effects, thermal shimmer, subtle mechanical screw rotation SFX, water parcel lift/delivery chimes, and mute/tab-visibility audio suspension.
- **Accessibility & Performance:** High-contrast keyboard focus rings, clear locked-level notices, responsive `16:9` scaling, cached background gradients, and automatic pause when the browser tab is hidden.

---

## Technology Stack

- **HTML5 & CSS3** — Semantic viewport shell and parchment-framed responsive `16:9` stage.
- **Vanilla JavaScript (ES Modules)** — Modular zero-dependency architecture.
- **2D HTML5 Canvas** — Procedural parchment, ink-stroke Archimedes augers, water droplets, ink blots, and particle effects.
- **Web Audio API** — Procedural mechanical, water, thermal, ink, and UI sound effects with mute and volume controls.

---

## Project Structure

```text
CALLIGRAPHY ARCHIMEDES/
├── index.html
├── style.css
├── README.md
├── js/
│   ├── main.js
│   ├── config/
│   │   └── GameConfig.js
│   ├── systems/
│   │   ├── AudioManager.js
│   │   ├── CollisionSystem.js
│   │   ├── EffectsManager.js
│   │   ├── GameState.js
│   │   ├── HudUI.js
│   │   ├── InputManager.js
│   │   ├── IntroSequence.js
│   │   ├── MenuUI.js
│   │   ├── PhysicsEngine.js
│   │   ├── ProfileManager.js
│   │   ├── Renderer.js
│   │   └── SaveManager.js
│   ├── entities/
│   │   ├── ArchimedesScrew.js
│   │   ├── InkHazard.js
│   │   └── WaterParcel.js
│   ├── environment/
│   │   ├── EnvironmentAnimator.js
│   │   ├── ParchmentStudio.js
│   │   └── TemperatureSystem.js
│   └── levels/
│       ├── LevelManager.js
│       ├── Level0.js
│       ├── Level1.js
│       ├── Level2.js
│       ├── Level3.js
│       └── Level4.js
├── tests/
│   └── qa_suite.mjs
└── assets/
```

---

## Running Locally

Because the game uses ES modules (`<script type="module">`), serve the project directory over a local HTTP server rather than opening `index.html` via `file://`:

```bash
# Example using Node.js
npx serve .

# Or using Python 3
python -m http.server 8080
```

Then open `http://localhost:8080` in a modern desktop browser.

To run the automated Node.js QA suite:

```bash
node tests/qa_suite.mjs
```

---

## Browser Compatibility & Known Limitations

- **Supported Browsers:** Modern desktop browsers with HTML5 Canvas, ES Modules, `localStorage`, and Web Audio API support (Chrome, Edge, Firefox, Safari).
- Designed for desktop browser viewports with keyboard and mouse input; touch-only mobile controls are not implemented.
- Audio synthesis relies on the browser Web Audio API and begins after the first user interaction.
- Campaign saves, player profile stats, and settings are stored locally in browser `localStorage` without a remote backend.
