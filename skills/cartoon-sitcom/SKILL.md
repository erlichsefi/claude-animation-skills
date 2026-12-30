---
name: cartoon-sitcom
description: Makes an illustrated relatable-reel cartoon, the look of viral "when your mom..." comic reels. White round-headed people with black ink hair and stick limbs, big expressive faces (angry brows, shock lines, sweat drops), a bright flat-shaded room drawn in one-point perspective, a bold outlined title on top and word-by-word captions with one highlighted word. You write a title, a cast and a few lines of dialogue; the camera cuts between wide shots and the speaker. Rooms home, office and kitchen in five palettes. Use when the user runs /cartoon-sitcom or asks for a relatable comic reel, an illustrated cartoon skit, a parenting/office/family sketch, or "the cartoon style with the white round heads".
---

# /cartoon-sitcom

```
┌──────────────────────┐
│  When mom finds the  │  the title: white, thick black outline, stays up
│   empty cookie jar   │
│▌╲      ◡       ╱▐▌   │  a bright room in perspective, flat colours
│▌▌ ▐▀▀▀▀▀▀▀▀▌  ▐█▌❀ │  a doorway to the next room, a door, a shelf
│▌▌ ◯  (◉◉)💢  (••) │  white round heads, ink hair, faces that act
│▌▌/█\  ▟█▙   ▐█▌ │  stick arms that point, shrug, cross, cheer
│▌  ╹╹   ╹ ╹  WHO ATE │  word-by-word caption, one word highlighted
└──────────────────────┘
```

