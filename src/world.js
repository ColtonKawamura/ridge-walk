/* ---------- volumetric pixel blobs: tree crowns, bushes, clouds ---------- */
function blobs(w, h, list, pal, seed, o = {}) {
  const edge = o.edge === undefined ? .4 : o.edge, noise = o.noise === undefined ? .26 : o.noise, flat = o.flat || 1e9;
  return indexed(w, h, (x, y) => {
    if (y > flat) return 0; let best = -1e9, nx = 0, ny = 0, nz = 0, lb = 0, hit = false; const e = 1 + (h2(x, y, seed) - .5) * edge;
    for (const q of list) { const dx = (x + .5 - q.x) / q.r, dy = (y + .5 - q.y) / (q.r * (q.sy || 1)), d = dx * dx + dy * dy; if (d < e) { const k = Math.sqrt(Math.max(0, 1 - Math.min(d, 1))), z = k * q.r + (q.z || 0); if (z > best) { best = z; nx = dx; ny = dy; nz = k; lb = q.l || 0; hit = true; } } }
    if (!hit) return 0;
    let l = (-nx * .42 - ny * .72 + nz * .32) * .5 + .5 + lb - (1 - nz) * (o.ao === undefined ? .2 : o.ao); l += (h2(x >> 1, y >> 1, seed + 5) - .5) * noise + (h2(x, y, seed + 9) - .5) * noise * .6 + (bay(x, y) - .5) * .16 - (y / h) * (o.fade === undefined ? .16 : o.fade);
    return 1 + clamp(Math.floor(l * pal.length), 0, pal.length - 1);
  }).tint(pal);
}
const LEAF = ['#12352c', '#1b4e35', '#2a6d3c', '#458c43', '#6fb04c', '#a5d062'].map(hex);
const PINE = ['#0f2c2c', '#164038', '#205643', '#2f704c', '#4b8c58'].map(hex);
function crown(w, h, n, seed, pal = LEAF) { const r = rng(seed), l = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .8, rr = lerp(.13, .22, r()) * Math.min(w, h) * 1.15; l.push({ x: w / 2 + Math.cos(a) * d * (w / 2 - rr * .6), y: h / 2 + Math.sin(a) * d * (h / 2 - rr * .6), r: rr, z: r() * 9, l: (r() - .4) * .16 }); } l.push({ x: w / 2, y: h / 2, r: Math.min(w, h) * .38, z: -4 }); return blobs(w, h, l, pal, seed); }
function pine(w, h, seed) { const r = rng(seed); return paint(mk(w, h), (x, y) => { const cx = w / 2, tier = 7, k = (y % tier) / tier, base = (y / h) * (w / 2 - 1), half = base * (.55 + .5 * k) + (h2(x, y, seed) - .5) * 1.6 + .6, dx = x + .5 - cx; if (y > h - 4) return Math.abs(dx) < 1.6 ? hex('#4a3226') : null; if (Math.abs(dx) > half) return null; let l = .62 - dx / (w * .8) - k * .42 + (h2(x, y, seed + 3) - .5) * .35; return PINE[clamp(Math.floor(l * 5), 0, 4)]; }); }
function trunk(g, x, y0, y1, w0, w1, lean = 0) { for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0), w = lerp(w0, w1, t * t), cx = x + lean * (1 - t); for (let i = 0; i < w; i++) { const u = i / w, n = h2(Math.floor(cx - w / 2 + i), y >> 1, 4); g.fillStyle = u < .22 ? '#8a6146' : u < .6 ? (n > .72 ? '#53372a' : '#6b4836') : (n > .7 ? '#2f1f20' : '#46302a'); g.fillRect(Math.round(cx - w / 2 + i), y, 1, 1); } } }

