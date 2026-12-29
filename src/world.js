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

/* ---------- desks: static art + live screens ---------- */
function deskPhysics() {
  const c = mk(64, 48), g = c.g;
  box(g, 0, 26, 60, 2, '#e0ad74'); box(g, 0, 28, 60, 2, '#a8713f'); box(g, 0, 30, 60, 1, '#5a3724');
  box(g, 2, 31, 3, 17, '#8a5a38'); box(g, 4, 31, 1, 17, '#5a3724'); box(g, 42, 31, 16, 14, '#9c6a40'); box(g, 42, 31, 16, 1, '#c08a58'); box(g, 42, 38, 16, 1, '#5a3724'); box(g, 49, 34, 3, 1, '#f0d49a'); box(g, 49, 41, 3, 1, '#f0d49a'); box(g, 57, 31, 1, 17, '#5a3724'); box(g, 42, 45, 2, 3, '#5a3724');
  /* chunky CRT */
  box(g, 6, 2, 27, 21, '#24142e'); box(g, 7, 3, 25, 19, '#d9d1ba'); box(g, 7, 3, 25, 1, '#f4eeda'); box(g, 30, 4, 2, 18, '#a69c84'); box(g, 7, 20, 25, 2, '#a69c84'); box(g, 9, 5, 20, 14, '#3a3a44'); box(g, 27, 20, 2, 1, '#6cf08c'); box(g, 13, 23, 13, 3, '#8d846e'); box(g, 11, 25, 17, 1, '#c9c0a8');
  /* paper stack */
  for (let i = 0; i < 5; i++) { box(g, 38 + (i & 1), 21 + i, 11, 1, i & 1 ? '#cdd3dc' : '#f7f8fa'); } box(g, 37, 26, 14, 1, '#8a5a38');
  /* mug */
  box(g, 53, 21, 4, 5, '#d8584a'); box(g, 53, 21, 1, 5, '#f08a72'); box(g, 57, 22, 1, 2, '#a83e3a');
  return c;
}
function deskSoftware() {
  const c = mk(64, 48), g = c.g;
  box(g, 0, 26, 60, 2, '#8d96b4'); box(g, 0, 28, 60, 2, '#525a78'); box(g, 0, 30, 60, 1, '#262a40');
  box(g, 2, 31, 2, 17, '#525a78'); box(g, 56, 31, 2, 17, '#525a78'); box(g, 1, 46, 6, 2, '#3a4058'); box(g, 53, 46, 6, 2, '#3a4058');
  box(g, 3, 4, 34, 19, '#10121c'); box(g, 4, 5, 32, 17, '#0b1020'); box(g, 17, 23, 6, 2, '#30364c'); box(g, 13, 25, 14, 1, '#464e6a');
  box(g, 40, 0, 13, 23, '#10121c'); box(g, 41, 1, 11, 21, '#0b1020'); box(g, 45, 23, 3, 2, '#30364c'); box(g, 42, 25, 9, 1, '#464e6a');
  box(g, 41, 33, 12, 15, '#1c2030'); box(g, 41, 33, 12, 1, '#3c4460'); box(g, 43, 36, 8, 1, '#0c0e18'); box(g, 43, 38, 8, 1, '#0c0e18');
  /* plant */
  box(g, 55, 22, 4, 4, '#e8a060'); box(g, 54, 17, 2, 4, '#4f9648'); box(g, 57, 16, 2, 5, '#6fb04c'); box(g, 56, 18, 1, 4, '#30763e'); box(g, 59, 19, 1, 2, '#4f9648');
  return c;
}
function chair(c1, c2, c3) { const c = mk(18, 24), g = c.g; box(g, 3, 0, 12, 11, c3); box(g, 4, 0, 10, 10, c1); box(g, 4, 0, 10, 1, c2); box(g, 6, 3, 6, 1, c3); box(g, 6, 6, 6, 1, c3); box(g, 1, 12, 16, 3, c1); box(g, 1, 12, 16, 1, c2); box(g, 1, 15, 16, 1, c3); box(g, 8, 16, 2, 5, '#6a7088'); box(g, 3, 21, 12, 1, '#4a5068'); box(g, 2, 22, 2, 2, '#23263a'); box(g, 14, 22, 2, 2, '#23263a'); box(g, 8, 22, 2, 2, '#23263a'); return c; }
const DESK = { physics: deskPhysics(), software: deskSoftware(), chP: chair('#7a4a3a', '#a86a50', '#3a2024'), chS: chair('#3f4a78', '#6878b0', '#1e2340') };
const CARD = ['#5b9bf0', '#b98cf5', '#f7bd3a', '#33d29a'];
const PHYDOT = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) PHYDOT.push({ x: 9.6 + c * 2.95 + (r & 1) * 1.4 + h2(c, r, 3) * .7, y: 5.4 + r * 2.7 + h2(c, r, 4) * .5, s: h2(c, r, 5) > .5 ? 2.4 : 2 });
function screenPhysics(x, y, t) {
  R(x + 9, y + 5, 20, 14, '#06222c');
  for (const d of PHYDOT) { const ph = t * 5.2 - (d.x - 9) * .52, a = Math.exp(-(d.x - 9) * .055), u = Math.sin(ph) * a; const X = clamp(d.x + u * .8, 9, 29 - d.s); if (d.y + d.s > 19) continue; const cc = u > .45 ? '#eafff4' : u > .05 ? '#7df5c4' : u > -.4 ? '#2fb89c' : '#1c7f86', q = d.s * .24; R(x + X + q, y + d.y, d.s - q * 2, d.s, cc); R(x + X, y + d.y + q, d.s, d.s - q * 2, cc); }
  G.globalAlpha = .1; for (let i = 0; i < 7; i++) R(x + 9, y + 5 + i * 2, 20, 1, '#000'); G.globalAlpha = .22; R(x + 10, y + 6, 6, 1, '#fff'); R(x + 10, y + 7, 2, 2, '#fff'); G.globalAlpha = 1;
}
const CODE = Array.from({ length: 40 }, (_, i) => ({ a: Math.floor(h2(i, 1, 8) * 4), b: 2 + Math.floor(h2(i, 2, 8) * 5), c: ['#7fd1ff', '#b98cf5', '#f7bd3a', '#8be28b', '#c9d4ee'][Math.floor(h2(i, 3, 8) * 5)], gap: h2(i, 4, 8) > .8 }));
function screenSoftware(x, y, t) {
  R(x + 4, y + 5, 32, 17, '#0d1122'); R(x + 4, y + 5, 32, 2, '#1a2140'); R(x + 5, y + 5.5, 2, 1, '#8a6cf7');
  for (let c = 0; c < 4; c++) { R(x + 5 + c * 7.75, y + 8, 6.9, 13, '#161c34'); R(x + 5 + c * 7.75, y + 8, 6.9, 1, CARD[c]); }
  const cyc = t * .42, k = Math.floor(cyc), f = ss(.35, .75, cyc - k), n = [3, 2, 2, 1];
  for (let c = 0; c < 4; c++) for (let i = 0; i < n[c]; i++) R(x + 5.6 + c * 7.75, y + 10 + i * 3.2, 5.6, 2.2, i === 0 && c === (k % 3) ? '#26305a' : '#33406e');
  const from = k % 3; R(x + 5.6 + (from + f) * 7.75, y + 10 - Math.sin(f * Math.PI) * 1.6, 5.6, 2.2, CARD[from]);
  R(x + 41, y + 1, 11, 21, '#0d1122'); const sc = t * 3.2; G.save(); G.beginPath(); G.rect(dp(x + 41), dp(y + 1), 11 * S, 21 * S); G.clip();
  for (let i = 0; i < 12; i++) { const j = Math.floor(sc / 2) + i, l = CODE[mod(j, 40)], Y = y + 1 + i * 2 - mod(sc, 2); if (!l.gap) R(x + 42 + l.a, Y, Math.min(l.b, 9 - l.a), 1, l.c); } G.restore();
  if (mod(t, 1.1) < .55) R(x + 50, y + 41, 1, 1, '#4cf09a'); R(x + 48, y + 41, 1, 1, '#5b9bf0');
}
/* x = left edge, y = floor line. returns nothing; lights are listed by the scene */
function desk(kind, x, y, t) {
  const Y = y - 48; put(DESK[kind], x, Y);
  if (kind === 'physics') { screenPhysics(x, Y, t); const T = .62, u = mod(t, T) / T, h = 4 * 11 * u * (1 - u); R(x + 43, Y + 18.4 - h, 2.6, 2.6, '#9fb0c4'); R(x + 43, Y + 18.4 - h, 1.2, 1.2, '#ffffff'); }
  else screenSoftware(x, Y, t);
  put(kind === 'physics' ? DESK.chP : DESK.chS, x + (kind === 'physics' ? 11 : 12), y - 23);
}
const deskLights = (kind, x, y, k = 1) => kind === 'physics' ? [{ x: x + 19, y: y - 36, r: 46, c: '#5fe8c0', i: .85 * k }, { x: x + 19, y: y - 36, r: 18, c: '#c8ffe8', i: .8 * k }] : [{ x: x + 20, y: y - 34, r: 46, c: '#7f9cff', i: .85 * k }, { x: x + 46, y: y - 36, r: 26, c: '#b9a0ff', i: .7 * k }, { x: x + 20, y: y - 34, r: 18, c: '#dfe6ff', i: .7 * k }];

