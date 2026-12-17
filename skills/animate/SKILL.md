---
name: animate
description: The front door to every animation style in this repo. Takes an idea and a style; when the user hasn't named a style, it ASKS which one they want (listing all of them) before making anything, then follows that style's skill. Use when the user runs /animate, or asks to "animate", "make a reel/animation/cartoon/scene" of something without naming one of the style skills.
---

# /animate

Inputs:
- **idea**: what the animation is about (a topic, a joke, a screenplay scene, a few lines of dialogue).
- **style**: which look to make it in. One of the styles below.

## Steps
1. **Get the style.** If the user named a style (by its name, or unmistakably, like "the stick figure one" or "the cartoon with the white round heads"), use it. Otherwise **ask before doing anything else**, even if one style seems obvious and even if an earlier scene of the same project used one:
   - Show the full list below as a short numbered list (name + one line each).
   - Then ask with the question tool (AskUserQuestion when it is available): offer the 3 styles that best fit the idea, marking your pick as "(Recommended)", plus the remaining choice "Another style from the list". If they pick that, ask which.
   - Don't render anything, not even a test still, until they answer.
2. **Load the style.** Every style is a sibling folder of this skill: `<this skill's base directory>/../<style>/SKILL.md`. Read it and follow it from its own "First use" section, with the idea as the input.
3. **Say which style you used** when you hand over, so the next scene can match if the user wants. Still ask again next time a new animation starts; offer the last one used as the recommended option.

## The styles

| Style | What it makes | Good for |
|---|---|---|
| `cartoon-sitcom` | Illustrated relatable-reel cartoon: white round heads, ink hair, expressive faces, a bright room in perspective, bold title and highlighted word captions | dialogue, sketches, family/office/relationship jokes, screenplay scenes |
| `stick-figure` | Stick-figure explainer with a voiceover, music, sound effects and timed captions (30-45 s) | "what if" / "why" explainers, narrated stories |
| `zach-3d-films` | 3D cartoon "what if" explainer timed to a voiceover (also `zach-d-films`) | science and history what-ifs |
| `ps2` | A PlayStation-2-era game scene with radar, wanted stars and MISSION PASSED | everyday chaos as a game mission |
| `sims` | A 2004 life-sim: cut-away house, floating crystal, need bars | a normal day as a life-sim disaster |
| `roblox` | A blocky game-world story with one-word captions | playful, kid-energy jokes |
| `anthropic` | A quiet launch film: one locked horizon, worlds cutting around it | reflective, cinematic statements |
| `vox` | A paper-collage explainer: pop-up map, red yarn, highlighter | geography and "why" explainers |
| `low-poly` | PS1-era 3D with chunky pixels and wobbly edges | nostalgic, emotional short stories |
| `minecraft` | A voxel build that puts itself together block by block | building or growth metaphors |
| `kurzgesagt` | Flat-vector space with glowing planets and label tags | space and scale facts |
| `dan-koe` | Black-and-white line art: one dot grows into a tree | quotes, self-improvement lines |
| `map-route` | A 3D city map with a route that draws itself | journeys, commutes, distances |
| `breakdown` | A phone that comes apart, every part labelled | product teardowns |
| `graph` | One line and one big number that counts up | growth numbers, milestones |
| `minimalistic-graphics` | Hairline steps and one white dot | minimal motivational lines |

When a new style folder is added to `skills/`, add a row here.