/* ---------- sky + Blue Ridge backdrop ---------- */
const BANDS = 26, HAZE = 5;
function Backdrop(o) {
  const q = rng(o.seed || 7), H = o.hor, dither = (v, x, y, top) => 1 + clamp(Math.floor(v) + (v - Math.floor(v) > bay(x, y) ? 1 : 0), 0, top);
  this.o = o;
  this.sky = indexed(VW, H, (x, y) => dither(Math.pow(y / (H - 1), 1.12) * (BANDS - 1), x, y, BANDS - 1));
  /* each ridge is a loop: its last third fades into its own start, so it can scroll for ever */
  this.rl = o.ridges.map(r => {
    const W = r.loop, prof = new Float32Array(W);
    for (let x = 0; x < W; x++) { const v = lerp(fbm((x + r.seed * 100) * r.f, r.seed, 5), fbm((x - W + r.seed * 100) * r.f, r.seed, 5), ss(W * .7, W, x)); prof[x] = r.amp * (1 - v) * 1.35; if (r.trees) prof[x] -= (h2(Math.floor(x / 3), 0, r.seed) * .7 + .3) * r.trees * (1 - Math.abs((x % 3) - 1) * .5); }
    return { ...r, cv: indexed(W, r.h || 80, (x, y) => { const d = y - prof[x] - 4; return d < 0 ? 0 : d < 1.1 && !r.trees ? HAZE + 2 : dither(clamp(d / 38, 0, 1) * HAZE, x, y, HAZE); }) };
  });
  this.stars = Array.from({ length: 95 }, () => ({ x: q() * VW, y: q() * q() * H * .95, b: q(), p: q() * TAU, big: q() > .93 }));
  this.clouds = o.clouds.map((c, i) => { const r = rng(40 + i * 7), l = [], k = Math.round(c.w / 9); for (let n = 0; n < k; n++) { const u = (n + .5) / k, e = Math.sin(u * Math.PI); l.push({ x: c.w * (.08 + .84 * u), y: c.h * (.78 - .32 * e * r()), r: c.h * (.16 + .3 * e * (.6 + .4 * r())), z: r() * 4 }); } return { ...c, cv: blobs(c.w, c.h, l, Array(6).fill([255, 255, 255]), 40 + i * 7, { edge: .1, noise: .06, flat: c.h * .84, fade: .3, ao: .06 }) }; });
}
Backdrop.prototype.repaint = function (p) {
  const n = this.rl.length; this.sky.tint(Array.from({ length: BANDS }, (_, i) => ramp(p.sky, i / (BANDS - 1))));
  this.rl.forEach((r, i) => { const top = ramp(p.ridge, i / (n - 1)), bot = mix(top, p.haze, r.haze === undefined ? .5 : r.haze); r.cv.tint([...Array.from({ length: HAZE + 1 }, (_, k) => mix(top, bot, k / HAZE)), mix(top, p.sun, .2)]); });
  for (const c of this.clouds) c.cv.tint([p.cl[2], mix(p.cl[2], p.cl[1], .55), p.cl[1], mix(p.cl[1], p.cl[0], .6), p.cl[0], p.cl[0]]);
};
Backdrop.prototype.draw = function (cam, t, p) {
  const o = this.o; put(this.sky, 0, 0);
  if (p.star > .02) for (const s of this.stars) { const a = p.star * (.35 + .65 * s.b) * (.7 + .3 * Math.sin(t * (1 + s.b * 2) + s.p)); G.globalAlpha = clamp(a, 0, 1); const X = mod(s.x - cam.x * .02, VW); R(X, s.y, 1, 1, '#eaf0ff'); if (s.big) { G.globalAlpha = clamp(a * .4, 0, 1); R(X - 1, s.y, 3, 1, '#bcd0ff'); R(X, s.y - 1, 1, 3, '#bcd0ff'); } } G.globalAlpha = 1;
  const sx = view.x + view.w * o.sun - cam.x * .03, sy = lerp(26, o.hor - 6, ss(0, .62, p.t)) + (p.t > .6 ? (p.t - .6) * 160 : 0);
  if (p.t < .72) { G.globalCompositeOperation = 'lighter'; halo(G, '#ffcf80', sx, sy, 74, .34); halo(G, '#fff0c0', sx, sy, 24, .4); G.globalCompositeOperation = 'source-over'; R(sx - 7, sy - 4, 14, 8, css(p.sun)); R(sx - 4, sy - 7, 8, 14, css(p.sun)); R(sx - 6, sy - 6, 12, 12, css(p.sun)); }
  const mk1 = ss(.6, .98, p.t); if (mk1 > 0) { const mx = view.x + view.w * o.moon - cam.x * .03, my = lerp(o.hor * .8, 24, mk1); G.globalCompositeOperation = 'lighter'; halo(G, '#8fb0ff', mx, my, 60, .38 * mk1); G.globalCompositeOperation = 'source-over'; put(MOON, mx - 9, my - 9); }
  for (const c of this.clouds) put(c.cv, mod(c.x + t * c.v - cam.x * c.p + c.w, VW + c.w * 1.4) - c.w * 1.2, c.y - cam.y * c.p);
  for (const r of this.rl) { for (let X = -mod(cam.wx * r.par + cam.x * r.par, r.loop); X < VW; X += r.loop) put(r.cv, X, r.y - cam.y * r.par); }
};
const MOON = paint(mk(18, 18), (x, y) => { const dx = x - 8.5, dy = y - 8.5, d = dx * dx + dy * dy; if (d > 70) return null; const cr = [[-3, -2, 2.4], [2, 3, 2], [3, -3, 1.4], [-2, 4, 1.3]].some(q => (dx - q[0]) ** 2 + (dy - q[1]) ** 2 < q[2] * q[2]); const l = 1 - (dx + dy + 9) / 34 - (cr ? .16 : 0); return mix(hex('#8d9cc4'), hex('#fbf7e6'), clamp(Math.floor(l * 5) / 4, 0, 1)); });

