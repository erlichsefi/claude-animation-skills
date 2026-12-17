// ---------- inserts: screens, cards and the small explainer worlds ----------
function popK(lt, at, d = .35) { return clamp((lt - at) / d); }
function panelBox(ctx, x, y, w, h, a = 1, col = 'rgba(10,16,30,.88)', edge = 'rgba(140,190,255,.5)') {
  ctx.save(); ctx.globalAlpha = a; rrect(ctx, x, y, w, h, 22); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = edge; ctx.stroke(); ctx.restore();
}
function lbl(ctx, s, x, y, size, col = '#e8eefc', weight = 600, align = 'left', font = SANS) { ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); }

// the tablet in Devon's hands, blown up beside them
function tabletPanel(ctx, x, y, w, h, lt, kind) {
  const k = backOut(popK(lt, .25, .4)); if (k <= 0) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h / 2);
  rrect(ctx, x - 16, y - 16, w + 32, h + 32, 34); fillStroke(ctx, '#1c1f27', 6);
  rrect(ctx, x, y, w, h, 18); ctx.fillStyle = '#0d1424'; ctx.fill();
  ctx.save(); rrect(ctx, x, y, w, h, 18); ctx.clip();
  if (kind === 'drift') {
    lbl(ctx, 'EU SETTLEMENT BATCH', x + 28, y + 40, 24, '#8fb2ff', 700);
    lbl(ctx, 'model: synth-9.4-prod', x + 28, y + 74, 22, '#7d8bb0', 500, 'left', MONO);
    const gx = x + 28, gy = y + 110, gw = w - 56, gh = h - 150;
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + i * gh / 4); ctx.lineTo(gx + gw, gy + i * gh / 4); ctx.stroke(); }
    // expected (flat) vs actual (drifting)
    const prog = clamp((lt - .5) / 2.5);
    ctx.setLineDash([10, 10]); line(ctx, gx, gy + gh * .55, gx + gw, gy + gh * .55, 3, '#5f6f95'); ctx.setLineDash([]);
    ctx.beginPath(); const n = Math.floor(40 * prog);
    for (let i = 0; i <= n; i++) { const u = i / 40; const yy = gy + gh * .55 - (u > .45 ? Math.pow((u - .45) / .55, 1.6) * gh * .42 : 0) + Math.sin(i * 1.7) * 5; i ? ctx.lineTo(gx + u * gw, yy) : ctx.moveTo(gx + u * gw, yy); }
    ctx.lineWidth = 5; ctx.strokeStyle = '#ff6b5a'; ctx.stroke();
    const bk = backOut(popK(lt, 3.0, .35));
    if (bk > 0) { ctx.save(); ctx.translate(gx + gw - 90, gy + 40); ctx.scale(bk, bk); rrect(ctx, -80, -32, 160, 64, 14); fillStroke(ctx, '#ff6b5a', 0); lbl(ctx, '+4.0%', 0, 2, 34, '#fff', 700, 'center'); ctx.restore(); }
    const fx = popK(lt, 3.8, .3); if (fx > 0) { ctx.globalAlpha = fx; lbl(ctx, 'FX rounding · cross-border refunds', gx, gy + gh + 22, 21, '#ffb3a8', 600); ctx.globalAlpha = 1; }
  } else if (kind === 'regress') {
    lbl(ctx, 'REGRESSION SUITE', x + 28, y + 40, 24, '#8fb2ff', 700);
    const v = Math.min(99.8, 60 + 39.8 * easeOut(clamp((lt - .4) / 1.6)));
    lbl(ctx, v.toFixed(1) + '%', x + w / 2, y + 170, 120, '#5ff08a', 700, 'center');
    lbl(ctx, 'passed', x + w / 2, y + 250, 28, '#7d8bb0', 600, 'center');
    for (let i = 0; i < 24; i++) { const c = i % 12, r = Math.floor(i / 12); const ok = i !== 17; const a = popK(lt, .5 + i * .05, .2); ctx.globalAlpha = a; rrect(ctx, x + 40 + c * 40, y + 300 + r * 44, 30, 30, 6); ctx.fillStyle = ok ? '#2fb36a' : '#e0a531'; ctx.fill(); } ctx.globalAlpha = 1;
  }
  ctx.restore(); ctx.restore();
}
function tagCard(ctx, x, y, lt, at, a, b) {
  const k = backOut(popK(lt, at, .35)); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  rrect(ctx, 0, 0, 520, 130, 18); ctx.fillStyle = 'rgba(10,16,12,.88)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(125,255,154,.6)'; ctx.stroke();
  lbl(ctx, a, 30, 45, 34, GREEN, 500, 'left', MONO); lbl(ctx, 'in the ' + b, 30, 92, 26, '#9fc8a8', 600);
  ctx.restore();
}
function fileChip(ctx, x, y, name, col) {
  rrect(ctx, x, y, 30 + name.length * 19, 70, 14); ctx.fillStyle = 'rgba(10,14,24,.85)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
  lbl(ctx, name, x + 18, y + 36, 30, col, 500, 'left', MONO);
}

