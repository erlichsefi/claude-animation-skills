// ---------- compositor: shots on the dialogue clock, cuts/dissolves, subtitles, grade ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
const buf2 = document.createElement('canvas'); buf2.width = W; buf2.height = H; const bctx2 = buf2.getContext('2d');
const DUR = TL.dur;
SHOTS[SHOTS.length - 1].end = DUR;
window.SHOT_SPANS = SHOTS.map(s => [s.start, s.end]);
const TOTAL_FRAMES = Math.round(DUR * FPS);

const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

const SUB_COL = { MARA: '#b8f7c6', DEVON: '#bfe6ff' };
function wrap(ctx, s, maxW) { const w = s.split(' '); const lines = []; let cur = ''; for (const x of w) { const tryS = cur ? cur + ' ' + x : x; if (ctx.measureText(tryS).width > maxW && cur) { lines.push(cur); cur = x; } else cur = tryS; } if (cur) lines.push(cur); return lines; }
function drawSubtitle(ctx, t) {
  const sb = TL.subs.find(s => t >= s.s && t < s.e); if (!sb) return;
  const a = clamp((t - sb.s) / .08) * clamp((sb.e - t) / .08);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  ctx.font = `600 50px ${SANS}`; const lines = wrap(ctx, sb.text, 820);
  const lh = 64, y0 = 1470 - (lines.length - 1) * lh / 2;
  // speaker tag
  ctx.font = `700 26px ${SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = SUB_COL[sb.who]; ctx.globalAlpha = a * .9; ctx.fillText(sb.who, 540, y0 - 62); ctx.globalAlpha = a;
  ctx.font = `600 50px ${SANS}`;
  lines.forEach((L, i) => {
    const y = y0 + i * lh; const w = ctx.measureText(L).width;
    ctx.fillStyle = 'rgba(6,8,14,.62)'; ctx.beginPath(); ctx.roundRect(540 - w / 2 - 22, y - 32, w + 44, 64, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(L, 540, y + 2);
  });
  ctx.restore();
}
function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore();
}
function renderFrame(f) {
  const t = Math.min(f / FPS, DUR - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i], prev = SHOTS[i - 1];
  out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.fillStyle = '#000'; out.fillRect(0, 0, W, H);
  renderShot(bctx, i, t);
  out.drawImage(buf, 0, 0);
  // dissolve in from the previous shot
  const DS = prev && prev.tr === 'dissolve' ? (prev.dis || .6) : 0;
  if (DS && t < s.start + DS) { renderShot(bctx2, i - 1, t); out.globalAlpha = 1 - ease((t - s.start) / DS); out.drawImage(buf2, 0, 0); out.globalAlpha = 1; }
  // grade: vignette + grain
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  const g = out.createRadialGradient(540, 900, 450, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,4,12,.5)'); out.fillStyle = g; out.fillRect(0, 0, W, H);
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = .08; const pat = out.createPattern(grains[f % 4], 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(-256, -256, W + 512, H + 512);
  out.restore();
  if (window.OVERLAY) OVERLAY(out, t);
  drawSubtitle(out, t);
  // fade from / to black
  const fa = Math.max(clamp(1 - t / .8), clamp((t - (DUR - 1.2)) / 1.2));
  if (fa > 0) { out.save(); out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = fa; out.fillStyle = '#000'; out.fillRect(0, 0, W, H); out.restore(); }
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