/* the CV trail post: a wooden arrow board on a post, standing beside the trail (the CV stop) */
function trailSign() {
  const c = mk(30, 48), g = c.g;
  /* post */
  box(g, 12, 15, 6, 32, '#24142e'); box(g, 13, 15, 4, 31, '#8a5f42'); box(g, 13, 15, 1, 31, '#c08a58'); box(g, 16, 15, 1, 31, '#4a2f24');
  /* arrow board pointing down the trail, CV on it */
  const b = maskArt(30, 18, (x, y) => { if (y < 1 || y > 16 || x < 2) return false; if (x <= 20) return true; const t = (x - 20) / 9; return t <= 1 && Math.abs(y - 8.5) <= 7 * (1 - t); }, { hi: '#e8c187', body: '#b98552', lo: '#7a4f30', line: '#24142e' });
  g.drawImage(b, 0, 0);
  g.drawImage(text('CV', '#fff4d8', { out: '#4a2f24' }), 5, 4);
  for (let i = 0; i < 4; i++) { box(g, 19 + i, 5 + i, 1, 1, '#4a2f24'); box(g, 19 + i, 12 - i, 1, 1, '#4a2f24'); }
  return c;
}
/* ---------- desks: static art + live screens ----------
   The trail bench carries the same things as the desk view close up: manila folder with its papers, CRT, mug
   and lamp in the back row; octocat, keyboard and open notebook in front; the physics desk's framed diploma
   behind the folder, the software desk's duck on the CRT. The pieces are the desk view's own art, shrunk. */