// a synthetic worker: a small boxy robot with a screen face
function drawRobot(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.tilt || 0);
  const bob = Math.sin(t * 6 + (o.ph || 0)) * 3;
  line(ctx, -14, -10, -18, -40, 8); line(ctx, 14, -10, 18, -40, 8);
  rrect(ctx, -40, -110 + bob, 80, 75, 16); fillStroke(ctx, o.body || '#d9dee8', 5);
  rrect(ctx, -50, -190 + bob, 100, 78, 18); fillStroke(ctx, o.body || '#d9dee8', 5);
  rrect(ctx, -38, -180 + bob, 76, 56, 10); ctx.fillStyle = '#0d1424'; ctx.fill();
  const eye = o.eye || '#6fd0ff';
  if (o.confused) { lbl(ctx, '?', 0, -152 + bob, 40, eye, 700, 'center'); }
  else { circle(ctx, -14, -152 + bob, 7); ctx.fillStyle = eye; ctx.fill(); circle(ctx, 14, -152 + bob, 7); ctx.fill(); }
  line(ctx, 0, -190 + bob, 0, -215 + bob, 5); circle(ctx, 0, -220 + bob, 8); fillStroke(ctx, '#ff6b5a', 4);
  // arms
  const ar = o.arm || 0;
  line(ctx, -40, -92 + bob, -72, -60 + bob - ar * 60, 8); line(ctx, 40, -92 + bob, 72, -60 + bob - (o.armR ?? ar) * 60, 8);
  if (o.label) lbl(ctx, o.label, 0, -72 + bob, 13, '#333a4a', 700, 'center', MONO);
  ctx.restore();
}