Original characters and rooms, all drawn in code (SVG). Nothing is copied from any channel.

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/vendor/gsap.min.js" ] || bash "$KIT/setup.sh"
```
Needs ffmpeg and Node. No three.js, no voice models.

## Steps
1. **The joke.** One relatable situation, 2 to 5 lines of dialogue, the punchline last. Title in the "When ..." / "Me when ..." form.
2. **Cast.** 1 to 4 people. Pick a look for each (below) so they read apart at a glance: different hair, different outfit colour.
3. **Spec.** Write `<name>.cartoon.json` (below).
4. **Build.** `python3 "$SKILL_DIR/build.py" <spec.json>`. About 20 seconds for a 9 s reel. Add `--snap 1.2,3.4` first for quick PNGs.
5. **Check** the sheet: faces sit inside the red frame, captions don't cover a face, the speaker isn't hidden behind someone else.
6. **Hand over** the mp4 path. It is silent; a voice can be added with the `/stick-figure` engine's TTS tools if asked.

## Spec
```json
{
  "title": "When mom finds the empty cookie jar",
  "room": "home", "palette": "grape",
  "cast": [
    {"name": "Mom", "hair": "bob", "wear": "dress", "outfit": "#1d6f78", "at": "left", "face": "angry", "pose": "hips"},
    {"name": "Kid", "hair": "ponytail", "size": "kid", "wear": "tee", "outfit": "#ffc83d", "pants": "#3a4a8c", "at": "right"},
    {"name": "Dad", "hair": "bald", "glasses": true, "wear": "hoodie", "outfit": "#4f8a5b", "at": "sofa", "pose": "phone"}
  ],
  "beats": [
    {"who": "Mom", "say": "Who ate the *last* cookie?", "react": {"Kid": "worried"}},
    {"who": "Kid", "say": "It was *already* gone", "face": "worried", "pose": "shrug"},
    {"who": "Mom", "say": "Then why are *you* covered in crumbs?", "face": "yell", "pose": "point", "shot": "close"},
    {"who": "Dad", "say": "Technically I ate *three*", "face": "smug",
     "react": {"Mom": {"face": "shock", "pose": "down"}, "Kid": {"face": "happy", "pose": "cheer"}}, "shot": "wide"}
  ]
}
```
That is the built-in scene; an empty `{}` spec renders it.

**Scene**
- **`title`**: stays on top the whole time. Up to about 50 characters (three lines).
- **`room`**: `home` (hallway, doorway to a living room with a sofa, front door, shelf with flowers), `office` (window on a city, whiteboard with an old diagram, a desk, a blinking old server), `kitchen` (counter, window, fridge, table).
- **`palette`**: `grape` (violet, lilac, amber), `mint`, `peach`, `ocean`, `night`.
- **`highlight`** (optional): colour of the *starred* caption words. Each palette has its own.

**Cast** (each person)
- **`name`**: what beats call them by.
- **`hair`**: `buns`, `bun`, `bob`, `long`, `ponytail`, `short`, `spiky`, `cap` (with `cap` colour), `bald`, `none`. `hairColor` for anything but ink black (grey, brown, ginger).
- **`wear`**: `dress`, `tee`, `hoodie`, `suit` (with `tie`). `outfit` is the colour; `pants` for everything but the dress.
- **`size`**: `adult`, `tall`, `kid`. **`glasses`**: true.
- **`at`**: a spot in the room, or `[x, z]` in metres (x from -1.2 to 1.2, z from 0.3 in front to 2 at the back).
  - home: `left`, `right`, `center`, `back`, `door`, `sofa` (seated, seen through the doorway)
  - office: `left`, `right`, `center`, `back`, `door`, `desk` (seated behind the desk)
  - kitchen: `left`, `right`, `center`, `back`, `fridge`, `table`
- **`face`**, **`pose`**: how they start.

**Beats** (one line of dialogue each)
- **`who`**: the speaker. **`say`**: the line. `*word*` turns a word the highlight colour; one per line is plenty.
- **`face`**: `calm`, `happy`, `angry`, `sad`, `shock`, `smug`, `tired`, `worried`, `yell`. Angry and yell get a red vein and a head shake, shock gets a hop and lines, worried and tired a sweat drop, sad a tear.
- **`pose`**: `down`, `hips`, `point` (at whoever they look at), `shrug`, `wave`, `explain`, `crossed`, `facepalm`, `think`, `fists`, `phone`, `cheer`, `coffee`.
- **`react`**: the listeners' faces or poses this beat: `{"Kid": "worried"}` or `{"Kid": {"face": "shock", "pose": "down"}}`.
- **`shot`**: `wide`, `speaker` or `close`. By default the first beat is wide and then the camera pushes in on whoever talks, back to wide every third beat.
- **`look`**: who the speaker faces, if not the nearest person. **`dur`**: seconds (default 0.55 + 0.3 per word). **`pause`**: silence after it.
- Faces and poses stay until a later beat changes them.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): the output path.

## Make another scene
`template.html` has a **STYLE KIT** (the camera, room drawing, props, the character rig, captions) and a **SCENE** part (the rooms, cast and beats). Copy it next to the spec, set `"template": "my-scene.html"`, and add a room to `ROOMS`:

| Function | What it does |
|---|---|
| `P(x, y, z)` | A point in the room (metres; x right, y up, z away) to screen pixels. `scaleAt(z)` is pixels per metre at that depth. |
| `shell(pal, {left, back, right})` | Ceiling, floor and three walls, with holes for doorways and windows. |
| `onBack / onLeft / onRight / onFloor (...)` + `poly(points, fill)` | Flat shapes on a wall or the floor, outlined in ink. |
| `box(x0, x1, y0, y1, z0, z1, colour)` | A solid piece of furniture, the visible faces shaded. |
| `door`, `frameLeft/Right/Back`, `ceilingLamp`, `shelfRight`, `vase`, `plant`, `shoes`, `rugFloor`, `sofaBox`, `frameOnBack` | Ready props. |
| `shadow(x, z, w)` | The soft patch under anything on the floor. |
| `drawChar(c, state)`, `placeChar(c, state, x, z)` | The rig, if you need a person outside the beat system. |

A room returns `{side, room, props, spots, tick}`: `side` is drawn behind the walls (seen through holes), `props` are `{z, svg}` sorted in depth with the people, and `tick(t)` may animate something (the office server's lights). Everything must depend on `t` only.

## Taste
- One situation, one punchline. The faces do the acting: swap the expression on the beat, don't animate it.
- Keep the white heads, ink hair and limbs, and the thick outlines. Colour goes in the room and the clothes.
- Two or three people in frame. More than four reads as a crowd.
- Short lines: captions are big and show 1 to 4 words at a time.
- Make up your own characters and jokes. Don't redraw a channel's recurring characters or reuse their captions or branding.