function smallDesk(kind) {
  const c = mk(64, 48), g = c.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col), phys = kind === 'physics';
  const W = phys
    ? { top: '#e8b47a', lip: '#b9814a', dk: '#6b4326', apron: '#8a5630', apHi: '#b9814a', apDk: '#5e3a21', leg: '#7a4c2a', legHi: '#a0693c', legDk: '#3a2114', crt: ['#f6f0dc', '#d9d1ba', '#a69c84', '#6e6654', '#2a2418'], mug: ['#f08a72', '#d8584a', '#a83e3a', '#5e2320'], kbd: ['#f7f1de', '#d1c9b2', '#8f8672'], acc: '#d8584a', nb: ['#2f7f86', '#5fb3b6'] }
    : { top: '#cdd7ee', lip: '#8f9bb8', dk: '#333b52', apron: '#5a647f', apHi: '#8f9bb8', apDk: '#333b52', leg: '#4a536b', legHi: '#7c88a3', legDk: '#1c2238', crt: ['#4e5882', '#363e63', '#232a48', '#161b33', '#0a0d1c'], mug: ['#7fb4f0', '#3f7fd0', '#2a5ea8', '#173060'], kbd: ['#39446e', '#232a4a', '#12162c'], acc: '#33d29a', nb: ['#5a4ab8', '#8a7ce0'] };
  /* desk: top, front lip, apron and two legs (no drawers, as in the desk view) */
  L(0, 26, 60, 2, W.top); L(0, 28, 60, 2, W.lip); L(0, 30, 60, 1, W.dk);
  L(0, 31, 60, 8, W.apron); L(0, 31, 60, 1, W.apHi); L(0, 38, 60, 1, W.apDk); L(19, 32, 1, 6, W.apDk); L(40, 32, 1, 6, W.apDk);
  for (const x of [2, 52]) { L(x, 39, 6, 9, W.leg); L(x, 39, 2, 9, W.legHi); L(x + 4, 39, 2, 9, W.legDk); L(x, 47, 6, 1, W.legDk); }
  g.imageSmoothingEnabled = false;
  const put2 = (cv, x, y, w, h) => g.drawImage(cv, x, y, w, h);
  /* back row: diploma (physics) behind the folder, folder, CRT, mug, lamp */
  if (phys) put2(offScholar(), 1, 7, 12, 14);
  L(2, 17, 9, 4, '#f4efe0'); L(2, 17, 9, 1, '#fffdf4'); L(3, 18, 5, 1, '#c9cede'); L(1, 19, 5, 2, '#f8d995');
  L(0, 21, 13, 4, '#e6b460'); L(0, 21, 13, 1, '#f8d995'); L(0, 25, 13, 1, '#b6813e');
  L(4, 22, 7, 3, '#fbf6e6'); L(4, 22, 7, 1, '#ffffff'); L(4, 24, 7, 1, '#cfc7ae');
  L(15, 4, 21, 19, '#24142e'); L(16, 5, 19, 16, W.crt[1]); L(16, 5, 19, 1, W.crt[0]); L(16, 5, 1, 16, W.crt[0]); L(33, 6, 2, 14, W.crt[2]);
  L(17, 6, 18, 15, W.crt[4]); L(18, 7, 16, 13, '#06222c');
  L(30, 20, 2, 1, '#6cf08c'); L(26, 20, 1, 1, W.crt[2]); L(23, 21, 5, 2, W.crt[2]); L(21, 23, 9, 3, W.crt[3]); L(21, 23, 9, 1, W.crt[2]);
  if (!phys) { /* the duck on the CRT, software desk only */
    for (const [x, y, w, h, col] of [[23, 0, 3, 2, '#ffe066'], [27, 1, 1, 1, '#f08a2a'], [24, 1, 1, 1, '#2a1a10'], [21, 2, 6, 2, '#ffd54a'], [20, 3, 2, 1, '#ffd54a'], [22, 4, 5, 1, '#d9a52e']]) L(x, y, w, h, col);
  }
  /* mug */
  L(43, 19, 6, 6, W.mug[1]); L(43, 19, 6, 1, W.mug[0]); L(43, 19, 1, 6, W.mug[0]); L(47, 20, 2, 5, W.mug[2]); L(44, 25, 4, 1, W.mug[3]);
  L(49, 20, 1, 1, W.mug[2]); L(50, 21, 1, 3, W.mug[2]); L(49, 24, 1, 1, W.mug[2]);
  /* lamp: lilac shade, arm, pole, base */
  for (let y = 4; y <= 9; y++) { const h = Math.min(4, 1 + (y - 4) * .8); L(Math.round(54 - h), y, Math.round(h * 2) + 1, 1, y < 7 ? '#a8a3c9' : '#3d3758'); L(Math.round(54 - h), y, 1, 1, '#c9c5e2'); }
  L(52, 10, 5, 1, '#ffe9a8'); L(57, 11, 2, 1, '#6e6990'); L(58, 12, 1, 12, '#6e6990'); L(58, 12, 1, 1, '#a8a3c9');
  L(51, 24, 9, 2, '#3d3758'); L(51, 24, 9, 1, '#8a86a8'); L(51, 25, 9, 1, '#241f38');
  /* front row: keyboard, open notebook, octocat */
  L(13, 27, 15, 4, W.kbd[1]); L(13, 27, 15, 1, W.kbd[0]); L(13, 30, 15, 1, W.kbd[2]);
  for (let i = 0; i < 4; i++) L(15 + i * 3, 28, 2, 1, W.kbd[0]);
  L(25, 28, 2, 2, W.acc);
  put2(offNotebook(W.nb[0], W.nb[1]), 28, 24, 14, 7);
  put2(offOctoSmall(), 1, 19, 10, 12);
  return c;
}
function chair(c1, c2, c3) { const c = mk(18, 24), g = c.g; box(g, 3, 0, 12, 11, c3); box(g, 4, 0, 10, 10, c1); box(g, 4, 0, 10, 1, c2); box(g, 6, 3, 6, 1, c3); box(g, 6, 6, 6, 1, c3); box(g, 1, 12, 16, 3, c1); box(g, 1, 12, 16, 1, c2); box(g, 1, 15, 16, 1, c3); box(g, 8, 16, 2, 5, '#6a7088'); box(g, 3, 21, 12, 1, '#4a5068'); box(g, 2, 22, 2, 2, '#23263a'); box(g, 14, 22, 2, 2, '#23263a'); box(g, 8, 22, 2, 2, '#23263a'); return c; }
let DESKART;
function deskArt() {
  if (!DESKART) DESKART = { physics: smallDesk('physics'), software: smallDesk('software'), chP: chair('#7a4a3a', '#a86a50', '#3a2024'), chS: chair('#3f4a78', '#6878b0', '#1e2340') };
  return DESKART;
}

