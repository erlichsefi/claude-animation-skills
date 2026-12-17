// ---------- LEGACY_MAINTENANCE, Act I, Scene 1: the shot list ----------
// Times come from the recorded dialogue (timeline.js), so a new take re-times the edit by itself.
const LN = id => TL.lines.find(l => l.id === id);
const S = id => LN(id).s, E = id => LN(id).e;
const handheld = (t, a = 3) => shake(t * .3, a, 1, 2);
const SHOTS = [];
const shot = (start, end, draw, tr = 'cut', dis) => SHOTS.push({ start, end, draw, tr, dis });

// greens from Mara's terminal on whatever is near the desk
function deskLight(ctx, cam, k = 1) {
  applyCam(ctx, cam, 1);
  glow(ctx, DESK.x + 160, DESK.top - 170, 520, 'rgba(90,255,140,.38)', k);
  glow(ctx, 1500, 500, 900, 'rgba(90,140,255,.14)', k);
}
// the room with both characters, for two-shots and wides
function room(ctx, t, cam, st = {}) {
  drawSet(ctx, cam, t, st);
  applyCam(ctx, cam, 1);
  if (st.devonBehind) st.devonBehind(ctx);
  drawMara(ctx, t, st.mara || {});
  if (st.devon) st.devon(ctx);
  night(ctx);
  deskLight(ctx, cam);
  applyCam(ctx, cam, .9);
  // the three wall monitors keep their own light
  for (let i = 0; i < 3; i++) glow(ctx, 1170 + 70 + i * 380 + 165, 150 + 150 + 105, 330, 'rgba(110,150,255,.22)');
}

