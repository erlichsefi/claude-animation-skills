---
name: isometric
description: Makes an isometric low-poly 3D animation for a reel, like a property or local-business ad. A little blocky world on a flat colour builds itself (slab, shop, roof, trees), a car drives in on the road, stops at the shop, a sign pops up on the roof and the car drives off, under a bold two-line headline. Hebrew and other right-to-left text works. Comes with a kit of buildings, trees, cars and street props for new scenes. Use when the user runs /isometric or asks for an isometric, diorama, "cubic little world", or low-poly 3D city/shop animation.
---

# /isometric

```
┌──────────────────────┐
│    [ CORNER MARKET ] │  badge
│      Got a shop      │  line 1, white
│     for rent?        │  line 2, big, accent colour
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│  dark top fades into the flat colour
│      [FOR RENT]      │  sign pops onto the roof
│   ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄    │  dark overhanging roof, AC units
│ ♣ ▌▒▒▒▒▐█▌▒▒▒▒▐  ♣   │  glass shop front, low-poly trees
│ ══ ─ ─ ─ [car]─ ─ ══ │  road; the car pulls up, waits, leaves
└──────────────────────┘
```

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/vendor/gsap.min.js" ] && [ -d "$KIT/node_modules/three" ] || bash "$KIT/setup.sh"
```
Needs ffmpeg and Node. It renders with WebGL in headless Chrome.

## Steps
1. **Words.** A badge (the business name, or `""`), a short setup line and a one- or two-word punchline. Any language: Hebrew and Arabic run right to left by themselves.
2. **Spec.** Write `<name>.iso.json` (below).
3. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>`. It takes about 2 minutes. Add `--snap 1.2,3.3` for quick PNGs first.
4. **Check** the sheet: the headline sits in the dark band and the sign reads.
5. **Hand over** the mp4 path.

## Spec
```json
{"badge": "CORNER MARKET", "lines": ["Got a shop", "for rent?"], "sign": "FOR RENT",
 "bg": "#ffc21a", "top": "#17181b", "accent": "#ffc21a", "car": "#ffc21a", "car2": "#e9ecef"}
```
- **`lines`**: 1 or 2. Line 1 is white, line 2 is big and in `accent`. Long lines shrink to fit on one line, so keep line 2 to about 10 characters for full size.
- **`badge`**: the small label above, `""` hides it. **`sign`**: the roof sign, `""` for none. About 14 characters.
- **`bg`**: the flat colour behind the world. **`top`**: the dark band behind the headline (also the sign's ink). **`accent`**: line 2, the badge and the sign.
- **`car`**, **`car2`**: the car that stops and the van that passes behind it.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): the output path.

Timeline (6 s): headline 0.15-1.2 s, the slab rises 0.1 s, the shop grows 0.45 s, the roof drops 0.75 s, AC units and trees pop 1.0-1.3 s, the car brakes to a stop 1.0-2.5 s (the doors slide open), the sign pops 2.75 s, the van passes 2.1-5.6 s, the car leaves 3.95-5.4 s. The camera pushes in slowly and swings a little.

## Make another scene
`template.html` has two marked parts. Copy it next to the spec, set `"template": "my-scene.html"`, keep everything under `STYLE KIT` and replace everything under `SCENE`. Keep `built()` and the last two lines (the `hf-seek` listener and the first `renderAt`).

Everything must be a function of `t` only: build once, then pose things in `renderAt(t)`. Use `rng(seed)` for any randomness. One unit is about a metre; buildings face `+z`, towards the road and the camera; the ground is `y = 0`.

```js
const stage = makeStage({ az: -11, el: 27, zoom: 11.6, target: [0, 2, 3] }); stage.view.shiftY = .33;
const world = group(stage.scene);
makeSlab(world, { w: 23, d: 11 }); const road = makeRoad(world, { z: 8.5 });
const house = makeHouse(world, { x: -4 }); const taxi = makeCar(world, { body: '#ffc21a' });
const path = stopAndGo(30, .5, 0, 2, 3, -30, 4.5);
function renderAt(t) {
  headline(t); popIn(house, t, .3, .5, { from: 'grow' });
  driveCar(taxi, t, path, { z: road.lanes[1], y: road.surface, heading: -1 });
  stage.render();
}
```

**Stage and camera**
- `makeStage({ az, el, zoom, target, sun, light })`: orthographic camera, soft sun shadows. `az` swings the view left/right (negative shows the left walls), `el` is the height angle, `zoom` is half the visible width in units. Change `stage.view.{az, el, zoom, target, shiftY}` per frame for camera moves; `shiftY` above 0 pushes the world down the screen.
- Keep `az` small (about -15 to -5) for the calm "ad" look with the road nearly flat; -30 to -45 gives a classic diamond isometric.

**Ground**: `makeSlab(p, {w, d, x, z, top, side})` the floating pavement block. `makeRoad(p, {len, d, z})` with dashed lines; `road.lanes` is `[far, near]` and `road.surface` the height.

**Buildings** (origin at the middle of the footprint):
- `makeShop(p, {w, d, h, wall, glass, frame, door, roof, blinds, units})`: glass shop front, overhanging roof, rooftop AC. `shop.parts.roof`, `.units`, `.doors` to animate.
- `makeHouse(p, {w, d, h, wall, roof, door})`: pitched roof. `makeTower(p, {w, d, floors, fh})`: office block with window bands.

**Nature and props**: `makeTree(p, {x, z, h, r, c, seed})` faceted crown, `makeBush`, `makeLamp`, `makeBench`, `makeSign(p, text, {x, y, z, w, h, c, ink})` (drawn in Heebo, Hebrew works).

**Cars**: `makeCar(p, {body, glass, kind: 'hatch' | 'van'})`. `driveCar(car, t, xAt, {z, y, heading})` places it, spins the wheels and dips the nose when braking. Paths: `stopAndGo(x0, t0, stopX, t1, t2, x2, t3)` and `cruise(x0, t0, x1, t1)`.

**Motion**: `popIn(obj, t, t0, dur, {from: 'scale' | 'grow' | 'drop'})` grows a thing in with an overshoot; `squash(obj, dt)`; `wobble(dt)`; `back(k)`; `track(t, [[time, value], ...])`; `smooth lerp clamp easeOut easeIn`.

**Words**: `headline(t, {badge, l1, l2})` animates the HTML headline (set the text on `els.badge`, `els.l1`, `els.l2`).

## What makes the style
- **Orthographic, from slightly above and to the side.** No perspective: parallel edges stay parallel, the world looks like a toy.
- **Flat-shaded blocks.** Every face one colour; light gives each side its own shade. Trees are faceted balls on sticks.
- **A small world floating on a flat colour.** One slab, one road that runs out of frame, nothing behind.
- **Few colours.** White walls, one dark (roof, glass), one green, one grey road, and the brand colour on the car, sign and headline.
- **Things arrive with a bounce** and settle; one thing moves at a time, and the car is the life of the scene.

## Taste
- One place, one car, one message. Clear with the sound off.
- Keep the punchline short so it stays big.
- Use your own business name and colours; don't copy another company's logo or ad.
