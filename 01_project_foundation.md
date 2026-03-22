# 01 — Project Foundation

## Goal

Set up the technical and visual foundation for a polished browser-based Marble Run game.

## Build target

Create a self-contained project using:

- `index.html`
- `style.css`
- `game.js`

You may split JavaScript into modules if useful, but keep the project lightweight.

## Core setup requirements

Implement:

- a full-screen or centred responsive game layout
- a canvas-based playfield
- a polished menu/title overlay
- a HUD area for score, cost preview, selected shape, and mode info
- a restartable gameplay loop with clear game states

## Game states

Support at minimum:

- `menu`
- `build`
- `countdown` (for timed mode or pre-drop intro)
- `running`
- `won`
- `lost`

## Rendering direction

Use a dark arcade background with layered visual depth:

- gradient or softly animated dark backdrop
- glowing accents
- toy-like colourful geometry
- readable contrast
- subtle motion in the background or UI to prevent a static feel

## Initial visual identity

Use the supplied style template as guidance for the look and feel. Preserve:

- bold colours on dark backgrounds
- rounded, polished panels
- premium-feeling browser game presentation
- readable oversized UI
- playful arcade tone

Adapt those rules to a Marble Run / puzzle-arcade toy aesthetic. fileciteturn0file0

## Required menu elements

The title screen should include:

- a large fun game title, such as `Marble Mayhem Run`, `Neon Marble Drop`, or another fitting original name
- a short subtitle or flavour line
- a primary `Play` button
- optional difficulty or mode toggles
- a short one-paragraph explanation of the goal

## HUD requirements

During gameplay, show:

- current score
- current shape cost
- selected shape type
- remaining time if timed mode is enabled
- visible `Start` button during build phase
- visible `Reset` or `Clear` option

## Shape tray foundation

Create a side tray, bottom tray, or expandable palette containing preset placeable shapes.
Examples can include:

- ramp
- curve
- bumper
- funnel
- platform
- spring pad

Do not finalise balance here. Just establish the system so later steps can assign costs and gameplay effects.

## Placement basics

Support these interactions:

- click/tap a preset shape to select it
- drag ghost preview into the field
- place it in valid positions
- optionally rotate before or after placement
- show clear valid/invalid placement feedback

## Success criteria

This step is complete when the project has:

- polished menu and base layout
- responsive canvas playfield
- shape palette UI
- build-state interaction shell
- readable arcade visual identity
- clear foundation for the next implementation steps