// F: the model guessing at the old module
function legacyExplainer(ctx, lt, t) {
  const cam = { x: 540 + lt * 4, y: 960, z: 1 + lt * .01 };
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1226'); g.addColorStop(1, '#1c2446'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  // grid floor
  ctx.strokeStyle = 'rgba(120,160,255,.12)'; ctx.lineWidth = 2; for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(540 + i * 60, 1150); ctx.lineTo(540 + i * 260, 1900); ctx.stroke(); }
  for (let y = 1150, k = 1; y < 1900; k *= 1.3, y += 30 * k) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(1300, y); ctx.stroke(); }
  // the legacy module: a heavy beige box from another era
  const mx = 300, my = 1180;
  rrect(ctx, mx - 190, my - 360, 380, 360, 16); fillStroke(ctx, '#cfc3a3', 6);
  ctx.fillStyle = 'rgba(60,40,10,.18)'; ctx.fillRect(mx + 70, my - 355, 115, 350);
  rrect(ctx, mx - 150, my - 320, 300, 150, 10); fillStroke(ctx, '#1a2418', 5);
  ctx.font = `500 22px ${MONO}`; ctx.fillStyle = GREEN; ctx.textAlign = 'left'; ['TAX_HOOK v2.3', 'CARRY  = 1', 'TS 23:59:60'].forEach((s, i) => ctx.fillText(s, mx - 135, my - 285 + i * 40));
  for (let i = 0; i < 5; i++) { rrect(ctx, mx - 150 + i * 62, my - 140, 46, 20, 4); fillStroke(ctx, '#9a8f74', 3); }
  lbl(ctx, 'LEGACY TAX HOOK', mx, my - 60, 30, '#4a3f2a', 700, 'center');
  // a leap-second clock above it
  const ck = backOut(popK(lt, 1.2, .4));
  if (ck > 0) { ctx.save(); ctx.translate(mx, 560); ctx.scale(ck, ck); rrect(ctx, -200, -60, 400, 120, 20); fillStroke(ctx, '#151b2e', 5); lbl(ctx, '23:59:' + (lt > 2.4 ? '60' : '59'), 0, 4, 64, lt > 2.4 ? '#ffb84d' : '#e8eefc', 500, 'center', MONO); ctx.restore();
    if (lt > 2.4) lbl(ctx, 'leap second', mx, 660, 30, '#ffb84d', 600, 'center'); }
  // Synth-9.4, guessing
  const rx = 770, ry = 1240;
  drawRobot(ctx, rx, ry, 1.6, t, { confused: lt > 1.6 && lt < 6.2, arm: lt > 1.6 ? .5 + Math.sin(t * 5) * .2 : 0, armR: 0, label: 'SYNTH-9.4' });
  // guess bubble
  const gk = backOut(popK(lt, 2.8, .35));
  if (gk > 0) { ctx.save(); ctx.translate(800, 720); ctx.scale(gk, gk); ctx.globalAlpha = 1 - popK(lt, 4.9, .3); ctx.beginPath(); ctx.ellipse(0, 0, 200, 95, 0, 0, TAU); fillStroke(ctx, '#f4f1ea', 6); circle(ctx, -40, 120, 18); fillStroke(ctx, '#f4f1ea', 5); circle(ctx, -15, 160, 10); fillStroke(ctx, '#f4f1ea', 4); lbl(ctx, '...probably', 0, -18, 34, '#333', 700, 'center'); lbl(ctx, 'like this?', 0, 26, 34, '#333', 700, 'center'); ctx.restore(); }
  // the 2016 post-mortem nobody fed it, gathering dust on a shelf
  const pk = popK(lt, 5.2, .5);
  if (pk > 0) {
    ctx.save(); ctx.globalAlpha = pk; const y = lerp(600, 560, easeOut(pk));
    line(ctx, 560, y + 6, 1060, y + 6, 12, '#5a4632');
    ctx.save(); ctx.translate(800, y); ctx.rotate(-.03);
    rrect(ctx, -170, -200, 340, 200, 10); fillStroke(ctx, '#d9b56a', 6); rrect(ctx, -170, -224, 120, 30, 8); fillStroke(ctx, '#d9b56a', 5);
    lbl(ctx, 'POST-MORTEM', 0, -125, 34, '#4a3a1a', 700, 'center'); lbl(ctx, '2016', 0, -78, 44, '#4a3a1a', 700, 'center', MONO);
    // dust
    const R = rng(4); ctx.fillStyle = 'rgba(230,220,200,.55)'; for (let i = 0; i < 40; i++) { circle(ctx, -160 + R() * 320, -205 + R() * 12, 2 + R() * 3); ctx.fill(); }
    ctx.restore();
    const uk = popK(lt, 6.4, .3); if (uk > 0) { ctx.globalAlpha = uk; ctx.save(); ctx.translate(900, y + 70); ctx.rotate(.1); rrect(ctx, -110, -34, 220, 68, 10); ctx.lineWidth = 6; ctx.strokeStyle = '#ff5a4a'; ctx.stroke(); lbl(ctx, 'UNREAD', 0, 3, 38, '#ff5a4a', 700, 'center'); ctx.restore(); }
    ctx.restore();
    // the robot looks at it, too late
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// G: the synthetic patch loop: workers running a loop, cases counting up, a 20 minute clock
function patchLoop(ctx, x, y, w, h, lt) {
  const k = popK(lt, .5, .4); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; panelBox(ctx, x, y, w, h);
  lbl(ctx, 'SYNTHETIC PATCH LOOP', x + 34, y + 46, 28, '#8fb2ff', 700);
  const cx = x + 300, cy = y + 300, rx = 210, ry = 140;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.lineWidth = 6; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -lt * 80; ctx.strokeStyle = 'rgba(111,208,255,.6)'; ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 6; i++) { const a = lt * 1.6 + i / 6 * TAU; drawRobot(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + 45, .42, lt + i, { ph: i, arm: .3 }); }
  lbl(ctx, 'fix', cx, cy - 10, 34, '#6fd0ff', 700, 'center', MONO);
  const cases = Math.floor(300 * easeOut(clamp((lt - 2.2) / 3)));
  lbl(ctx, String(cases), x + w - 210, y + 210, 84, '#e8eefc', 500, 'center', MONO); lbl(ctx, 'test cases', x + w - 210, y + 268, 26, '#7d8bb0', 600, 'center');
  const mins = Math.max(0, 20 - Math.floor(20 * clamp((lt - 4.5) / 3)));
  lbl(ctx, '00:' + String(mins).padStart(2, '0') + ':00', x + w - 210, y + 380, 52, '#f2c14e', 500, 'center', MONO); lbl(ctx, 'to converge', x + w - 210, y + 430, 26, '#7d8bb0', 600, 'center');
  ctx.restore();
}

