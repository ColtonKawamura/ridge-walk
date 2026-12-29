/* ---------- maths, colour, canvas helpers ---------- */
const VW = 384, VH = 216, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const mod = (a, n) => ((a % n) + n) % n;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 974634777); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
function vn(x, s) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h2(i, 0, s), h2(i + 1, 0, s), u); }
function vn2(x, y, s) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j, s), h2(i + 1, j, s), u), lerp(h2(i, j + 1, s), h2(i + 1, j + 1, s), u), v); }
function fbm(x, s, o) { let a = .5, v = 0, n = 0; for (let i = 0; i < o; i++) { v += a * vn(x, s + i * 17); n += a; a *= .5; x *= 2.03; } return v / n; }
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c, a = 1) => a === 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
function mk(w, h, opt) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.g = c.getContext('2d', opt); c.g.imageSmoothingEnabled = false; return c; }
/* paint a canvas pixel by pixel: fn(x,y) -> [r,g,b] | [r,g,b,a] | null */
function paint(cv, fn) {
  const w = cv.width, h = cv.height, im = cv.g.createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = fn(x, y); if (c) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c.length > 3 ? c[3] : 255; } }
  cv.g.putImageData(im, 0, 0); return cv;
}
/* like the old consoles: keep a palette number per pixel, recolour by swapping the palette. fn(x,y) -> 0 clear, k = colour k-1 */
function indexed(w, h, fn) {
  const c = mk(w, h), n = new Uint8Array(w * h), im = c.g.createImageData(w, h), d = new Uint32Array(im.data.buffer);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) n[i] = fn(x, y);
  c.tint = pal => { const lut = new Uint32Array(pal.length + 1); pal.forEach((p, i) => { lut[i + 1] = ((255 << 24) | (Math.round(p[2]) << 16) | (Math.round(p[1]) << 8) | Math.round(p[0])) >>> 0; }); for (let i = 0; i < d.length; i++) d[i] = lut[n[i]]; c.g.putImageData(im, 0, 0); return c; };
  return c;
}
/* hard-edged shapes on a static art canvas */
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function line(g, x0, y0, x1, y1, c, t = 1) { g.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) g.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), t, t); }

/* ---------- time of day: 0 afternoon, .35 golden, .55 sunset, .78 blue hour, 1 night ---------- */
const TOD = [
  { t: 0, sky: ['#2467cf', '#3f86e2', '#6fb0f0', '#a9d6f6', '#dff2fa'], haze: '#cfe6f5', ridge: ['#a9cbe8', '#86b1d9', '#6396c6', '#477cab', '#3a6b86'], amb: '#ffffff', cl: ['#ffffff', '#e3eefb', '#b9d0ea'], sun: '#fff6d0', star: 0, art: 0 },
  { t: .35, sky: ['#3a62b8', '#7f8bcb', '#dfa9a5', '#ffc887', '#ffe9b0'], haze: '#ffd9a4', ridge: ['#e9bda4', '#cf9aa4', '#a67aa0', '#78608f', '#544b72'], amb: '#ffe4c0', cl: ['#fff1d2', '#ffc9a0', '#d48fa0'], sun: '#fff0b0', star: 0, art: .25 },
  { t: .55, sky: ['#2a2a70', '#5c4298', '#b45594', '#f27d70', '#ffbd74'], haze: '#ff9f7c', ridge: ['#d0738f', '#9f5892', '#704688', '#4b3570', '#332a56'], amb: '#e6b0bc', cl: ['#ffb08a', '#d9698f', '#7d4590'], sun: '#ffe0a0', star: .25, art: .65 },
  { t: .78, sky: ['#10143c', '#1d2865', '#39458e', '#6a62a2', '#b07f9f'], haze: '#8f78a6', ridge: ['#6565a0', '#4c528f', '#37407a', '#262f60', '#1b2349'], amb: '#8088c6', cl: ['#8f83b8', '#5c5b98', '#3a3f78'], sun: '#ffb090', star: .7, art: .95 },
  { t: 1, sky: ['#060919', '#0a1030', '#121d4b', '#1c2f66', '#2c4c80'], haze: '#2f4d82', ridge: ['#28427a', '#203566', '#192a54', '#121f42', '#0d1732'], amb: '#4c5ba4', cl: ['#3d5590', '#2a3d72', '#1c2b58'], sun: '#f4f0d8', star: 1, art: 1 }
].map(k => ({ ...k, sky: k.sky.map(hex), ridge: k.ridge.map(hex), cl: k.cl.map(hex), haze: hex(k.haze), amb: hex(k.amb), sun: hex(k.sun) }));
function tod(t) {
  let i = 0; while (i < TOD.length - 2 && t > TOD[i + 1].t) i++;
  const a = TOD[i], b = TOD[i + 1], u = clamp((t - a.t) / (b.t - a.t), 0, 1), m = (p, q) => mix(p, q, u);
  return { t, sky: a.sky.map((c, k) => m(c, b.sky[k])), ridge: a.ridge.map((c, k) => m(c, b.ridge[k])), cl: a.cl.map((c, k) => m(c, b.cl[k])), haze: m(a.haze, b.haze), amb: m(a.amb, b.amb), sun: m(a.sun, b.sun), star: lerp(a.star, b.star, u), art: lerp(a.art, b.art, u) };
}
const ramp = (stops, p) => { const n = stops.length - 1, q = clamp(p, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)); return mix(stops[i], stops[i + 1], q - i); };

