// ---------- LEGACY_MAINTENANCE, scene 1: the campus ops floor at night ----------
const MONO = '"JetBrains Mono", monospace', SANS = 'Inter, Poppins, sans-serif';
const GREEN = '#7dff9a', GREEN_DIM = '#2f8f4a', CHAR = '#15191c';
const FLOOR_Y = 1560;            // where feet stand in the main set
const WALL_BASE = 1180;          // where the back wall meets the floor

// lip-sync: mouth openness for a speaker at time t (from the voice's loudness)
function lipAt(who, t) { const a = TL.lip[who]; if (!a) return 0; const f = t * FPS; const i = Math.floor(f); const k = f - i; return lerp(a[i] || 0, a[i + 1] || 0, k); }
function talking(who, t) { return TL.lines.some(l => l.who === who && t >= l.s - .05 && t <= l.e + .05); }
function faceTalk(who, t, extra = {}) { const op = lipAt(who, t); return Object.assign({ mouth: 'talk', open: op > .12 ? .25 + op * .75 : 0 }, extra); }
function blinkAt(t, seed = 0) { const p = (t + seed * 1.7) % 3.9; return p < .12 ? Math.sin(p / .12 * Math.PI) : 0; }

// ---------- people ----------
function maraHairBack(ctx, hx, hy, hr, lw) {
  // grey bun at the back of the head
  circle(ctx, hx + hr * .78, hy - hr * .62, hr * .42); fillStroke(ctx, '#a8a6a8', lw);
  ctx.beginPath(); ctx.arc(hx + hr * .78, hy - hr * .62, hr * .25, 2.4, 4.6); ctx.lineWidth = lw * .7; ctx.strokeStyle = '#7d7b80'; ctx.stroke();
}
function maraHair(ctx, hx, hy, hr, lw) {
  // swept-back grey hair cap with a part line
  const sh = () => { ctx.beginPath(); ctx.arc(hx, hy, hr + .004, Math.PI + .18, -.05); ctx.quadraticCurveTo(hx + hr * .55, hy - hr * .55, hx + hr * .05, hy - hr * .62); ctx.quadraticCurveTo(hx - hr * .55, hy - hr * .5, hx - hr * .98, hy - hr * .18); ctx.closePath(); };
  sh(); ctx.fillStyle = '#b9b6b9'; ctx.fill();
  ctx.save(); sh(); ctx.clip(); ctx.lineWidth = .008; ctx.strokeStyle = 'rgba(90,88,95,.55)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(hx - hr * .8 + i * hr * .35, hy - hr * .3); ctx.quadraticCurveTo(hx - hr * .3 + i * hr * .3, hy - hr * .95, hx + hr * .7, hy - hr * .85); ctx.stroke(); }
  ctx.restore(); sh(); fillStroke(ctx, null, lw);
}
function maraGlasses(ctx, hx, hy, hr, lw, o) {
  const turn = (o.face && o.face.turn) || 0, ex = .072, ey = hy - .005;
  ctx.lineWidth = .011; ctx.strokeStyle = '#2b2326';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(hx + side * ex + turn * .06 - .05, ey - .038, .1, .072, .02); ctx.stroke(); }
  line(ctx, hx - ex + turn * .06 + .05, ey - .01, hx + ex + turn * .06 - .05, ey - .01, .01, '#2b2326');
  if (o.glassGlow) { ctx.save(); ctx.globalAlpha = o.glassGlow; ctx.fillStyle = 'rgba(125,255,154,.55)'; for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(hx + side * ex + turn * .06 - .045, ey - .033, .09, .03, .01); ctx.fill(); } ctx.restore(); }
}
function devonHair(ctx, hx, hy, hr, lw) {
  const sh = () => { ctx.beginPath(); ctx.arc(hx, hy, hr + .006, Math.PI + .05, -.15);
    // messy fringe
    const pts = [[.95, -.35], [.7, -.25], [.6, -.45], [.35, -.3], [.2, -.5], [-.05, -.32], [-.25, -.52], [-.45, -.3], [-.7, -.42], [-.98, -.1]];
    pts.forEach(([x, y]) => ctx.lineTo(hx + x * hr, hy + y * hr)); ctx.closePath(); };
  // a few spikes above
  ctx.beginPath(); ctx.moveTo(hx - hr * .6, hy - hr * .8); ctx.lineTo(hx - hr * .35, hy - hr * 1.22); ctx.lineTo(hx - hr * .1, hy - hr * .95); ctx.lineTo(hx + hr * .2, hy - hr * 1.25); ctx.lineTo(hx + hr * .4, hy - hr * .92); ctx.lineTo(hx + hr * .7, hy - hr * 1.1); ctx.lineTo(hx + hr * .75, hy - hr * .7); ctx.closePath(); fillStroke(ctx, '#3a2a24', lw);
  sh(); fillStroke(ctx, '#3a2a24', lw);
  ctx.save(); sh(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ellipse(ctx, hx - hr * .3, hy - hr * .78, hr * .35, hr * .08, -.3); ctx.fill(); ctx.restore();
}
function devonAcc(ctx, hx, hy, hr, lw) {
  // headphones resting round the neck
  ctx.beginPath(); ctx.arc(hx, hy + hr * .95, hr * .5, .1, Math.PI - .1); ctx.lineWidth = .022; ctx.strokeStyle = '#2b2b33'; ctx.stroke();
  for (const side of [-1, 1]) { ellipse(ctx, hx + side * hr * .5, hy + hr * 1.08, .026, .034, side * .3); fillStroke(ctx, '#e8553a', lw * .8); }
}
const MARA = { cols: ['#5b3b4f', '#5b3b4f'], belt: false, hat: maraHair, hairBack: maraHairBack, acc: maraGlasses, skin: '#f1e9de' };
const DEVON = { cols: ['#2a8f8a', '#2a8f8a'], belt: false, hat: devonHair, acc: devonAcc, skin: '#f6f2ea' };
const SEAT_LEGS = { L: [-1.45, 1.45], R: [1.45, -1.45] };   // thighs forward, shins down (local +x is forward)
const STAND_LEGS = { L: [.1, -.04], R: [.1, -.04] };
const walkL = (t, sp = 8, amp = .45) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .6], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .6] });