// H: the audit log replay: next Tuesday, seven years back, a mismatch
function auditReplay(ctx, lt, t) {
  const cam = { x: 540, y: 960 + lt * 3, z: 1 + lt * .012 }; applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1222'); g.addColorStop(1, '#22182c'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  // calendar page: TUESDAY
  const ck = backOut(popK(lt, .3, .4));
  if (ck > 0) { ctx.save(); ctx.translate(300, 470); ctx.scale(ck, ck); ctx.rotate(-.05);
    rrect(ctx, -170, -170, 340, 340, 22); fillStroke(ctx, '#f4f1ea', 6); ctx.save(); rrect(ctx, -170, -170, 340, 340, 22); ctx.clip(); ctx.fillStyle = '#d8453a'; ctx.fillRect(-170, -170, 340, 95); ctx.restore(); rrect(ctx, -170, -170, 340, 340, 22); fillStroke(ctx, null, 6);
    lbl(ctx, 'NEXT', 0, -122, 40, '#fff', 700, 'center'); lbl(ctx, 'TUE', 0, 40, 120, '#222', 700, 'center'); ctx.restore(); }
  // the central bank
  const bk = popK(lt, 1.6, .5);
  if (bk > 0) { ctx.save(); ctx.globalAlpha = bk; ctx.translate(780, 600);
    ctx.beginPath(); ctx.moveTo(-200, -100); ctx.lineTo(0, -200); ctx.lineTo(200, -100); ctx.closePath(); fillStroke(ctx, '#c9cfe0', 6);
    for (let i = 0; i < 5; i++) { rrect(ctx, -170 + i * 75, -90, 40, 200, 6); fillStroke(ctx, '#c9cfe0', 5); }
    rrect(ctx, -210, 110, 420, 40, 6); fillStroke(ctx, '#aab2c8', 6); lbl(ctx, 'CENTRAL BANK', 0, -128, 24, '#2a3050', 700, 'center'); ctx.restore(); }
  // the replay tape: years rewinding
  const rk = popK(lt, 2.8, .4);
  if (rk > 0) {
    ctx.save(); ctx.globalAlpha = rk;
    panelBox(ctx, 70, 860, 940, 470);
    lbl(ctx, 'AUDIT LOG · 7-YEAR REPLAY', 110, 910, 28, '#8fb2ff', 700);
    const p = easeOut(clamp((lt - 3.2) / 2.8)); const yr = Math.round(2026 - 7 * p);
    lbl(ctx, String(yr), 540, 1035, 120, '#e8eefc', 500, 'center', MONO);
    // tape
    ctx.save(); ctx.beginPath(); ctx.rect(110, 1120, 860, 170); ctx.clip();
    for (let i = -2; i < 14; i++) { const xx = 110 + ((i * 90 + p * 2400) % 1260) - 90; rrect(ctx, xx, 1140, 76, 130, 8); const bad = lt > 6.3 && i === 6; ctx.fillStyle = bad ? '#ff5a4a' : '#2a3352'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let r = 0; r < 5; r++) ctx.fillRect(xx + 10, 1158 + r * 22, 40 + ((i * 7 + r * 13) % 20), 6); }
    ctx.restore();
    // rewind icon
    ctx.fillStyle = '#e8eefc'; for (const dx of [0, 50]) { ctx.beginPath(); ctx.moveTo(840 + dx, 1000); ctx.lineTo(840 + dx, 1070); ctx.lineTo(790 + dx, 1035); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  const mk = backOut(popK(lt, 6.4, .35));
  if (mk > 0) { ctx.save(); ctx.translate(540, 1205); ctx.scale(mk, mk); ctx.rotate(-.04); rrect(ctx, -300, -55, 600, 110, 16); ctx.fillStyle = '#ff5a4a'; ctx.fill(); lbl(ctx, 'AUDIT MISMATCH', 0, 4, 54, '#fff', 700, 'center'); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// J: a penny disappears in Frankfurt, an auditor's loupe finds the hole
function pennyFrankfurt(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1.0 + lt * .02 }; applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1024'); g.addColorStop(.7, '#243262'); g.addColorStop(1, '#3d3a6c'); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  // skyline: a few towers along a river
  const T = [[60, 420], [170, 560], [300, 740], [420, 520], [520, 880], [640, 600], [760, 700], [880, 470], [990, 540]];
  T.forEach(([x, h], i) => { ctx.fillStyle = '#0d1330'; ctx.fillRect(x - 50, 1300 - h, 100, h); const R = rng(i + 3); ctx.fillStyle = '#ffd98a'; for (let yy = 1300 - h + 20; yy < 1290; yy += 28) for (let xx = x - 38; xx < x + 40; xx += 22) if (R() < .35) { ctx.globalAlpha = .6; ctx.fillRect(xx, yy, 10, 14); } ctx.globalAlpha = 1; if (i === 4) { ctx.fillStyle = '#0d1330'; ctx.fillRect(x - 4, 1300 - h - 90, 8, 90); } });
  ctx.fillStyle = '#121a3a'; ctx.fillRect(-200, 1300, W + 400, 1000);
  ctx.globalAlpha = .25; T.forEach(([x, h]) => { ctx.fillStyle = '#2c3a70'; ctx.fillRect(x - 50, 1300, 100, h * .3); }); ctx.globalAlpha = 1;
  lbl(ctx, 'FRANKFURT', 540, 300, 40, '#9fb4d8', 600, 'center');
  // the coin, spinning, then gone
  const fall = clamp((lt - .5) / 1.6), y = lerp(420, 860, easeOut(fall)), spin = Math.cos(t * 9);
  const gone = clamp((lt - 2.6) / .25);
  if (gone < 1) { ctx.save(); ctx.translate(540, y); ctx.globalAlpha = 1 - gone; ctx.scale(Math.max(.08, Math.abs(spin)) * (1 + gone), 1 + gone); circle(ctx, 0, 0, 70); fillStroke(ctx, '#d9884a', 7); circle(ctx, 0, 0, 52); ctx.lineWidth = 4; ctx.strokeStyle = '#a95f2a'; ctx.stroke(); lbl(ctx, '€0.01', 0, 3, 30, '#6a3510', 700, 'center'); ctx.restore(); }
  if (gone > 0 && gone < 1) puff(ctx, 540, y, 90 * gone + 30, t, '#e8e0d0', 4, 1 - gone);
  // the auditor's loupe and the empty outline
  const lk = backOut(popK(lt, 3.3, .4));
  if (lk > 0) {
    ctx.save(); ctx.setLineDash([10, 10]); circle(ctx, 540, 860, 70); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(lerp(820, 600, easeOut(clamp((lt - 3.3) / .8))), lerp(1050, 920, easeOut(clamp((lt - 3.3) / .8)))); ctx.scale(lk, lk);
    line(ctx, 80, 80, 200, 200, 30, '#3a2a1e'); circle(ctx, 0, 0, 120); ctx.fillStyle = 'rgba(180,220,255,.15)'; ctx.fill(); ctx.lineWidth = 18; ctx.strokeStyle = '#2a2a33'; ctx.stroke();
    ctx.restore();
    const qk = popK(lt, 4.3, .3); if (qk > 0) { ctx.globalAlpha = qk; lbl(ctx, '-0.01', 540, 1000, 60, '#ff6b5a', 700, 'center', MONO); ctx.globalAlpha = 1; }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// N: ledger_reconcile.c on Mara's screen, line 418, then the diff
const CODE = [
  [410, 'static int64_t split_minor(ledger_t *l, int64_t amt,'],
  [411, '                           int64_t parts, int rule)'],
  [412, '{'],
  [413, '    int64_t q   = amt / parts;'],
  [414, '    int64_t rem = amt % parts;'],
  [415, '    /* disputed splits: see 2016 PM-0219 */'],
  [416, '    if (l->flags & LF_DISPUTED) {'],
  [417, '        int64_t half = parts / 2;'],
  [418, '        q = round_toward_zero(amt, parts);'],
  [419, '        l->carry += rem;'],
  [420, '    }'],
  [421, '    tax_hook_apply(l, &q, l->ts_leap);'],
  [422, '    return q;'],
  [423, '}'],
];
function codeScreen(ctx, lt, t) {
  const hh = handheld(t, 1.2);
  const zoom = lerp(1, 1.12, ease(clamp(lt / 3)));
  ctx.save(); ctx.translate(540 + hh[0], 900 + hh[1]); ctx.scale(zoom, zoom); ctx.translate(-540, -900);
  ctx.fillStyle = '#0a0c0d'; ctx.fillRect(-100, -100, W + 200, H + 200);
  rrect(ctx, 30, 250, 1020, 1100, 26); ctx.fillStyle = CHAR; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2a2f33'; ctx.stroke();
  lbl(ctx, 'ledger_reconcile.c', 70, 300, 30, '#9fc8a8', 500, 'left', MONO);
  // diff swap moment: the fix types in around the "banker's rounding" line
  const fixAt = S('m9') - (E('m7') + .5) + .4;
  const showDiff = clamp((lt - fixAt) / .4);
  const y0 = 370, lh = 62;
  CODE.forEach(([n, s], i) => {
    const y = y0 + i * lh;
    const hot = n === 418;
    if (hot) { const hk = clamp((lt - .4) / .4); ctx.fillStyle = `rgba(255,${lerp(220, 90, showDiff)},${lerp(80, 80, showDiff)},${.18 * hk + .1 * hk * Math.sin(t * 5)})`; ctx.fillRect(40, y - 28, 1000, 56); }
    lbl(ctx, String(n), 70, y, 26, hot ? '#e8eefc' : '#4f6a55', 500, 'left', MONO);
    let src = hot && showDiff > .5 ? s.replace('round_toward_zero', 'round_half_even') : s;
    lbl(ctx, src, 150, y, 25, hot ? '#ffe0a0' : GREEN, 500, 'left', MONO);
  });
  // "round toward zero" callout
  const rk = backOut(popK(lt, 1.2, .35));
  if (rk > 0 && showDiff < 1) { ctx.save(); ctx.translate(560, 370 + 8 * lh + 80); ctx.scale(rk, rk); ctx.globalAlpha = 1 - showDiff; rrect(ctx, -300, -38, 600, 76, 14); ctx.fillStyle = '#e0a531'; ctx.fill(); lbl(ctx, 'tidy: rounds toward zero', 0, 2, 32, '#1a1408', 700, 'center'); ctx.restore(); }
  // the diff panel
  if (showDiff > 0) {
    ctx.save(); ctx.globalAlpha = showDiff; const y = 1260 - 230 * easeOut(showDiff);
    rrect(ctx, 60, y - 40, 960, 230, 18); ctx.fillStyle = '#0f1512'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#2f8f4a'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,90,74,.18)'; ctx.fillRect(70, y + 6, 940, 54); ctx.fillStyle = 'rgba(95,240,138,.18)'; ctx.fillRect(70, y + 72, 940, 54);
    lbl(ctx, '- q = round_toward_zero(amt, parts);', 90, y + 33, 26, '#ff9c90', 500, 'left', MONO);
    lbl(ctx, '+ q = round_half_even(amt, parts);', 90, y + 99, 26, '#9df5b6', 500, 'left', MONO);
    lbl(ctx, "banker's rounding: 2.5 → 2   3.5 → 4", 90, y + 158, 24, '#9fc8a8', 600);
    ctx.restore();
  }
  ctx.restore();
  // green spill
  glow(ctx, 540, 800, 900, 'rgba(90,255,140,.10)');
}

// O: tidy vs accurate
function tidyVsAccurate(ctx, lt, t) {
  ctx.fillStyle = '#0c0f1c'; ctx.fillRect(0, 0, W, H);
  const split = 900;
  const ak = backOut(popK(lt, .3, .4)), bk = backOut(popK(lt, 2.2, .4));
  // top: TIDY -> a clean benchmark (trophy)
  ctx.fillStyle = '#141a33'; ctx.fillRect(0, 0, W, split);
  lbl(ctx, 'TIDY', 540, 240, 64, '#e0a531', 700, 'center');
  if (ak > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(ak * .9, ak * .9);
    ctx.beginPath(); ctx.moveTo(-110, -150); ctx.lineTo(110, -150); ctx.quadraticCurveTo(110, 20, 0, 40); ctx.quadraticCurveTo(-110, 20, -110, -150); fillStroke(ctx, '#f2c14e', 7);
    ctx.beginPath(); ctx.arc(-110, -90, 50, Math.PI * .5, Math.PI * 1.5); ctx.lineWidth = 14; ctx.strokeStyle = '#f2c14e'; ctx.stroke(); ctx.beginPath(); ctx.arc(110, -90, 50, -Math.PI * .5, Math.PI * .5); ctx.stroke();
    rrect(ctx, -22, 40, 44, 60, 4); fillStroke(ctx, '#f2c14e', 6); rrect(ctx, -90, 100, 180, 44, 8); fillStroke(ctx, '#6a4b2a', 6);
    lbl(ctx, 'clean benchmark', 0, 200, 34, '#e8eefc', 600, 'center'); ctx.restore(); }
  // bottom: ACCURATE -> out of court (gavel stays down)
  ctx.fillStyle = '#0f1f18'; ctx.fillRect(0, split, W, H - split);
  line(ctx, 0, split, W, split, 4, 'rgba(255,255,255,.15)');
  lbl(ctx, 'ACCURATE', 540, split + 90, 64, '#7dff9a', 700, 'center');
  if (bk > 0) { ctx.save(); ctx.translate(540, split + 290); ctx.scale(bk * .8, bk * .8);
    rrect(ctx, -150, 40, 300, 40, 10); fillStroke(ctx, '#7a5432', 6);
    ctx.save(); ctx.rotate(-.5 + .5 * easeOut(clamp((lt - 2.5) / .4))); rrect(ctx, -12, -150, 24, 170, 8); fillStroke(ctx, '#8a5e38', 6); rrect(ctx, -70, -200, 140, 60, 14); fillStroke(ctx, '#8a5e38', 6); ctx.restore();
    // a slash: no court
    ctx.beginPath(); ctx.arc(0, -40, 190, 0, TAU); ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(255,90,74,.9)'; ctx.stroke(); line(ctx, -134, -174, 134, 94, 14, 'rgba(255,90,74,.9)');
    ctx.restore();
    lbl(ctx, 'stays out of court', 540, split + 470, 34, '#e8eefc', 600, 'center'); }
}
// P: watch gears, faint, over the two of them
function gears(ctx, x, y, t, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen';
  const gear = (cx, cy, r, n, rot) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const aa = i / (n * 2) * TAU; const rr = i % 2 ? r : r * .84; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } ctx.closePath(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(242,193,78,.8)'; ctx.stroke(); circle(ctx, 0, 0, r * .25); ctx.stroke(); ctx.restore(); };
  gear(x - 120, y, 130, 16, t * .4); gear(x + 95, y - 90, 80, 10, -t * .65 + .2); gear(x + 120, y + 100, 60, 8, -t * .87);
  ctx.restore();
}
