# 03 — Hazards, Modes, and Scoring

## Goal

Add the scoring economy, difficulty modifiers, and optional hazard systems that make the Marble Run more replayable and arcade-like.

## Base scoring

Start the player at:

- **1000 points**

Each placed shape should reduce the score by a defined amount.
Different shapes may have different costs.

Examples:

- simple ramp: low cost
- curve: moderate cost
- bumper: moderate cost
- funnel: higher cost
- spring pad: premium cost

The score must be allowed to go **negative**.
Do not clamp it at zero.

## Scoring feedback

Whenever a shape is placed, removed, or changed:

- update the score immediately
- animate the score change
- show floating `-25`, `-60`, or similar feedback near the placement if suitable
- make expensive pieces feel expensive in a satisfying arcade way

## Difficulty / mode options

Add one or more optional harder playstyles.
At minimum, support:

### 1. Hazard mode

Introduce stage hazards such as:

- **black holes** that pull the marble inward or instantly consume it
- **fire rings** that burn, bounce, deflect, or destroy the marble depending on chosen design
- other optional static or moving obstacles if they remain readable

Hazards must be visually loud and easy to understand.

#### Hazard design notes

Black holes can:

- distort nearby particles
- swirl visually
- apply pull when the marble comes close
- destroy the marble if it reaches the centre

Fire rings can:

- pulse with heat glow
- lightly deflect or pop the marble
- count as failure if touched, or become a risky route element if you prefer

### 2. Time crunch mode

Support a mode where the player gets approximately:

- **10 to 20 seconds**

before the marble drops automatically.

Requirements:

- visible countdown timer
- urgent but readable feedback
- escalating tension in UI and audio-visual presentation
- automatic run start when the timer ends

The player may still be able to press `Start` earlier.

## Mode selection

Allow the player to toggle modes from the menu and/or pre-run HUD.
Possible combinations:

- normal
- hazards on
- time crunch on
- both on

## Balance philosophy

Harder modes should feel dramatic but not unfair.
The player should believe they could succeed on another try.

## Results screen

At end of run, display:

- win or loss headline
- final score
- mode modifiers used
- restart button
- optional `best score` or `best clear` tracker using local storage

## Success criteria

This step is complete when:

- score starts at 1000
- placed pieces reduce score
- negative score is possible
- hazards exist and affect the run
- timed auto-drop exists
- results screen reflects final performance