/* ---------- draw target: S canvas pixels per art pixel ---------- */
let G = null, S = 1;
const dp = v => Math.round(v * S);
/* the slice of the 384-wide frame that fits the screen: all of it on a desktop, the middle on a phone */
const view = { x: 0, w: VW };
const base = (tx = 0, ty = 0) => G.setTransform(1, 0, 0, 1, dp(tx) - dp(view.x), dp(ty));
function put(img, x, y, w = img.width, h = img.height) { G.drawImage(img, dp(x), dp(y), Math.round(w * S), Math.round(h * S)); }
function R(x, y, w, h, c) { G.fillStyle = c; const X = dp(x), Y = dp(y); G.fillRect(X, Y, Math.max(1, dp(x + w) - X), Math.max(1, dp(y + h) - Y)); }
/* straight line made of art-pixel dots, placed at sub-pixel precision */
function L(x0, y0, x1, y1, c, t = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) R(lerp(x0, x1, i / n) - t / 2, lerp(y0, y1, i / n) - t / 2, t, t, c); }

/* ---------- 5x7 pixel font ---------- */
const FONT = (() => {
  const d = "A14,17,17,31,17,17,17|B30,17,17,30,17,17,30|C14,17,16,16,16,17,14|D30,17,17,17,17,17,30|E31,16,16,30,16,16,31|F31,16,16,30,16,16,16|G14,17,16,23,17,17,15|H17,17,17,31,17,17,17|I14,4,4,4,4,4,14|J7,2,2,2,2,18,12|K17,18,20,24,20,18,17|L16,16,16,16,16,16,31|M17,27,21,21,17,17,17|N17,17,25,21,19,17,17|O14,17,17,17,17,17,14|P30,17,17,30,16,16,16|Q14,17,17,17,21,18,13|R30,17,17,30,20,18,17|S15,16,16,14,1,1,30|T31,4,4,4,4,4,4|U17,17,17,17,17,17,14|V17,17,17,17,17,10,4|W17,17,17,21,21,21,10|X17,17,10,4,10,17,17|Y17,17,17,10,4,4,4|Z31,1,2,4,8,16,31|a0,0,14,1,15,17,15|b16,16,22,25,17,17,30|c0,0,14,16,16,17,14|d1,1,13,19,17,17,15|e0,0,14,17,31,16,14|f6,9,8,28,8,8,8|g0,15,17,17,15,1,14|h16,16,22,25,17,17,17|i4,0,12,4,4,4,14|j2,0,6,2,2,18,12|k16,16,18,20,24,20,18|l12,4,4,4,4,4,14|m0,0,26,21,21,17,17|n0,0,22,25,17,17,17|o0,0,14,17,17,17,14|p0,0,30,17,30,16,16|q0,0,13,19,15,1,1|r0,0,22,25,16,16,16|s0,0,14,16,14,1,30|t8,8,28,8,8,9,6|u0,0,17,17,17,19,13|v0,0,17,17,17,10,4|w0,0,17,17,21,21,10|x0,0,17,10,4,10,17|y0,0,17,17,15,1,14|z0,0,31,2,4,8,31|0,14,17,19,21,25,17,14|1,4,12,4,4,4,4,14|2,14,17,1,2,4,8,31|3,31,2,4,2,1,17,14|4,2,6,10,18,31,2,2|5,31,16,30,1,1,17,14|6,6,8,16,30,17,17,14|7,31,1,2,4,8,8,8|8,14,17,17,14,17,17,14|9,14,17,17,15,1,2,12|.0,0,0,0,0,12,12|-0,0,0,31,0,0,0|'12,4,8,0,0,0,0|!4,4,4,4,0,0,4|?14,17,1,2,4,0,4|:0,12,12,0,12,12,0|/0,1,2,4,8,16,0|+0,4,4,31,4,4,0|&12,18,20,8,21,18,13";
  const f = {}; for (const e of d.split('|')) { const k = e[0]; f[k] = e.slice(/[0-9]/.test(k) && e[1] === ',' ? 2 : 1).split(',').map(Number); }
  f[','] = [0, 0, 0, 0, 12, 4, 8]; f['$'] = [4, 15, 20, 14, 5, 30, 4]; f[' '] = [0, 0, 0, 0, 0, 0, 0]; return f;
})();
const textW = s => s.length * 6 - 1;
const TC = new Map();
function text(s, col, opt = {}) {
  const key = s + '|' + col + '|' + (opt.out || '') + '|' + (opt.grad || ''); if (TC.has(key)) return TC.get(key);
  const c = mk(textW(s) + 2, 9), g = c.g;
  const pass = (ox, oy, fill) => { for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]] || FONT['?']; for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (gl[r] >> (4 - b) & 1) { g.fillStyle = typeof fill === 'function' ? fill(r) : fill; g.fillRect(1 + i * 6 + b + ox, 1 + r + oy, 1, 1); } } };
  if (opt.out) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) pass(a, b, opt.out);
  pass(0, 0, opt.grad ? (r => opt.grad.split(',')[r]) : col);
  if (TC.size > 400) TC.clear(); TC.set(key, c); return c;
}

/* ---------- soft light sprites ---------- */
const LC = new Map();
function glow(col) {
  if (LC.has(col)) return LC.get(col); const c = mk(128, 128), [r, g, b] = hex(col), gr = c.g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.25, `rgba(${r},${g},${b},.62)`); gr.addColorStop(.55, `rgba(${r},${g},${b},.2)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  c.g.fillStyle = gr; c.g.fillRect(0, 0, 128, 128); LC.set(col, c); return c;
}
function halo(g, col, x, y, r, a, sy = 1) { if (a <= .003) return; g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(glow(col), (x - r) * S, (y - r * sy) * S, 2 * r * S, 2 * r * sy * S); g.imageSmoothingEnabled = false; g.globalAlpha = 1; }