// ---------- city & room ----------
const CITY = (() => { const R = rng(41), b = []; let x = -1400; while (x < 3600) { const w = 70 + R() * 150, h = 160 + R() * 520; b.push({ x, w, h, lit: R(), seed: Math.floor(R() * 1e6), spire: R() < .18 }); x += w + 6 + R() * 30; } return b; })();
function drawNightSky(ctx, y0 = -600, y1 = 1300) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#070b1c'); g.addColorStop(.6, '#15204a'); g.addColorStop(1, '#3b3a6e');
  ctx.fillStyle = g; ctx.fillRect(-2000, y0 - 400, 6000, y1 - y0 + 1200);
  const R = rng(9); ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 90; i++) { circle(ctx, -1400 + R() * 5000, y0 + R() * 900, 1 + R() * 1.8); ctx.fill(); }
  // moon
  circle(ctx, 1500, 250, 55); ctx.fillStyle = '#f4efd8'; ctx.fill(); circle(ctx, 1522, 236, 50); ctx.fillStyle = 'rgba(21,32,74,.92)'; ctx.fill();
}
function drawCity(ctx, base, t, far = false) {
  for (const b of CITY) {
    const x = far ? b.x * .7 + 200 : b.x, h = far ? b.h * .6 : b.h, w = far ? b.w * .7 : b.w;
    ctx.fillStyle = far ? '#1b2350' : '#0e1433'; ctx.fillRect(x, base - h, w, h + 400);
    if (b.spire && !far) { ctx.fillRect(x + w / 2 - 3, base - h - 60, 6, 60); const on = Math.sin(t * 3 + b.seed) > 0; circle(ctx, x + w / 2, base - h - 62, 5); ctx.fillStyle = on ? '#ff4a4a' : '#5a1a1a'; ctx.fill(); }
    if (far) continue;
    const R = rng(b.seed); ctx.fillStyle = '#ffd98a';
    for (let yy = base - h + 16; yy < base - 10; yy += 26) for (let xx = x + 10; xx < x + w - 14; xx += 20) { const r = R(); if (r < b.lit * .5) { ctx.globalAlpha = .45 + r; ctx.fillRect(xx, yy, 9, 13); } }
    ctx.globalAlpha = 1;
  }
}
// glass wall: mullions, reflections. x0..x1 across, top..WALL_BASE
function drawGlassWall(ctx, x0, x1, top, base, t) {
  ctx.fillStyle = 'rgba(120,160,220,.07)'; ctx.fillRect(x0, top, x1 - x0, base - top);
  for (let x = x0; x <= x1; x += 270) { ctx.fillStyle = '#1b1f2b'; ctx.fillRect(x - 9, top, 18, base - top); ctx.fillStyle = 'rgba(160,190,255,.15)'; ctx.fillRect(x - 9, top, 4, base - top); }
  ctx.fillStyle = '#1b1f2b'; ctx.fillRect(x0 - 20, top - 30, x1 - x0 + 40, 40); ctx.fillRect(x0 - 20, base - 30, x1 - x0 + 40, 34);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, base - top); ctx.clip();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 6; i++) { const x = x0 + 120 + i * 330 + Math.sin(t * .1 + i) * 6; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 90, top); ctx.lineTo(x - 140, base); ctx.lineTo(x - 230, base); ctx.closePath(); ctx.fillStyle = 'rgba(140,170,255,.05)'; ctx.fill(); }
  ctx.restore();
}
function drawCeiling(ctx, x0, x1, y) {
  ctx.fillStyle = '#10131c'; ctx.fillRect(x0, y - 600, x1 - x0, 600);
  for (let x = x0 + 100; x < x1; x += 420) { rrect(ctx, x, y - 26, 260, 16, 6); ctx.fillStyle = x % 840 < 420 ? '#3a4058' : '#cfe0ff'; ctx.fill(); }
}
// solid wall section with the three big monitors
function drawWallMonitors(ctx, x0, x1, top, base, t, zoomed) {
  ctx.fillStyle = '#1a1e2a'; ctx.fillRect(x0, top, x1 - x0, base - top);
  ctx.fillStyle = 'rgba(255,255,255,.03)'; for (let x = x0; x < x1; x += 160) ctx.fillRect(x, top, 2, base - top);
  const kinds = ['health', 'queue', 'cost'];
  kinds.forEach((k, i) => { const w = 330, h = 210, x = x0 + 70 + i * 380, y = top + 150; wallMonitor(ctx, x, y, w, h, k, t); });
}
function wallMonitor(ctx, x, y, w, h, kind, t) {
  rrect(ctx, x - 10, y - 10, w + 20, h + 20, 10); ctx.fillStyle = '#07080c'; ctx.fill();
  ctx.save(); rrect(ctx, x, y, w, h, 4); ctx.clip(); ctx.fillStyle = '#0b1220'; ctx.fillRect(x, y, w, h);
  ctx.font = `600 17px ${SANS}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#8fb2ff';
  if (kind === 'health') {
    ctx.fillText('SYSTEM HEALTH', x + 14, y + 12);
    for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4); const bad = i === 6 && Math.sin(t * 4) > -.2; rrect(ctx, x + 14 + c * 78, y + 44 + r * 52, 66, 40, 6); ctx.fillStyle = bad ? '#e0a531' : '#2fb36a'; ctx.globalAlpha = .85; ctx.fill(); ctx.globalAlpha = 1; }
  } else if (kind === 'queue') {
    ctx.fillText('QUEUE DEPTH', x + 14, y + 12);
    for (let i = 0; i < 16; i++) { const v = .3 + .25 * Math.sin(i * .9 + t * 1.2) + .2 * Math.sin(i * 2.3 + t * .5); const bh = v * 120; ctx.fillStyle = '#4f8cff'; ctx.fillRect(x + 16 + i * 19, y + h - 16 - bh, 13, bh); }
  } else {
    ctx.fillText('INFERENCE $ / 1M TOKENS', x + 14, y + 12);
    ctx.beginPath(); for (let i = 0; i <= 30; i++) { const xx = x + 16 + i * (w - 32) / 30, yy = y + 150 - i * 2.2 - 14 * Math.sin(i * .7 + t * .6); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 3; ctx.strokeStyle = '#f2c14e'; ctx.stroke();
    ctx.font = `700 34px ${SANS}`; ctx.fillStyle = '#f2c14e'; ctx.fillText('$0.' + (37 + Math.floor((Math.sin(t * .7) + 1) * 3)), x + w - 120, y + 40);
  }
  ctx.restore();
}
function drawFloor(ctx, x0, x1, base, bottom) {
  const g = ctx.createLinearGradient(0, base, 0, bottom); g.addColorStop(0, '#262a3a'); g.addColorStop(1, '#141722');
  ctx.fillStyle = g; ctx.fillRect(x0, base, x1 - x0, bottom - base);
  ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 3;
  for (let i = -12; i <= 24; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 140, base); ctx.lineTo(540 + i * 420, bottom); ctx.stroke(); }
  for (let y = base + 40, k = 1; y < bottom; k *= 1.35, y += 40 * k) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
}
// a standing desk (side view); returns the top y
function drawStandingDesk(ctx, x, y, w, top, o = {}) {
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ellipse(ctx, x + w / 2, y, w * .55, 18); ctx.fill();
  for (const lx of [x + 30, x + w - 50]) { rrect(ctx, lx, top + 10, 20, y - top - 10, 4); fillStroke(ctx, '#3b3f4c', 4); rrect(ctx, lx - 30, y - 10, 80, 12, 5); fillStroke(ctx, '#3b3f4c', 4); }
  rrect(ctx, x, top, w, 22, 6); fillStroke(ctx, o.top || '#8a6a4c', 5);
  if (o.dark !== false) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 4, top + 12, w - 8, 8); }
  return top;
}
function drawDeskMonitor(ctx, x, y, w, h, o = {}) {
  // a monitor standing on a desk at (x, y) bottom-centre; screen turned slightly (skew)
  rrect(ctx, x - 14, y - 70, 28, 70, 4); fillStroke(ctx, '#2d3039', 4); rrect(ctx, x - 60, y - 10, 120, 12, 5); fillStroke(ctx, '#2d3039', 4);
  ctx.save(); ctx.translate(x, y - 70 - h / 2); ctx.transform(1, o.skew || 0, 0, 1, 0, 0);
  rrect(ctx, -w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 10); fillStroke(ctx, '#1d1f25', 5);
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 4); ctx.clip(); ctx.fillStyle = o.off ? '#0c0e12' : CHAR; ctx.fillRect(-w / 2, -h / 2, w, h);
  if (!o.off) { ctx.fillStyle = GREEN; const R = rng(o.seed || 3); const rows = Math.floor(h / 14); const sc = Math.floor((o.t || 0) * (o.scroll || 2)); for (let i = 0; i < rows; i++) { const r2 = rng((i + sc) * 7 + 1); const len = .2 + r2() * .7; ctx.globalAlpha = .55 + r2() * .45; ctx.fillRect(-w / 2 + 10 + (r2() < .3 ? 18 : 0), -h / 2 + 8 + i * 14, (w - 30) * len, 6); } ctx.globalAlpha = 1;
    if (o.cursor && Math.floor((o.t || 0) * 2.2) % 2 === 0) { ctx.fillRect(-w / 2 + 14, -h / 2 + 8 + (rows - 1) * 14, 10, 9); } }
  ctx.restore(); ctx.restore();
}
function drawKeyboard(ctx, x, y, w, t, typing = true) {
  rrect(ctx, x, y - 16, w, 20, 6); fillStroke(ctx, '#2a2d34', 4);
  for (let i = 0; i < 9; i++) { const down = typing && Math.floor(t * 4.3 + i * 2.7) % 9 === i; rrect(ctx, x + 8 + i * (w - 16) / 9, y - 26 + (down ? 5 : 0), (w - 16) / 9 - 4, 12, 3); fillStroke(ctx, i % 4 === 0 ? '#c9b27a' : '#dcd6cc', 2.5); }
}
function drawStool(ctx, x, y, top) {
  line(ctx, x, top + 10, x, y - 8, 12, '#2f323b'); line(ctx, x - 50, y, x + 50, y, 10, '#2f323b');
  ctx.beginPath(); ctx.ellipse(x, top, 62, 16, 0, 0, TAU); fillStroke(ctx, '#3c4150', 5);
}
function drawMug(ctx, x, y, s = 1, steamT = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(26, -26, 14, -1.2, 1.2); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  rrect(ctx, -22, -50, 46, 50, 8); fillStroke(ctx, '#e8e2d6', 5);
  ctx.fillStyle = '#d8573a'; ctx.fillRect(-19, -34, 40, 8);
  if (steamT != null) for (let i = 0; i < 3; i++) { const k = ((steamT * .6 + i / 3) % 1); ctx.globalAlpha = (1 - k) * .5; ctx.beginPath(); ctx.moveTo(-8 + i * 9, -56 - k * 60); ctx.bezierCurveTo(-18 + i * 9, -70 - k * 60, 2 + i * 9, -80 - k * 60, -8 + i * 9, -95 - k * 60); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.restore();
}
function drawEspresso(ctx, x, y, t) {
  // counter + machine
  rrect(ctx, x - 160, y - 300, 320, 300, 8); fillStroke(ctx, '#3a3f4f', 5);
  rrect(ctx, x - 120, y - 520, 240, 220, 18); fillStroke(ctx, '#b8bcc6', 5);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x + 40, y - 515, 75, 210);
  rrect(ctx, x - 95, y - 495, 190, 50, 8); fillStroke(ctx, '#2a2d34', 4);
  circle(ctx, x - 55, y - 470, 10); ctx.fillStyle = '#7dff9a'; ctx.fill(); circle(ctx, x - 20, y - 470, 10); ctx.fillStyle = '#ff8b4a'; ctx.fill();
  rrect(ctx, x - 35, y - 420, 70, 24, 6); fillStroke(ctx, '#2a2d34', 4); line(ctx, x - 70, y - 408, x - 110, y - 400, 10);
  drawMug(ctx, x - 6, y - 318, .7, t);
}
function drawPlant(ctx, x, y) {
  rrect(ctx, x - 40, y - 70, 80, 70, 10); fillStroke(ctx, '#c66a43', 5);
  const R = rng(5); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (R() - .5) * 1.8; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 55, y - 70 + Math.sin(a) * 70, 18, 46, a + Math.PI / 2, 0, TAU); fillStroke(ctx, '#3f8f5a', 4); }
}
// light: glow added with 'screen' (after the night grade)
function glow(ctx, x, y, r, col, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// whole-frame night grade: multiply by a cool blue
function night(ctx, col = '#8494c4', a = 1) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// the main set: everything in world coordinates, drawn through cam
// st = {t, maraType, devon:{x, mode}, ...}
const DESK = { x: 860, w: 380, top: 1240 };    // Mara's desk
const MARA_POS = { x: 1330, stool: 1350 };     // her stool
function drawSet(ctx, cam, t, st = {}) {
  applyCam(ctx, cam, .12); drawNightSky(ctx);
  applyCam(ctx, cam, .3); drawCity(ctx, 1320, t, true);
  applyCam(ctx, cam, .45); drawCity(ctx, 1300, t);
  applyCam(ctx, cam, .9);
  drawGlassWall(ctx, -900, 1170, 150, WALL_BASE + 20, t);
  drawWallMonitors(ctx, 1170, 2600, 150, WALL_BASE + 20, t);
  drawCeiling(ctx, -1200, 2800, 150);
  applyCam(ctx, cam, 1);
  drawFloor(ctx, -1400, 3200, WALL_BASE, 2800);
  // the empty desks of the sixty who left
  drawStandingDesk(ctx, -620, 1330, 300, 1050, { top: '#6f5a46' }); drawDeskMonitor(ctx, -470, 1050, 180, 110, { off: true });
  drawStandingDesk(ctx, -180, 1340, 300, 1060, { top: '#6f5a46' }); drawDeskMonitor(ctx, -30, 1060, 180, 110, { off: true });
  drawEspresso(ctx, 360, 1300, t);
  drawPlant(ctx, 610, 1300);
  drawStandingDesk(ctx, 1750, 1345, 300, 1060, { top: '#6f5a46' }); drawDeskMonitor(ctx, 1900, 1060, 180, 110, { off: true });
  // Mara's desk
  drawStandingDesk(ctx, DESK.x, FLOOR_Y, DESK.w, DESK.top);
  drawDeskMonitor(ctx, DESK.x + 160, DESK.top, 300, 200, { t, skew: -.06, cursor: true, seed: 11, scroll: st.scroll ?? 1.5 });
  drawKeyboard(ctx, DESK.x + 230, DESK.top, 150, t, st.typing !== false);
  if (st.mugOnDesk) drawMug(ctx, DESK.x + 40, DESK.top, .8);
  drawStool(ctx, MARA_POS.x, FLOOR_Y, MARA_POS.stool);
  if (st.devonStool) drawStool(ctx, st.devonStool, FLOOR_Y, 1380);
}
// Mara seated at her desk, facing left; hands on the keyboard while typing
function drawMara(ctx, t, o = {}) {
  const s = o.s || 470;
  const typing = o.typing !== false;
  const k1 = typing ? Math.max(0, Math.sin(t * 13)) * .02 : 0, k2 = typing ? Math.max(0, Math.sin(t * 13 + 2.2)) * .02 : 0;
  const lookUp = o.lookUp || 0;
  const arms = o.arms || { L: { ik: [.47, -.52 + k1], bend: -1 }, R: { ik: [.6, -.5 + k2], bend: -1 } };
  drawStick(ctx, C(MARA, {
    x: MARA_POS.x + 20, y: MARA_POS.stool + .3 * s - 4, s, flip: -1, legs: SEAT_LEGS, shadow: false, lean: o.lean ?? .05, armLen: 1.25,
    headTilt: (o.headTilt ?? .08) - lookUp * .1, arms, glassGlow: o.glassGlow ?? .8,
    face: Object.assign({ turn: o.turn ?? .55, look: o.look || [.8, .35 - lookUp * .5], blink: blinkAt(t, 1), brow: true, browAng: -.05 }, faceTalk('MARA', t), o.face || {}),
  }));
}
function C(base, extra) { return Object.assign({}, base, extra); }
function drawDevon(ctx, t, o = {}) {
  const s = o.s || 520;
  const tabletA = o.tablet !== false;
  const arms = o.arms || { L: { ik: [.3, -.48], bend: -1 }, R: { ik: [.28, -.36], bend: -1 } };
  drawStick(ctx, C(DEVON, {
    x: o.x, y: o.y || FLOOR_Y, s, flip: o.flip || -1, legs: o.legs || STAND_LEGS, lean: o.lean || 0, bob: o.bob || 0, shadow: o.shadow,
    headTilt: o.headTilt || 0, arms, armLen: 1.15,
    prop: (cx, k, hand, ang, side) => {
      if (tabletA && k === 'L') { cx.save(); cx.translate(hand[0], hand[1]); cx.rotate(-.35); cx.beginPath(); cx.roundRect(-.02, -.11, .05, .2, .012); cx.fillStyle = '#222630'; cx.fill(); cx.lineWidth = .009; cx.strokeStyle = INK; cx.stroke(); cx.fillStyle = 'rgba(110,200,255,.9)'; cx.fillRect(-.012, -.1, .034, .18); cx.restore(); }
      if (o.mug !== false && k === 'R') { cx.save(); cx.translate(hand[0] + .01, hand[1]); cx.scale(1 / s, 1 / s); drawMug(cx, 0, 30, .9, o.steam ? t : null); cx.restore(); }
    },
    face: Object.assign({ turn: o.turn ?? .5, look: o.look || [.6, .1], blink: blinkAt(t, 2) }, faceTalk('DEVON', t), o.face || {}),
  }));
}
