# AGENTS.md — Marble Run Arcade Template Pack

Use this pack to create a **browser-based arcade Marble Run game** that inherits the same **playful arcade polish, juicy feedback, colourful dark-background presentation, readable UI, and premium browser-game feel** from the supplied style template, while adapting the mechanics to a Marble Run concept instead of a combat or survival theme. fileciteturn0file0

---

## Core game concept

Build a game about planning a falling marble's route.

The player is given a ball near the top of the playfield and a bucket near the bottom. Before starting the run, the player drags a limited or unlimited set of **preset shapes** into the play area to create a path. Once the run begins, gravity pulls the ball down through the course. The player wins if the ball lands in the bucket, and loses if the ball exits the playfield or fails the run.

This should feel like an **arcade puzzle sandbox** rather than a realistic physics simulator.

---

## Style source of truth

Preserve the supplied template's presentation DNA:

- playful arcade polish
- colourful visuals on a darker base
- strong readability
- juicy feedback and animation
- oversized clean UI
- premium-feeling browser-game presentation
- light-hearted, energetic tone

Do **not** copy any zombie, horror, military, or survival-shooter theme.
Adapt the style to a toy-like Marble Run concept with bright shapes, fun hazards, juicy scoring feedback, and satisfying physics reactions. fileciteturn0file0

---

## High-level gameplay requirements

The finished game should support the following baseline loop:

- The marble starts somewhere near the top of the level.
- The bucket starts somewhere near the bottom.
- The player can drag preset shapes onto the screen using mouse or touch.
- Shapes help redirect or catch the falling marble.
- The player starts with **1000 points**.
- Each placed shape reduces the score.
- The final score may be **negative**.
- Optional harder modes can add hazards such as **black holes** or **fire rings**.
- Optional harder mode can also add a **time crunch**, where the marble auto-drops after roughly **10 to 20 seconds**.
- Pressing **Start** begins the run if timed auto-drop is not already forcing it.
- If the marble leaves the screen without reaching the bucket, it is **game over**.
- If the marble lands in the bucket, the player **wins**.

---

## Feel and quality bar

This should not feel like a bland educational toy.
It should feel like a small premium arcade browser game.

Priorities:

1. readability
2. responsive drag-and-drop interaction
3. satisfying motion and collision feedback
4. delightful UI and audio-visual juice
5. replayable challenge modes

The first playable version should already feel charming and polished.

---

## Recommended file split for agents

Use the numbered files in this pack as staged implementation instructions:

- `01_project_foundation.md` for project structure and rendering setup
- `02_core_gameplay_and_physics.md` for marble, bucket, placement, and physics loop
- `03_hazards_modes_and_scoring.md` for hazards, countdown mode, and scoring systems
- `04_ui_feedback_and_presentation.md` for menu, HUD, panels, animation, juice, and copy
- `05_mobile_polish_and_balance.md` for touch controls, balancing, accessibility, and final polish

---

## Visual adaptation guidance

Translate the original style template into a Marble Run presentation using:

- glossy neon toy-plastic shapes
- glowing rails, bumpers, and funnels
- bright marbles with trail streaks
- dark arcade backdrop with vibrant accent colours
- playful hazard effects like swirling black holes and cartoon fire rings
- polished overlays, buttons, and score banners
- subtle background motion so the scene feels alive

Think **arcade toy machine**, not classroom diagram.

---

## Technical direction

Unless explicitly overridden:

- use HTML, CSS, and JavaScript
- use Canvas for gameplay rendering
- keep dependencies minimal
- make it easy to host on GitHub Pages
- keep code modular enough to extend later with more level rules, more shapes, and additional hazards

---

## Agent behaviour rules

When generating the game from this pack, the agent should:

- preserve the supplied style template's polish and readability
- build the playable core loop first
- keep interactions smooth on both desktop and mobile
- make shape placement intuitive and forgiving
- make hazards visually clear and exciting
- ensure score and failure states are readable and satisfying
- avoid copying the old game's theme, enemies, UI labels, or flavour text
- replace them with toy/arcade/puzzle-appropriate presentation

---

## Deliverable target

Aim for a compact but polished game that includes:

- title/menu screen
- gameplay scene
- win state
- lose state
- score tracking
- restart loop
- at least one harder mode toggle
- polished UI and juicy feedback

The result should feel like something that could sit on a browser games site and immediately look fun to click.
