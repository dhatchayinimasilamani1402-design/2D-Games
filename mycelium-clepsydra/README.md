# Hyphae Rush: The Underground Race

A modular 2D HTML5 Canvas subterranean racing and water-balancing puzzle game set inside a bioluminescent fungal network. Steer a glowing spore-runner through interconnected hyphae conduits, regulate multi-siphon flow rates, redirect diverter valves, outmaneuver hazards and color barriers, and synchronize ancient water vessels in sequence before time runs out.

---

## How to Run

The game uses classic deferred scripts (`<script defer>`) and Web Audio API synthesis with **no build step or external asset dependencies**:

1. **Direct Browser Launch**: Open [index.html](index.html) directly in any modern Chromium, Firefox, or Edge browser (`file://` supported).
2. **Local Static Server (optional)**:
   ```bash
   npx serve mycelium-clepsydra
   ```
   Then open the displayed `localhost` URL.

---

## Levels & Progression

Levels unlock sequentially as you clear each stage (`1 -> 2 -> 3 -> 4 -> 5`), with best score, best clear time, and unlock progress persisted in `localStorage`. You can also toggle **Practice: Unlock All** on the Main Menu to jump straight into any stage.

| Level | Name | Targets & Capacity | Key Mechanics |
| --- | --- | --- | --- |
| **1** | **Fungal Awakening** | 2 Vessels (`65%`, `50%`) | Core water-drip siphon flow regulation, guided 4-step HUD tutorial, single Mycelial Gate (`90s`). |
| **2** | **Split Mycelium** | 2 Vessels (`72%`, `42%`) | Divided cavernous lanes, dual Emerald & Amber Gates requiring `12s` synchronized breach (`90s`). |
| **3** | **Sporestorm Passage** | 3 Vessels (`76%`, `34%`, `56%`) | Automatic Red / Amber / Cyan gate phases, color-coded barriers throttling flow, moving & lethal dead-end spores (`100s`). |
| **4** | **The Deep Hyphae** | 4 Vessels (`68%`, `44%`, `58%`, `74%`) | Cross-linked channels with interactive diverter valves, collapsing fungal bridges, blocked overgrowth routes, sequential gates `1:W → 2:E → 3:N` (`120s`). |
| **5** | **The Ancient Clepsydra** | 5 Clepsydras (`74%`, `46%`, `62%`, `56%`, `80%`, `60L–150L`) | **Final Championship**: Cinematic entrance, 4 siphons, 4 diverters, varied vessel capacities, fast-cycling Red/Amber/Cyan barriers, 5 spore hazards, `5`-mistake resonance cap, `3`-stage Ancient Fungal Guardian boss, sequential gates `1:W → 2:E → 3:G` (`115s`), Final Victory animation & Championship screen unlock. |

---

## Controls

### Movement & Interaction
| Input | Action |
| --- | --- |
| `W` `A` `S` `D` / `Arrow Keys` | Steer the spore-runner pod |
| **Hold Left Mouse Button** | Steer toward cursor inside canvas |
| **Click Valve (`−` / `+` / Cup)** | Adjust or toggle siphon directly on canvas |
| **Mouse Wheel** | Fine-tune hovered or selected siphon flow |
| `F` or **Click Diverter Valve** | Redirect water between left, split, and right channels |

### Siphon Shortcuts
| Input | Action |
| --- | --- |
| `1` `2` `3` `4` / `Tab` | Select Siphon 1–4 directly or cycle |
| `Space` | Toggle active siphon ON/OFF (or Start / Skip Intro) |
| `E` / `+` / `]` and `Q` / `-` / `[` | Increase / decrease currently selected siphon flow |
| `Z` / `X` | Decrease / increase **Siphon 1** simultaneously |
| `C` / `V` | Decrease / increase **Siphon 2** simultaneously |
| `B` / `N` | Decrease / increase **Siphon 3** simultaneously |
| `,` / `.` | Decrease / increase **Siphon 4** simultaneously |

### Game & Audio
| Input | Action |
| --- | --- |
| `Enter` | Start selected level or skip Level 5 cinematic intro |
| `Esc` / `P` | Pause / Resume run |
| `R` | Instant Restart current level |
| `M` | Toggle procedural background music & sound effects mute |

---

## Project Structure

```text
mycelium-clepsydra/
├── index.html              # Canvas shell, live HUD, Main Menu, Pause, Win & Lose modals
├── style.css               # Neon subterranean theme, compact multi-vessel/siphon HUD, modals
├── game.js                 # Core game loop, UI bindings, state transitions, animation orchestration
├── README.md               # Game documentation
├── js/
│   ├── config.js           # Shared constants, canvas dimensions, physics & water tuning
│   ├── audio.js            # Procedural Web Audio API SFX & adaptive level background music
│   ├── input.js            # Keyboard & mouse input manager
│   ├── player.js           # Spore-runner physics, containment & hypha wake trail
│   ├── environment.js      # Ambient mushrooms, giant temple flora, siphons, junctions & hyphae graph
│   ├── water.js            # Siphon flow propagation, chained diverters & capacity-scaled dynamics
│   ├── gates.js            # Sequential & synchronized gates, Cyan phase rules, penalties & mistake caps
│   ├── spores.js           # Dormant dead-ends, patrolling spores & multi-stage Ancient Fungal Guardian
│   ├── pathways.js         # Collapsing fungal bridges & temporary overgrown blocked routes
│   ├── barriers.js         # Cycling Red / Amber / Cyan plasma barriers & collision rebound
│   ├── scoring.js          # Accuracy/par/flawless scoring, O(1) precision tracking & progression unlocks
│   ├── tutorial.js         # Dynamic level objectives & stage-by-stage guidance prompts
│   └── renderer.js         # Layered 2D canvas renderer (backdrops, temple runes, vessels, boss, FX)
└── levels/
    ├── level1.js           # Level 1 – Fungal Awakening
    ├── level2.js           # Level 2 – Split Mycelium
    ├── level3.js           # Level 3 – Sporestorm Passage
    ├── level4.js           # Level 4 – The Deep Hyphae
    └── level5.js           # Level 5 – The Ancient Clepsydra
```