const CARD = ['#5b9bf0', '#b98cf5', '#f7bd3a', '#33d29a'];
function screenPhysics(x, y, t) {
  /* 16 x 13, top-left at (x, y): the grain packing, a slow wave crossing it */
  R(x, y, 16, 13, '#06222c');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    const dx = 1.2 + c * 2.5 + (r & 1) * 1.1 + h2(c, r, 3) * .5, dy = 1.4 + r * 3 + h2(c, r, 4) * .4;
    const u = Math.sin(t * 5.2 - dx * .62) * Math.exp(-dx * .09), s = h2(c, r, 5) > .5 ? 1.9 : 1.6;
    const X = clamp(dx + u * 1.6, .5, 16 - s - .5);
    R(x + X, y + dy, s, s, u > .45 ? '#eafff4' : u > .05 ? '#7df5c4' : u > -.4 ? '#2fb89c' : '#1c7f86');
  }
  G.globalAlpha = .12; R(x + 1, y + 1, 5, 1, '#fff'); G.globalAlpha = 1;
}
function screenSoftware(x, y, t) {
  /* 16 x 13: the lun board, a card sliding to the next column, the typed line underneath */
  const CC = ['#5b9bf0', '#f7bd3a', '#b98cf5', '#33d29a'];
  R(x, y, 16, 13, '#0b0f20'); R(x, y, 16, 2, '#1a2140'); R(x, y, 1, 2, '#8a6cf7');
  for (let k = 0; k < 4; k++) {
    const cx = x + 1 + k * 3.75;
    R(cx, y + 2.5, 3.3, 7.5, '#121834'); R(cx, y + 2.5, 3.3, .8, CC[k]);
    for (let i = 0; i < 2; i++) if (!(k === 2 && i === 0) && !(k === 0 && i === 1)) R(cx + .4, y + 4.2 + i * 2.4, 2.5, 1.4, '#39467e');
  }
  const cyc = t / 4.4, f = cyc - Math.floor(cyc), mv = ss(.5, .78, f);
  R(x + 1 + 2 * 3.75 + .4 + mv * 3.75, y + 4.2 - Math.sin(mv * Math.PI) * 1.4, 2.5, 1.4, mv > .45 ? CC[3] : CC[2]);
  const typed = Math.floor(clamp(f / .45, 0, 1) * 5);
  for (let i = 0; i < typed; i++) R(x + 1 + i * 2.6, y + 11, 1.6, 1.2, '#8be28b');
  if (mod(t, .9) < .55) R(x + 1 + typed * 2.6, y + 11, 1.6, 1.2, '#c9ffd0');
}
/* x = left edge, y = floor line. returns nothing; lights are listed by the scene */
function desk(kind, x, y, t) {
  const A = deskArt(), Y = y - 48; put(A[kind], x, Y);
  if (kind === 'physics') screenPhysics(x + 18, Y + 7, t); else screenSoftware(x + 18, Y + 7, t);
  /* a little steam off the mug */
  for (let i = 0; i < 2; i++) { const u = mod(t * .45 + i * .5, 1); G.globalAlpha = .4 * (1 - u); R(x + 45 + i, Y + 18 - u * 5, 1, 1, '#fff6e0'); } G.globalAlpha = 1;
  put(kind === 'physics' ? A.chP : A.chS, x + (kind === 'physics' ? 11 : 12), y - 23);
}
const deskLights = (kind, x, y, k = 1) => kind === 'physics' ? [{ x: x + 19, y: y - 36, r: 46, c: '#5fe8c0', i: .85 * k }, { x: x + 19, y: y - 36, r: 18, c: '#c8ffe8', i: .8 * k }] : [{ x: x + 20, y: y - 34, r: 46, c: '#7f9cff', i: .85 * k }, { x: x + 46, y: y - 36, r: 26, c: '#b9a0ff', i: .7 * k }, { x: x + 20, y: y - 34, r: 18, c: '#dfe6ff', i: .7 * k }];

