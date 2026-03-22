# Marble Run Agent Pack

This pack is a reusable **agent instruction set** for building a polished browser-based **arcade Marble Run** game while preserving the same playful arcade polish, juicy feedback, colourful dark-background presentation, readable UI, and premium web-game feel from the supplied generic style template.

It is intended for use with ChatGPT, Codex, GitHub Copilot agents, or similar coding assistants.

## What this pack is for

Use this pack when you want an agent to build a Marble Run game where:

- a ball starts near the top of the playfield
- a bucket sits near the bottom
- the player drags and places preset shapes to guide the falling ball
- gravity pulls the ball downward
- each placed shape costs points
- the score can go below zero
- hazards and harder modes can be enabled
- the run starts when the player presses **Start**, or automatically after a countdown in timed mode
- winning means landing the ball in the bucket
- losing means the ball falls off-screen or otherwise fails to reach the bucket

## Suggested execution order

1. `AGENTS.md`
2. `01_project_foundation.md`
3. `02_core_gameplay_and_physics.md`
4. `03_hazards_modes_and_scoring.md`
5. `04_ui_feedback_and_presentation.md`
6. `05_mobile_polish_and_balance.md`

## Implementation assumptions

Unless you intentionally change them, the default assumptions are:

- HTML + CSS + JavaScript
- Canvas-based gameplay
- Browser-playable on desktop and mobile
- Minimal or no external libraries
- Self-contained, easy to host on GitHub Pages or similar static hosting

## Style source

This pack adapts the supplied generic arcade style template and keeps its visual and UX DNA: playful, juicy, readable, colourful, responsive, polished, and premium-feeling. See the supplied style template for the source of truth. fileciteturn0file0
