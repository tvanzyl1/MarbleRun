# 02 — Core Gameplay and Physics

## Goal

Implement the main Marble Run gameplay loop: build a path, start the run, let gravity take over, and determine whether the marble reaches the bucket.

## Marble rules

The marble should:

- spawn near the top of the playfield
- feel lively and readable rather than hyper-realistic
- visibly roll, bounce, and redirect from placed shapes
- have clear motion with optional trail or streak effect
- be easy to follow visually at all times

The marble should not feel sluggish or hard to track.

## Bucket rules

The bucket should:

- be positioned near the bottom of the playfield
- be visually obvious as the goal
- detect successful marble entry reliably
- play a satisfying win animation when reached

The bucket can be toy-like and expressive, with glow, bounce, or celebratory response.

## Build phase

During the build phase:

- the marble remains idle at the start point
- the player can place shapes
- the player can reposition or remove placed shapes if you choose to support editing
- score impact should be visible as the player builds
- the `Start` button begins the run

## Start behaviour

Pressing `Start` should:

- lock the build state, or at least prevent unfair live editing unless a special mode allows it
- begin marble motion under gravity
- switch the game into `running`
- trigger a small arcade-style drop intro, countdown pulse, or launch effect

## Physics expectations

This is an arcade game, not an engineering simulator.

Prioritise:

- consistent fun behaviour
- readable interactions
- forgiving collision response
- stable motion
- low frustration

Use simplified collision if needed. The marble should interact believably enough with placed pieces without becoming erratic.

## Shape behaviour guidance

Shapes may include behaviours such as:

- ramps redirect motion
- curves turn the marble smoothly
- bumpers bounce it away with flair
- funnels guide it toward narrow exits
- spring pads add an upward kick
- platforms catch and redirect movement

Each shape should feel distinct and useful.

## Failure condition

The player loses when:

- the marble falls off-screen
- the marble becomes irrecoverably lost
- the run clearly fails to reach the goal

Do not make failure ambiguous.

## Win condition

The player wins when:

- the marble lands in the bucket with a clear valid detection

When won, trigger celebratory juice such as:

- burst particles
- score flourish
- bucket bounce
- floating success text
- polished end panel

## Camera / framing

Keep the entire level readable in one view if possible.
If the level is taller than the screen, use intelligent scaling rather than making the player chase the marble with awkward scrolling.

## Success criteria

This step is complete when:

- the player can place shapes
- the marble can drop and interact with them
- the bucket can be reached
- off-screen loss works
- the run feels readable and satisfying