/* ---------- small shared props ---------- */
function signBoard(s, a = '#b98552', b = '#7a4f30') { const w = textW(s) + 8, c = mk(w, 13), g = c.g; box(g, 0, 1, w, 11, '#24142e'); box(g, 1, 2, w - 2, 9, a); box(g, 1, 2, w - 2, 1, '#e0b47c'); box(g, 1, 10, w - 2, 1, b); g.drawImage(text(s, '#fff4d8', { out: '#5a3724' }), 3, 2); return c; }
function shadow(cx, cy, rx, ry, a = .28, c = '#0a1c2c') { G.globalAlpha = a; for (let y = -ry; y < ry; y += 1) { const w = rx * Math.sqrt(1 - (y + .5) * (y + .5) / (ry * ry)); if (w > 0) R(cx - w, cy + y, w * 2, 1, c); } G.globalAlpha = 1; }
function tufts(g, x0, x1, y, seed, cols) { for (let x = x0; x < x1; x += 2) { const h = 2 + h2(x, 1, seed) * 5; for (let k = 0; k < h; k++) box(g, Math.round(x + (h2(x, 2, seed) - .5) * k * .8), y - k, 1, 1, cols[Math.min(cols.length - 1, Math.floor(k / h * cols.length))]); } }

/* pulsing corners around the stop a visitor points at */
function brackets(h, t) { const q = 1.2 + Math.sin(t * 6) * 1.2, x0 = h.x - q, y0 = h.y - q, x1 = h.x + h.w + q, y1 = h.y + h.h + q; for (const [c, o] of [['#1a1238', 1], ['#fff4b0', 0]]) for (const [X, Y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { R(Math.min(X, X + sx * 9) + o, Math.min(Y, Y + sy * 2) + o, 9, 2, c); R(Math.min(X, X + sx * 2) + o, Math.min(Y, Y + sy * 9) + o, 2, 9, c); } }