/* ---------- small shared props ---------- */
function signBoard(s, a = '#b98552', b = '#7a4f30') { const w = textW(s) + 8, c = mk(w, 13), g = c.g; box(g, 0, 1, w, 11, '#24142e'); box(g, 1, 2, w - 2, 9, a); box(g, 1, 2, w - 2, 1, '#e0b47c'); box(g, 1, 10, w - 2, 1, b); g.drawImage(text(s, '#fff4d8', { out: '#5a3724' }), 3, 2); return c; }
function shadow(cx, cy, rx, ry, a = .28, c = '#0a1c2c') { G.globalAlpha = a; for (let y = -ry; y < ry; y += 1) { const w = rx * Math.sqrt(1 - (y + .5) * (y + .5) / (ry * ry)); if (w > 0) R(cx - w, cy + y, w * 2, 1, c); } G.globalAlpha = 1; }
function tufts(g, x0, x1, y, seed, cols) { for (let x = x0; x < x1; x += 2) { const h = 2 + h2(x, 1, seed) * 5; for (let k = 0; k < h; k++) box(g, Math.round(x + (h2(x, 2, seed) - .5) * k * .8), y - k, 1, 1, cols[Math.min(cols.length - 1, Math.floor(k / h * cols.length))]); } }

/* pulsing corners around the stop a visitor points at */
function brackets(h, t) { const q = 1.2 + Math.sin(t * 6) * 1.2, x0 = h.x - q, y0 = h.y - q, x1 = h.x + h.w + q, y1 = h.y + h.h + q; for (const [c, o] of [['#1a1238', 1], ['#fff4b0', 0]]) for (const [X, Y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { R(Math.min(X, X + sx * 9) + o, Math.min(Y, Y + sy * 2) + o, 9, 2, c); R(Math.min(X, X + sx * 2) + o, Math.min(Y, Y + sy * 9) + o, 2, 9, c); } }