// A: establishing wide, the title
shot(0, 3.4, (ctx, lt, t) => {
  const cam = { x: 760 + lt * 12, y: 1120, z: .62 + lt * .012 };
  room(ctx, t, cam, {});
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const a = clamp((lt - .5) / .6) * clamp((3.3 - lt) / .3);
  ctx.globalAlpha = a; text(ctx, 'LEGACY_MAINTENANCE', 540, 330, 66, '#e9f3ee', INK, 0, MONO, 500);
  ctx.globalAlpha = a * .75; text(ctx, 'INT. CAMPUS OPS FLOOR - NIGHT', 540, 405, 32, '#9fb4d8', INK, 0, SANS, 600);
  ctx.globalAlpha = 1;
});
// B: Mara's hands on the mechanical keyboard, slow and deliberate
shot(3.4, S('d1') - .4, (ctx, lt, t) => {
  const hh = handheld(t, 2);
  const cam = { x: 1200 + hh[0] - lt * 10, y: 1150 + hh[1], z: 2.3 + lt * .05 };
  room(ctx, t, cam, {});
});
// C: Devon walks over, mug and tablet; Mara keeps typing
shot(S('d1') - .4, E('m1') + .35, (ctx, lt, t) => {
  const hh = handheld(t, 2.5);
  const cam = { x: 1420 + hh[0], y: 1190 + hh[1], z: 1.02 };
  const walk = clamp(lt / 2.2), dx = lerp(2150, 1700, easeOut(walk));
  room(ctx, t, cam, {
    devon: c => drawDevon(c, t, { x: dx, legs: walk < 1 ? walkL(t) : STAND_LEGS, bob: walk < 1 ? Math.abs(Math.sin(t * 8)) * -.012 : 0, look: [.5, .5], turn: .2, headTilt: -.12, steam: true }),
  });
});
// D: Devon, reading the live graph
shot(E('m1') + .35, S('m2') - .25, (ctx, lt, t) => {
  const hh = handheld(t, 2.5);
  const cam = { x: 1640 + hh[0], y: 1130 + hh[1], z: 1.55 + lt * .01 };
  room(ctx, t, cam, { devon: c => drawDevon(c, t, { x: 1700, look: [.6, .6], turn: .3, headTilt: -.1, face: { browAng: .12 } }) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tabletPanel(ctx, 70, 330, 560, 400, lt, 'drift');
});
// E: Mara, without looking up
shot(S('m2') - .25, S('m3') - .1, (ctx, lt, t) => {
  const hh = handheld(t, 1.5);
  const cam = { x: 1300 + hh[0], y: 1110 + hh[1], z: 2.05 + lt * .02 };
  room(ctx, t, cam, { mara: { face: { browAng: -.1 } } });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tagCard(ctx, 140, 400, lt, 2.0, 'carry-bit truncation', 'legacy tax hook');
}, 'dissolve', .5);
// F: what the model guessed: the old module, the leap second, the unread post-mortem
shot(S('m3') - .1, S('d3') - .25, (ctx, lt, t) => { legacyExplainer(ctx, lt, t); }, 'dissolve', .5);
// G: Devon pitches the synthetic patch loop
shot(S('d3') - .25, S('m4') - .25, (ctx, lt, t) => {
  const hh = handheld(t, 2.5);
  const cam = { x: 1600 + hh[0], y: 1120 + hh[1], z: 1.4 };
  const pitch = Math.sin(lt * 2.2) * .5 + .5;
  room(ctx, t, cam, { devon: c => drawDevon(c, t, { x: 1690, look: [.2, -.1], turn: .55, headTilt: .04, arms: { L: { ik: [.3, -.48], bend: -1 }, R: { ik: [.42 + pitch * .08, -.7 - pitch * .1], bend: -1 } }, face: { browUp: 1, eyes: 'normal' } }) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  patchLoop(ctx, 60, 280, 960, 520, lt);
});
// H: the audit log replay that breaks next Tuesday
shot(S('m4') - .25, S('d4') - .3, (ctx, lt, t) => { auditReplay(ctx, lt, t); }, 'cut');
// I: Devon, frowning at 99.8%
shot(S('d4') - .3, S('m5') - .2, (ctx, lt, t) => {
  const hh = handheld(t, 1.5);
  const cam = { x: 1680 + hh[0], y: 1140 + hh[1], z: 2.0 + lt * .03 };
  room(ctx, t, cam, { devon: c => drawDevon(c, t, { x: 1700, look: [.7, .8], turn: .35, headTilt: -.14, face: { browAng: .28, browUp: -.3 }, mug: false, arms: { L: { ik: [.3, -.5], bend: -1 }, R: { ik: [.22, -.42], bend: -1 } } }) });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tabletPanel(ctx, 80, 300, 560, 420, lt, 'regress');
});
// J: a penny disappears in Frankfurt
shot(S('m5') - .2, S('m6') - .25, (ctx, lt, t) => { pennyFrankfurt(ctx, lt, t); }, 'cut');
// K: "Sit down." Devon drags the stool over
shot(S('m6') - .25, S('d5') - .2, (ctx, lt, t) => {
  const hh = handheld(t, 2);
  const cam = { x: 1430 + hh[0], y: 1190 + hh[1], z: 1.05 };
  const k = clamp((lt - 1.2) / 1.6), sx = lerp(1900, 1610, easeOut(k));
  const sit = clamp((lt - 2.9) / .6);
  room(ctx, t, cam, {
    devonStool: sx, mara: { arms: { L: { ik: [.47, -.52], bend: -1 }, R: lt < 1.6 ? { ik: [.05, -.62 + Math.sin(clamp(lt / 1.2) * Math.PI) * .12], bend: 1 } : { ik: [.6, -.5], bend: -1 } }, turn: lt < 1.6 ? -.2 : .55 },
    devon: c => drawDevon(c, t, sit > 0 ? { x: sx + 10, y: lerp(FLOOR_Y, 1380 + .3 * 520 - 4, ease(sit)), legs: sit > .5 ? SEAT_LEGS : STAND_LEGS, look: [.7, .3], mug: false, tablet: true, arms: { L: { ik: [.3, -.48], bend: -1 }, R: { ik: [.25, -.4], bend: -1 } } }
      : { x: lerp(1740, sx + 60, k), legs: k > 0 && k < 1 ? walkL(t, 6, .3) : STAND_LEGS, look: [.6, .4], mug: false, lean: k > 0 && k < 1 ? .12 : 0, arms: { L: { ik: [.3, -.48], bend: -1 }, R: k > 0 && k < 1 ? { ik: [.35, -.32], bend: -1 } : { ik: [.22, -.38], bend: -1 } } }),
  });
});
// L: Devon, seated, out of their depth
shot(S('d5') - .2, S('m7') - .2, (ctx, lt, t) => {
  const hh = handheld(t, 1.5);
  const cam = { x: 1520 + hh[0], y: 1150 + hh[1], z: 1.7 + lt * .02 };
  room(ctx, t, cam, {
    devonStool: 1610, mugOnDesk: true,
    devon: c => drawDevon(c, t, { x: 1620, y: 1380 + .3 * 520 - 4, legs: SEAT_LEGS, look: [.4, -.2], turn: .4, mug: false, face: { browAng: .22, browUp: .5 }, headTilt: lt < 2.2 ? .1 : -.05, arms: { L: { ik: [.3, -.5], bend: -1 }, R: { ik: [.05, -.75 + Math.sin(t * 3) * .02], bend: 1 } } }),
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (lt > .2 && lt < 2.6) { applyCam(ctx, cam, 1); sweat(ctx, 1600, 1060, 30, clamp((lt - .2) / .3) * clamp((2.6 - lt) / .3)); ctx.setTransform(1, 0, 0, 1, 0, 0); }
  const r = clamp((lt - 3.4) / .4);
  if (r > 0) { ctx.globalAlpha = r; fileChip(ctx, 120, 420, 'reward_spec.yaml', '#f2c14e'); fileChip(ctx, 160, 520, 'model_diff_0412.patch', '#bfe6ff'); ctx.globalAlpha = 1; }
});
// M: "Good. Watch line 418."
shot(S('m7') - .2, E('m7') + .5, (ctx, lt, t) => {
  const hh = handheld(t, 1.2);
  const cam = { x: 1220 + hh[0], y: 1110 + hh[1], z: 1.8 + lt * .03 };
  const point = clamp((lt - 2.2) / .5);
  room(ctx, t, cam, {
    devonStool: 1610, mugOnDesk: true, typing: point === 0,
    devon: c => drawDevon(c, t, { x: 1620, y: 1380 + .3 * 520 - 4, legs: SEAT_LEGS, look: [.6, .4], turn: .4, mug: false }),
    mara: { turn: lt < 1.6 ? -.3 : .55, look: lt < 1.6 ? [-.6, 0] : [.8, .3], face: { mouth: lt < 1.6 && !talking('MARA', t) ? 'smirk' : undefined }, arms: { L: { ik: [.47, -.52], bend: -1 }, R: { ik: [lerp(.6, .78, point), lerp(-.5, -.78, point)], bend: -1 } } },
  });
});
// N: the screen, line 418 and the diff
shot(E('m7') + .5, S('m10') - .3, (ctx, lt, t) => { codeScreen(ctx, lt, t); }, 'cut');
// O: tidy vs accurate
shot(S('m10') - .3, S('d6') - .3, (ctx, lt, t) => { tidyVsAccurate(ctx, lt, t); }, 'dissolve', .45);
// P: two of them in the green light, a watchmaker at work
shot(S('d6') - .3, S('m11') - .45, (ctx, lt, t) => {
  const hh = handheld(t, 1.2);
  const cam = { x: 1380 + hh[0], y: 1130 + hh[1], z: 1.35 + lt * .025 };
  room(ctx, t, cam, {
    devonStool: 1610, mugOnDesk: true,
    devon: c => drawDevon(c, t, { x: 1600, y: 1380 + .3 * 520 - 4, legs: SEAT_LEGS, lean: .16, look: [.8, .5], turn: .5, mug: false, face: { mouth: talking('DEVON', t) ? undefined : 'smile' } }),
    mara: { scroll: .3 },
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  gears(ctx, 540, 520, t, clamp((lt - 3.2) / 1.2) * .55);
});
// Q: "Watchmakers don't argue with gravity." Then the empty floor again.
shot(S('m11') - .45, TL.dur, (ctx, lt, t) => {
  const out = clamp((lt - 3.3) / 3.2);
  const cam = { x: lerp(1310, 900, ease(out)), y: lerp(1110, 1130, ease(out)), z: lerp(2.0, .7, ease(out)) };
  room(ctx, t, cam, {
    devonStool: 1610, mugOnDesk: true, typing: lt > 2.8,
    devon: c => drawDevon(c, t, { x: 1600, y: 1380 + .3 * 520 - 4, legs: SEAT_LEGS, lean: .1, look: [.8, .3], turn: .5, mug: false }),
    mara: { turn: lt < 2.8 ? -.25 : .55, look: lt < 2.8 ? [-.7, .1] : [.8, .35], face: { mouth: !talking('MARA', t) && lt > 1 && lt < 2.8 ? 'smirk' : undefined } },
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const a = clamp((lt - 4.6) / .8);
  if (a > 0) { ctx.globalAlpha = a * .85; text(ctx, 'END OF SCENE 1', 540, 330, 34, '#9fb4d8', INK, 0, SANS, 600); ctx.globalAlpha = 1; }
});
