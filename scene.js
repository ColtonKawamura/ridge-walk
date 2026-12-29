/* Built from src/ by build.mjs. Edit src/, then run: node build.mjs */
try {
(() => {
'use strict';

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

/* ---------- the visitor's own time of day ----------
   One number drives the whole look: 0 afternoon, .35 golden hour, .55 sunset, .78 blue hour, 1 night.
   Mornings run the same light backwards. Hours are local clock time. */
const DAY = [[0, 1], [4.5, 1], [5.6, .8], [6.4, .57], [7.3, .36], [8.6, .14], [12, 0], [15.5, .1], [17.2, .35], [18.4, .55], [19.4, .78], [21, .96], [22, 1], [24, 1]];
function lightAt(hour) {
  const h = mod(hour, 24), i = DAY.findIndex((d, k) => k && h <= d[0]), [h0, a] = DAY[i - 1], [h1, b] = DAY[i];
  return lerp(a, b, (h - h0) / (h1 - h0));
}
const lightName = v => v < .2 ? 'Afternoon' : v < .45 ? 'Golden hour' : v < .66 ? 'Sunset' : v < .9 ? 'Blue hour' : 'Night';

/* ---------- pixel people: a jointed puppet re-drawn at art resolution every frame, so poses have endless in-betweens ---------- */
const PW = 76, PH = 76, PC = 38;
const HEAD = {
  dadF: ["...h..h.h...", "..hhhhhhhh..", ".hHHhHhhhhd.", "hhHHhhhhhhdd", ".hHhhhhhhhd.", ".hhshhhshhd.", ".hsshssssSd.", ".SsesssesSS.", ".SsesssesSS.", "..sssssssS..", "..ssmmmssS..", "...sssssS...", "....sSSS...."],
  dadS: ["..h..h.hh...", "...hhhhhhhh.", ".hhHHhHhhhhh", "hhHHHhhhhhh.", ".hHhhhhhhhh.", "hhhhhhhshss.", ".dhhhSsssss.", ".dhhSSssess.", "..dhssssesss", "..dhssssssS.", "...ssssmmm..", "...SssssS...", "....SSSS...."],
  momF: ["...hhhhhh...", "..hHHhhhhh..", ".hHHHhhhhhd.", ".hHhhhhhhhd.", ".hhsshhsssd.", ".hssssssshd.", ".hsesssesSd.", ".hsesssesSd.", ".hcssssscdd.", ".hhsmmmsShd.", ".hhdsssSddd.", "..d.sSSS.d.."],
  momS: ["...hhhhhh...", "..hHHhhhhhh.", ".hHHHhhhhhh.", ".hHhhhhhhss.", ".hhhhhhssss.", ".hhhhhsssss.", ".hhhhSssess.", ".hhhhsssesss", ".hhhhsscssS.", ".hhhhsssmm..", ".dhhdSsssS..", "..dd.SSS...."],
  boyF: ["..h..h.h..", ".hhhhhhhh.", "hHHhHhhhhd", "hHHhhhhhdd", ".hhhhhhhhd", "hhshhshshd", ".sssssssS.", ".sesssesS.", ".sesssesS.", ".cssmmscS.", "..sssssS.."],
  boyS: [".h..h.hh..", "..hhhhhhh.", ".hHHhHhhhh", "hhHHHhhhh.", ".hHhhhhhs.", "hhhhhhshss", "dhhhSssess", ".dhSsssess", ".dssscsssS", "..ssssmmS.", "..SssssS.."],
  longF: ["..hhhhhh..", ".hHHhhhhd.", "hbbbbbbbBd", "hHhhhhhhhd", "hhshhhsshd", "hssssssshd", "hsesssesSd", "hsesssesSd", "hcssmmscdd", "hhsssssShd"],
  longS: ["..hhhhhh..", ".hHHhbhhh.", "hHHhhbhhh.", "hHhhbhhss.", "hhhhbsssss", "hhhhSssess", "hhhhSssess", "hhhhscsssS", "hhhdssmmS.", "dhhdSSSS.."],
  pigF: ["..hhhhhh..", ".hHHhhhhd.", "hHHhhhhhhd", "hHhhhhhhhd", "bhshhsshhB", ".sesssesS.", ".sesssesS.", ".cssmmscS.", "..sssssS.."],
  pigS: ["..hhhhhh..", ".hHHhhhhh.", "hHHhhhhhh.", "hHhhhhhss.", "hhhhhsssss", "dhbbSssess", ".dbSsssess", "..sscsssS.", "..ssssmS.."]
};
const CAST = {
  dad: { head: 'dad', torso: 11, tw: 4.1, ua: 5.2, la: 5.2, ul: 6.4, ll: 6.6, lr: 1.9, ar: 1.55, hair: ['#40291f', '#664531', '#291813'], skin: ['#e9b48c', '#c98a66'], top: ['#5d7a66', '#435a4c'], leg: ['#3d4a75', '#2b3556'], shoe: ['#f0ede4', '#b9b4a8'] },
  mom: { head: 'mom', torso: 10, tw: 3.6, ua: 4.8, la: 4.8, ul: 6.2, ll: 6.3, lr: 1.8, ar: 1.35, hair: ['#977036', '#b89557', '#694920'], skin: ['#f0c09a', '#d09872'], top: ['#e8705a', '#b84d45'], leg: ['#e9e2d0', '#bdb39c'], shoe: ['#7a4a6a', '#573450'] },
  /* k1: tallest, short blond hair. k2: middle, brown hair worn down with a headband, dress. k3: smallest, blond pigtails, dress. */
  k1: { head: 'boy', torso: 7.4, tw: 3.1, ua: 3.8, la: 3.8, ul: 4.3, ll: 4.4, lr: 1.5, ar: 1.2, tee: 1, hair: ['#a07936', '#c09e59', '#735120'], skin: ['#efba92', '#cf9270'], top: ['#3f7fd0', '#2c5ca0'], stripe: ['#e8f0fa', '#b4c4dc'], leg: ['#39457a', '#262f58'], shoe: ['#e0524a', '#a3383a'] },
  k2: { head: 'long', torso: 5.8, tw: 2.8, ua: 3.2, la: 3.2, ul: 3.6, ll: 3.8, lr: 1.3, ar: 1.1, dress: 1, hair: ['#6e432b', '#9a6843', '#47291b'], skin: ['#f2c29c', '#d29a78'], top: ['#9d72e4', '#6e4ab2'], stripe: ['#f4eaff', '#c8b2ea'], leg: ['#f2c29c', '#d29a78'], shoe: ['#f6f3ec', '#b9b4c4'], bow: ['#ffd95a', '#d9a63a'], tails: [{ s: [-3, 2.7], f: [-3.9, 2.4], out: -1, fa: [.14, -.06], l: [3.3, 3.2], r: 1.9, fr: 1.35, sway: .42, under: 1 }, { f: [3.9, 2.4], out: 1, fa: [.14, -.06], l: [3.3, 3.2], fr: 1.35, under: 1 }] },
  k3: { head: 'pig', torso: 5.2, tw: 2.7, ua: 3, la: 3, ul: 3.2, ll: 3.3, lr: 1.3, ar: 1.1, dress: 1, boot: 1, hair: ['#f0cc74', '#fff0b6', '#c59746'], skin: ['#f4c8a4', '#d6a080'], top: ['#f586b5', '#c4598b'], stripe: ['#fff0f6', '#e6b9ce'], leg: ['#f4c8a4', '#d6a080'], shoe: ['#ffd24a', '#cc9628'], bow: ['#58c4ea', '#3a8fb4'], tails: [{ s: [-4.4, .8], f: [-4.7, .6], out: -1, l: [2.4, 2.3], r: 1.2, far: 1 }, { s: [-2.5, 1.9], f: [4.7, .6], out: 1, l: [2.4, 2.3], r: 1.2 }] }
};
/* palette slots: 1 outline 2/3 skin 4/5/6 hair 7/8 top 9/10 leg 11/12 shoe 13 eye 14 mouth 15 cheek 16/17 stripe or dress trim 18 white 19/20 bow */
for (const k in CAST) { const c = CAST[k]; const st = c.stripe || c.top; c.pal = [[0, 0, 0], hex('#24142e'), ...c.skin.map(hex), ...c.hair.map(hex), ...c.top.map(hex), ...c.leg.map(hex), ...c.shoe.map(hex), hex('#2a1820'), hex('#a8443e'), hex('#f09a84'), ...st.map(hex), hex('#ffffff'), ...(c.bow || ['#ffffff', '#ffffff']).map(hex)]; c.cv = mk(PW, PH); c.im = c.cv.g.createImageData(PW, PH); }
const HC = { h: 4, H: 5, d: 6, s: 2, S: 3, e: 13, m: 14, c: 15, w: 18, b: 19, B: 20 };
const buf = new Uint8Array(PW * PH);
function cap(x0, y0, x1, y1, r, a, b, stripe) {
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1e-6, len = Math.sqrt(l2);
  const xa = Math.max(0, Math.floor(Math.min(x0, x1) - r)), xb = Math.min(PW - 1, Math.ceil(Math.max(x0, x1) + r)), ya = Math.max(0, Math.floor(Math.min(y0, y1) - r)), yb = Math.min(PH - 1, Math.ceil(Math.max(y0, y1) + r));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const px = x + .5, py = y + .5, t = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1), qx = px - x0 - dx * t, qy = py - y0 - dy * t;
    if (qx * qx + qy * qy <= r * r) { const sh = qx * .85 + qy * .45 > r * .3; const alt = stripe && (Math.floor(t * len / 1.7) & 1); buf[y * PW + x] = alt ? (sh ? 17 : 16) : (sh ? b : a); }
  }
}
function headAt(bmp, cx, cy, ang, flip, open, blink) {
  const h = bmp.length, w = bmp[0].length, c = Math.cos(-ang), s = Math.sin(-ang), R0 = Math.ceil(Math.hypot(w, h) / 2) + 1, still = Math.abs(ang) < .1;
  const ox = still ? Math.round(cx - w / 2) : 0, oy = still ? Math.round(cy - h / 2) : 0;
  const plot = (X, Y, u, v) => { if (u < 0 || v < 0 || u >= w || v >= h || X < 0 || Y < 0 || X >= PW || Y >= PH) return; let k = bmp[v][flip ? w - 1 - u : u]; if (k === '.') return; if (blink && k === 'e') k = bmp[v][0] === 'e' ? 's' : (v > 0 && bmp[v - 1][flip ? w - 1 - u : u] === 'e' ? 'e' : 's'); buf[Y * PW + X] = HC[k]; };
  if (still) { for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) plot(ox + u, oy + v, u, v); }
  else for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) { const X = Math.floor(cx + x), Y = Math.floor(cy + y), fx = X + .5 - cx, fy = Y + .5 - cy; plot(X, Y, Math.floor(fx * c - fy * s + w / 2), Math.floor(fx * s + fy * c + h / 2)); }
}
/* pose: {side,flip,ta,ha,rot,sy, al:[upper,lower], ar, ll, lr, blink, drop, hold} ; angle 0 = down, + = towards screen right */
function person(who, p, x, y) {
  const c = CAST[who]; buf.fill(0); const side = !!p.side, f = p.flip ? -1 : 1, sy = p.sy || 1, sx = 1 / Math.sqrt(sy), rot = (p.rot || 0) * f, cr = Math.cos(rot), sr = Math.sin(rot);
  const pivY = -c.torso * .45;
  const T = (X, Y) => { X *= f * sx; Y *= sy; const u = X, v = Y - pivY; return [PC + u * cr - v * sr, PC + pivY + u * sr + v * cr]; };
  const ta = p.ta || 0, nx = Math.sin(ta) * c.torso, ny = -Math.cos(ta) * c.torso, hw = side ? .5 : c.tw * .52, sw = side ? .4 : c.tw * .95;
  const limb = (ox, oy, a, l1, l2) => { const x1 = ox + Math.sin(a[0]) * l1, y1 = oy + Math.cos(a[0]) * l1; return [ox, oy, x1, y1, x1 + Math.sin(a[1]) * l2, y1 + Math.cos(a[1]) * l2]; };
  const drawLimb = (q, r, c1, c2, e1, e2, er) => { const a = T(q[0], q[1]), b = T(q[2], q[3]), d = T(q[4], q[5]); cap(a[0], a[1], b[0], b[1], r, c1[0], c1[1]); cap(b[0], b[1], d[0], d[1], r, c2[0], c2[1]); cap(d[0], d[1], d[0] + (side ? 1.4 * f * cr : 0), d[1] + (side ? 1.4 * f * sr : 0), er, e1, e2); return d; };
  const LEG = [9, 10], TOP = [7, 8], SK = [2, 3], kid = who[0] === 'k', wide = a => kid && !side ? [clamp(a[0], -2.4, 2.4), clamp(a[1], -2.65, 2.65)] : a;
  const lL = limb(-hw, 0, p.ll || [0, 0], c.ul, c.ll), lR = limb(hw, 0, p.lr || [0, 0], c.ul, c.ll);
  const aL = limb(nx - sw, ny + 1.6, wide(p.al || [-.2, -.1]), c.ua, c.la), aR = limb(nx + sw, ny + 1.6, wide(p.ar || [.2, .1]), c.ua, c.la);
  const hands = [], adult = !kid, mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const arm = (q, far) => { if (adult) return drawLimb(q, c.ar, far ? [8, 8] : TOP, SK, far ? 3 : 2, 3, c.ar); const a = T(q[0], q[1]), b = T(q[2], q[3]), d = T(q[4], q[5]), m = mid(a, b, .62), k = far ? [3, 3] : SK, t = far ? [8, 8] : TOP; cap(a[0], a[1], b[0], b[1], c.ar, k[0], k[1]); cap(b[0], b[1], d[0], d[1], c.ar, k[0], k[1]); cap(a[0], a[1], m[0], m[1], c.ar + .35, t[0], t[1]); return d; };
  const leg = (q, far) => { if (adult) return drawLimb(q, c.lr, far ? [10, 10] : LEG, far ? [10, 10] : LEG, far ? 12 : 11, 12, c.lr); const a = T(q[0], q[1]), b = T(q[2], q[3]), d = T(q[4], q[5]), k = far ? [3, 3] : SK, w = far ? [10, 10] : LEG, h = far ? [12, 12] : [11, 12], to = side ? 1.3 * f : 0; cap(a[0], a[1], b[0], b[1], c.lr, k[0], k[1]); cap(b[0], b[1], d[0], d[1], c.lr, k[0], k[1]); if (c.tee) { const m = mid(b, d, .12); cap(a[0], a[1], b[0], b[1], c.lr + .4, w[0], w[1]); cap(b[0], b[1], m[0], m[1], c.lr + .3, w[0], w[1]); } if (c.boot) { const m = mid(b, d, .42); cap(m[0], m[1], d[0], d[1], c.lr + .3, h[0], h[1]); } cap(d[0], d[1], d[0] + to * cr, d[1] + to * sr, c.lr, h[0], h[1]); return d; };
  if (side) hands[0] = arm(aL, 1);
  leg(lL, side); leg(lR, 0);
  /* skirt: hangs from the waist and is pushed out by the knees, so it swings with every step */
  if (c.dress) { const wt = side ? c.tw * .72 : c.tw * .86, fl = side ? 1.7 : 2, k0 = Math.min(lL[2], lR[2]) - 1.2, k1 = Math.max(lL[2], lR[2]) + 1.2, hy = Math.max(2.8, Math.max(lL[3], lR[3]) * .8), hp0 = (p.hp || 0) * 2; for (let v = 0; v <= hy + 1.8; v += .4) { const u = v / (hy + 1.8), e = Math.pow(u, .8), xl = Math.min(lerp(-wt, k0, e), -wt - fl * e), xr = Math.max(lerp(wt, k1, e), wt + fl * e); for (let X = xl; X <= xr; X += .4) { const r = (X - xl) / (xr - xl), q = T(X, v - 1.8 + Math.sin(r * 6 + hp0) * .4 * u), qx = Math.floor(q[0]), qy = Math.floor(q[1]); if (qx >= 0 && qy >= 0 && qx < PW && qy < PH) buf[qy * PW + qx] = u > .8 ? (r > .72 ? 17 : 16) : r > .74 || (u > .4 && r > .34 && r < .46) ? 8 : 7; } } }
  const n = T(nx, ny + 1), hp = T(0, -.6), nk = T(nx * 1.12, ny - .8);
  cap(hp[0], hp[1], n[0], n[1] + 1, (side ? c.tw * .82 : c.tw) * (c.dress ? .9 : 1), 7, 8, !!c.tee);
  if (c.dress) for (let X = -c.tw * .7; X <= c.tw * .7; X += .4) { const q = T(X + nx * .2, -1.5); buf[Math.floor(q[1]) * PW + Math.floor(q[0])] = X > c.tw * .3 ? 17 : 16; }
  cap(n[0], n[1], nk[0], nk[1], 1.6, 3, 3);
  const hb = HEAD[c.head + (side ? 'S' : 'F')], hh = c.head === 'mom' ? 12 : hb.length, ho = hb.length - hh;
  const hd = T(nx * 1.12 + Math.sin(ta + (p.ha || 0)) * hh * .5, ny - Math.cos(ta + (p.ha || 0)) * hh * .5 + .4 + ho / 2);
  /* hair tails lag behind the step */
  const A = (ta + (p.ha || 0)) * f + rot, sp = p.hs || 0, ph = (p.hp || 0) * 2, tail = q => { const o = side ? q.s : q.f; if (!o) return; const sw = q.sway || 1, rr = side ? q.r : q.fr || q.r, lx = o[0] * (side ? f : 1), hx = hd[0] + lx * Math.cos(A) - o[1] * Math.sin(A), hy = hd[1] + lx * Math.sin(A) + o[1] * Math.cos(A), a1 = side ? (-.3 - .5 * sp + .3 * sp * Math.sin(ph + .4)) * sw + (p.hb || 0) : q.out * (q.fa ? q.fa[0] : 1 + (p.hb || 0)), a2 = side ? (-.1 - .4 * sp + .45 * sp * Math.sin(ph - .8)) * sw + (p.hb || 0) * 1.4 : q.out * (q.fa ? q.fa[1] : .3), F = side ? f : 1, x1 = hx + Math.sin(a1) * q.l[0] * F, y1 = hy + Math.cos(a1) * q.l[0], x2 = x1 + Math.sin(a2) * q.l[1] * F, y2 = y1 + Math.cos(a2) * q.l[1], b = q.far && side ? 6 : 4; cap(hx, hy, x1, y1, rr, b, 6); cap(x1, y1, x2, y2, rr * .82, b, 6); };
  const tails = c.tails || [];
  if (!side) { hands[0] = arm(aL, 0); hands[1] = arm(aR, 0); for (const q of tails) tail(q); } else for (const q of tails) if (q.far || q.under || tails.length === 1) tail(q);
  headAt(hb, hd[0], hd[1], A, side && p.flip, p.open, p.blink);
  if (side) { for (const q of tails) if (!q.far && !q.under && tails.length > 1) tail(q); hands[1] = arm(aR, 0); }
  /* outline + blit */
  const d = c.im.data, pal = c.pal; d.fill(0);
  for (let Y = 0, i = 0; Y < PH; Y++) for (let X = 0; X < PW; X++, i++) {
    let v = buf[i]; if (!v) { if ((X > 0 && buf[i - 1]) || (X < PW - 1 && buf[i + 1]) || (Y > 0 && buf[i - PW]) || (Y < PH - 1 && buf[i + PW])) v = 1; else continue; }
    const q = pal[v], j = i * 4; d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = 255;
  }
  c.cv.g.putImageData(c.im, 0, 0); put(c.cv, x - PC, y - PC);
  return hands.map(h => [x - PC + h[0], y - PC + h[1]]);
}
const legLen = who => CAST[who].ul + CAST[who].ll + CAST[who].lr * .6;

/* ---------- walking and reaching ---------- */
const bl = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
function walk(ph, sp = 1, o = {}) {
  const s = Math.sin(ph), s2 = Math.sin(ph + Math.PI), kn = a => Math.max(0, Math.sin(a + .9)) * .9 * sp;
  return { side: 1, ta: .06 * sp, ll: [s2 * .55 * sp, s2 * .55 * sp - kn(ph + Math.PI)], lr: [s * .55 * sp, s * .55 * sp - kn(ph)], al: [s * .55 * sp, s * .55 * sp + .35], ar: [s2 * .55 * sp, s2 * .55 * sp + .35], hp: ph, hs: sp, ...o };
}

/* arm angles that put a hand on a point; (x, y) = hips of the person reaching */
function reach(who, x, y, ta, tx, ty, bend = 1) { const c = CAST[who], sx = x + Math.sin(ta) * c.torso, sy = y - Math.cos(ta) * c.torso + 1.6, dx = tx - sx, dy = ty - sy, d = clamp(Math.hypot(dx, dy), .5, c.ua + c.la - .05), th = Math.atan2(dx, dy), k = Math.acos(clamp((c.ua * c.ua + d * d - c.la * c.la) / (2 * c.ua * d), -1, 1)), a0 = th + k * bend, ex = sx + Math.sin(a0) * c.ua, ey = sy + Math.cos(a0) * c.ua; return [a0, Math.atan2(tx - ex, ty - ey)]; }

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

/* ---------- the ridge walk: a looping trail, two stops, and the family ---------- */
function makeRidge() {
  const SPEED = 26, s = { wx: 0, v: SPEED, ph: 0, hot: [], people: {}, mark: null, still: false }; let back, mid, path, objs, fore; const LOOP = 960, GY = 176, X1 = 250, X2 = 730;
  const shelter = (c1, c2) => { const c = mk(96, 100), g = c.g; for (const x of [8, 82]) { box(g, x, 30, 5, 70, '#8a5f42'); box(g, x, 30, 1, 70, '#c08a58'); box(g, x + 4, 30, 1, 70, '#4a2f24'); } for (let j = 0; j < 26; j++) { const w = 10 + j * 1.46; box(g, 48 - w, 4 + j, w * 2, 1, '#24142e'); box(g, 49 - w, 4 + j, w * 2 - 2, 1, j % 5 === 4 ? c2 : c1); if (j % 5 < 4) for (let i = -w + 3 + ((j / 5) & 1) * 4; i < w - 2; i += 8) box(g, 48 + i, 4 + j, 1, 1, c2); } box(g, 0, 30, 96, 3, '#b98552'); box(g, 0, 32, 96, 1, '#5e3c2c'); line(g, 12, 44, 22, 33, '#8a5f42', 2); line(g, 82, 44, 72, 33, '#8a5f42', 2); return c; };
  /* a crooked branch gripped at (x, y) and leaning by a: stem, two twigs, a few leaves, then the fist over it */
  const branch = (x, y, a) => {
    const c = Math.cos(a), n = Math.sin(a), q = ([u, v]) => [x + u * c - v * n, y + u * n + v * c], seg = (p, r, t, col, o = 0) => { const A = q(p), B = q(r); L(A[0] - o, A[1] - o, B[0] - o, B[1] - o, col, t); };
    const stem = [[-1.1, 6.6], [0, 0], [.5, -5.2], [-.9, -9.8], [.8, -15]], twigs = [[[.3, -4.4], [3.6, -8]], [[-.8, -9.4], [-3.9, -12.6]]];
    for (const [t, tw, col, o] of [[2.7, 2.2, '#24142e', 0], [1.5, 1, '#8a5f42', 0], [.6, .4, '#c4935f', .4]]) { for (let k = 0; k < 4; k++) seg(stem[k], stem[k + 1], k > 2 ? t * .85 : t, col, o); for (const w of twigs) seg(w[0], w[1], tw, col, o); }
    const leaves = [[4.4, -9, '#5fa84e'], [5.9, -7.2, '#8fce5c'], [-4.9, -13.4, '#5fa84e'], [-3.2, -15, '#8fce5c'], [1.3, -16.6, '#6fbf57']].map(([u, v, col]) => [...q([u, v]), col]);
    for (const [X, Y] of leaves) { R(X - 2, Y - 1.1, 4, 2.2, '#24142e'); R(X - 1.4, Y - 1.7, 2.8, 3.4, '#24142e'); }
    for (const [X, Y, col] of leaves) { R(X - 1.4, Y - .5, 2.8, 1, col); R(X - .8, Y - 1.1, 1.6, 2.2, col); }
    R(x - 1.2, y - 1.1, 2.4, 2.2, CAST.k1.skin[0]); R(x - 1.2, y + .5, 2.4, .6, CAST.k1.skin[1]);
  };
  s.init = () => {
    const rl = (y, amp, f, seed, par, x = {}) => ({ y, amp, f, seed, par, loop: 960, ...x });
    back = new Backdrop({ hor: 160, sun: .8, moon: .76, seed: 35, clouds: [{ x: 30, y: 12, w: 110, h: 36, v: 2.4, p: .05 }, { x: 190, y: 34, w: 70, h: 22, v: 1.6, p: .04 }, { x: 320, y: 6, w: 130, h: 42, v: 3, p: .07 }],
      ridges: [rl(46, 44, .009, 4, .03, { h: 120 }), rl(60, 42, .012, 14, .07, { h: 110 }), rl(76, 38, .016, 24, .13, { h: 100 }), rl(92, 32, .02, 33, .22, { h: 90, haze: .4 }), rl(112, 22, .028, 43, .36, { h: 70, trees: 6, haze: .25 })] });
    mid = mk(960, 80); let r = rng(31); for (let i = 0; i < 30; i++) { const h = 30 + r() * 34, w = 14 + h * .16, x = i * 32 + r() * 16; if (r() > .45) mid.g.drawImage(pine(Math.round(w), Math.round(h), 300 + i), Math.round(x) % 940, Math.round(80 - h)); else { const cw = 34 + r() * 18, ch = 24 + r() * 12; mid.g.drawImage(crown(Math.round(cw), Math.round(ch), 12, 330 + i), Math.round(x) % 910, Math.round(80 - ch)); } }
    path = paint(mk(960, 66), (x, y) => { const e = 5 + Math.round((Math.sin(x / 960 * TAU * 3) + Math.sin(x / 960 * TAU * 7 + 1)) * 1.2); if (y < e) return null; const pt = 15 + Math.sin(x / 960 * TAU * 5) * 1.5, pb = 33 + Math.sin(x / 960 * TAU * 4 + 2) * 2, n = h2(x, y, 5), n2 = vn2(mod(x, 960) * .1, y * .3, 6); if (y > pt + n * 1.6 && y < pb - n * 1.6) { let c = ramp([hex('#e6c896'), hex('#cfa878'), hex('#b48a60')], (y - pt) / (pb - pt) + (bay(x, y) - .5) * .3 + (n2 - .5) * .3); if (n > .97) c = hex('#f8e6c0'); if (n < .03) c = hex('#8a6448'); return c; } let c = ramp([hex('#9ad068'), hex('#5fa850'), hex('#2f7f46'), hex('#1d5a3e')], (y - e) / 58 + (bay(x, y) - .5) * .16 + (n2 - .5) * .24); if (n > .966) c = mix(c, [230, 250, 160], .4); if (n < .012) c = h2(x, y, 6) > .5 ? [255, 240, 250] : [250, 190, 90]; return c; });
    objs = []; const add = (x, y, cv, b = 0) => objs.push({ x, y, cv, b }); r = rng(8); const post = mk(34, 20), g = post.g; for (const x of [2, 28]) { box(g, x, 0, 4, 20, '#8a5f42'); box(g, x, 0, 1, 20, '#c08a58'); box(g, x + 3, 0, 1, 20, '#4a2f24'); } for (const yy of [4, 11]) { box(g, 0, yy, 34, 3, '#a8744c'); box(g, 0, yy, 34, 1, '#dca874'); box(g, 0, yy + 2, 34, 1, '#5e3c2c'); }
    for (let x = 0; x < LOOP; x += 33) if (!((x > X1 - 40 && x < X1 + 80) || (x > X2 - 40 && x < X2 + 80))) add(x, 156, post);
    const big = (x, sd) => { const c = mk(100, 176); trunk(c.g, 50, 58, 168, 8, 15, 4); trunk(c.g, 50, 162, 171, 15, 25); line(c.g, 52, 84, 76, 60, '#53372a', 3); tufts(c.g, 34, 68, 174, sd, ['#1d5a38', '#3c8a44', '#7fc05a']); c.g.drawImage(crown(98, 84, 32, sd), 1, 0); add(x, -8, c); }; big(20, 401); big(470, 402); big(600, 403); big(880, 404);
    add(X1 - 14, 72, shelter('#a8503f', '#7c3630')); add(X2 - 14, 72, shelter('#4a5178', '#2b2f48'));
    fore = mk(960, 60); r = rng(77); for (let i = 0; i < 14; i++) { const w = 60 + r() * 50, h = 24 + r() * 18; const b = blobs(Math.round(w), Math.round(h), [{ x: w * .25, y: h * .7, r: h * .55 }, { x: w * .55, y: h * .6, r: h * .6, z: 3 }, { x: w * .8, y: h * .75, r: h * .45, z: 2 }], ['#0b2230', '#10323a', '#174440', '#22583f'].map(hex), 500 + i); fore.g.drawImage(b, Math.round(i * 68 + r() * 26) % 860, Math.round(60 - h * .7)); }
    s.sP = signBoard('PHYSICS'); s.sS = signBoard('SOFTWARE');
  };
  s.repaint = p => back.repaint(p);
  /* the family strolls on, and waits while a visitor points at a stop */
  s.update = (dt, wait) => { s.v = lerp(s.v, wait || s.still ? 0 : SPEED, 1 - Math.exp(-dt * 3)); s.wx += s.v * dt; s.ph += dt * 7.4 * (s.v / SPEED); };
  const at = x => mod(x - s.wx + 260, LOOP) - 260;
  s.sky = (cam, t, p) => { cam.wx = s.wx; back.draw(cam, t, p); };
  s.draw = (cam, t) => {
    /* on a phone the family walks closer together */ const tight = clamp((300 - view.w) / 140, 0, 1);
    for (let X = -mod(s.wx * .55, 960); X < VW + 20; X += 960) put(mid, X, 92); for (let X = -mod(s.wx, 960); X < VW + 20; X += 960) put(path, X, 152);
    for (const o of objs) { const X = at(o.x); if (X > -120 && X < VW + 20) put(o.cv, X, o.y); }
    const a = at(X1), b = at(X2); if (a > -90 && a < VW + 20) { desk('physics', a, 172, t); put(s.sP, a + 7, 106); } if (b > -90 && b < VW + 20) { desk('software', b, 172, t); put(s.sS, b + 4, 106); }
    s.hot = [{ k: 'physics', x: a - 12, y: 74, w: 92, h: 100, mx: a + 19, my: 136 }, { k: 'software', x: b - 12, y: 74, w: 92, h: 100, mx: b + 20, my: 138 }, { k: 'family', x: lerp(88, 104, tight), y: 134, w: lerp(130, 94, tight), h: 56 }].filter(h => h.x + h.w > view.x + 34 && h.x < view.x + view.w - 34);
    /* drawn here, before the people, so it never covers a face */
    const lit = s.mark && s.mark !== 'family' && s.hot.find(h => h.k === s.mark); if (lit) brackets(lit, t);
    const g = s.v / SPEED, ph = s.ph, bk = i => mod(t + i * 1.4, 3.8) < .14, on = g > .12, st = o => on ? walk(ph + (o.o || 0), g * (o.s || 1)) : { side: 1, al: [.1, .2], ar: [.05, .2], ll: [0, 0], lr: [.05, 0] }, bob = o => Math.abs(Math.cos(ph + o)) * 1.4 * g, wave = i => ({ al: [-.24, -.1], ar: [2.2, 2.7 + Math.sin(t * 8 + i) * .4], ll: [-.07, 0], lr: [.07, 0] });
    /* k2 skips along behind; when everyone stops she turns and waves */
    const x2 = lerp(100, 116, tight), sk = Math.abs(Math.sin(ph * .8)) * 5 * g; shadow(x2, GY + 9, 7, 2.1, .3 - sk * .02); person('k2', { ...(on ? { ...st({ o: 1, s: 1.15 }), al: [1.1 * Math.sin(ph * .8), 1.3 * Math.sin(ph * .8) + .5], ar: [-1.1 * Math.sin(ph * .8), -1.1 * Math.sin(ph * .8) + .4] } : wave(0)), blink: bk(1) }, x2, GY + 9 - legLen('k2') - sk);
    /* k3 walks between mom and dad, and every few steps they swing her */
    const q = mod(t, 6.4) / 6.4, up = ss(.54, .64, q) * (1 - ss(.9, .985, q)) * ss(.2, .9, g), phi = up * .95 * Math.sin(TAU * (q - .57) * 4.4), x3 = 146, y3 = GY + 9, xm = x3 - 10.5 - up * 2.6, xd = x3 + 10.5 + up * 2.6, Lh = 8.2, hy = y3 - legLen('k3') - Lh - up * 4.6, hipx = x3 + Math.sin(phi) * Lh, hipy = hy + Math.cos(phi) * Lh - bob(1.2) * .7 * (1 - up), hL = [x3 - 3.7, hy + .4], hR = [x3 + 3.7, hy + .2];
    const ym = GY + 5 - legLen('mom') - bob(2) + .6, yd = GY + 6 - legLen('dad') - bob(0) + .6, tm = on ? .06 * g : 0; shadow(xm, GY + 5, 10, 2.4, .3); shadow(xd, GY + 6, 11, 2.6, .3); shadow(hipx, y3, 7 - up * 1.5, 2, .3 - up * .1);
    person('mom', { ...st({ o: 2 }), ta: tm, ar: reach('mom', xm, ym, tm, hL[0], hL[1], -1), blink: bk(2) }, xm, ym);
    person('dad', { ...st({}), ta: tm, ar: reach('dad', xd, yd, tm, hR[0], hR[1], 1), blink: bk(4) }, xd, yd);
    const w3 = on ? walk(ph * 1.35 + 1, g * 1.1) : { ll: [0, 0], lr: [.05, 0] }, lg = phi * 1.35 + up * .25; person('k3', { side: 1, ta: -phi * .9, ha: phi * .5, ll: bl(w3.ll, [lg + .22, lg - .3], up), lr: bl(w3.lr, [lg - .1, lg - .65], up), al: reach('k3', hipx, hipy, -phi * .9, hR[0], hR[1], 1), ar: reach('k3', hipx, hipy, -phi * .9, hL[0], hL[1], -1), hp: ph * 1.35 + 1, hs: g * (1 - up * .6), hb: -phi * .9, blink: bk(3) }, hipx, hipy);
    /* k1 runs ahead with a stick he found; when they stop he waves it */
    /* his lead follows the walking, not the clock, so he stands still when they stop */ const k1x = lerp(200, 183, tight) + Math.sin(ph * .095) * lerp(14, 6, tight); shadow(k1x, GY + 11, 8, 2.2, .3); const h = person('k1', { ...(on ? { ...st({ o: .5, s: 1.4 }), ar: [1.5, 2.1] } : wave(2)), blink: bk(5) }, k1x, GY + 11 - legLen('k1') - bob(.5) * 1.3); branch(h[1][0], h[1][1], on ? .5 + Math.sin(ph + .5) * .16 : .12 + Math.sin(t * 8 + 2) * .2);
    s.people = { dad: xd, mom: xm, k1: k1x, k2: x2, k3: hipx };
  };
  s.front = cam => { base(-cam.x * .7, -cam.y); for (let X = -mod(s.wx * 1.7, 960) - 20; X < VW + 20; X += 960) put(fore, X, 170); };
  s.lights = (t, p) => { const k = p.art, a = at(X1), b = at(X2), o = []; if (a > -120 && a < VW + 60) o.push(...deskLights('physics', a, 172, k), { x: a + 34, y: 112, r: 54, c: '#ffcf90', i: .7 * k, g: .2 }); if (b > -120 && b < VW + 60) o.push(...deskLights('software', b, 172, k), { x: b + 34, y: 112, r: 54, c: '#ffcf90', i: .7 * k, g: .2 }); o.push({ x: 160, y: 150, r: 74, c: '#ffd9a0', i: .5 * k, g: .06 }); return o; };
  return s;
}

/* ---------- the physics desk's screen: a jammed 2D packing, left wall driven at a frequency you choose ---------- */
function makePacking(W, H, seed) {
  /* bidisperse discs (1 : 1.4), periodic top-bottom, relaxed from random to an overcompressed, jammed state */
  const r = rng(seed), rs = 4.05, rb = 5.67, phi = .93, nPair = Math.round(phi * W * H / (Math.PI * (rs * rs + rb * rb))), n = nPair * 2, x = new Float64Array(n), y = new Float64Array(n), R0 = new Float64Array(n);
  for (let i = 0; i < n; i++) { x[i] = r() * W; y[i] = r() * H; R0[i] = i & 1 ? rs : rb; }
  const cell = rb * 2, nx = Math.max(1, Math.floor(W / cell)), ny = Math.max(1, Math.floor(H / cell));
  const pairs = f => { const g = Array.from({ length: nx * ny }, () => []); for (let i = 0; i < n; i++) g[clamp(Math.floor(x[i] / W * nx), 0, nx - 1) + nx * clamp(Math.floor(mod(y[i], H) / H * ny), 0, ny - 1)].push(i); for (let cy = 0; cy < ny; cy++) for (let cx = 0; cx < nx; cx++) for (const i of g[cx + nx * cy]) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) { const X = cx + ox; if (X < 0 || X >= nx) continue; for (const j of g[X + nx * mod(cy + oy, ny)]) if (j > i) { let dx = x[j] - x[i], dy = y[j] - y[i]; dy -= H * Math.round(dy / H); const m = R0[i] + R0[j], d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > 1e-9) { const d = Math.sqrt(d2); f(i, j, dx / d, dy / d, m - d); } } } };
  const p = { n, x, y, r: R0, c: [], W, H, done: false }; let k = 0;
  /* called a few steps per frame while the visitor walks, so opening the desk never freezes the page */
  p.relax = steps => { for (; steps-- > 0 && k < 500; k++) { const s = k < 60 ? .3 : .22; pairs((i, j, nx0, ny0, o) => { const q = o * s; x[i] -= nx0 * q; y[i] -= ny0 * q; x[j] += nx0 * q; y[j] += ny0 * q; }); for (let i = 0; i < n; i++) { x[i] = clamp(x[i], R0[i], W - R0[i]); y[i] = mod(y[i], H); } }
    if (k >= 500 && !p.done) { pairs((i, j, a, b) => p.c.push([i, j, a, b])); p.done = true; }
  };
  return p;
}
function makeWave(pk, damp = .06) {
  const { n, c, x, W } = pk, u = new Float64Array(n), w = new Float64Array(n), vu = new Float64Array(n), vw = new Float64Array(n), F = new Float64Array(n * 2), drv = new Uint8Array(n), sponge = new Float64Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { drv[i] = x[i] < 11.4 ? 1 : 0; sponge[i] = x[i] > W * .86 ? .5 * ((x[i] - W * .86) / (W * .14)) ** 2 : 0; }
  return {
    u, w, drv, step(om, T) { const m = Math.ceil(T / .06), h = T / m; for (let s = 0; s < m; s++) { ph += om * h; F.fill(0); for (const e of c) { const i = e[0], j = e[1], a = e[2], b = e[3], f = (u[j] - u[i]) * a + (w[j] - w[i]) * b + damp * ((vu[j] - vu[i]) * a + (vw[j] - vw[i]) * b), p = f * a, q = f * b; F[i * 2] += p; F[i * 2 + 1] += q; F[j * 2] -= p; F[j * 2 + 1] -= q; } const D = Math.sin(ph), V = om * Math.cos(ph); for (let i = 0; i < n; i++) { if (drv[i]) { u[i] = D; w[i] = 0; vu[i] = V; vw[i] = 0; continue; } vu[i] += (F[i * 2] - sponge[i] * vu[i]) * h; vw[i] += (F[i * 2 + 1] - sponge[i] * vw[i]) * h; u[i] += vu[i] * h; w[i] += vw[i] * h; } } }
  };
}

/* a readable pixel version of the lun board for the software desk's screen */
function bigBoard(t) {
  const COL = ['PLAN', 'WORK', 'REVIEW', 'CLOSED'], CC = ['#5b9bf0', '#f7bd3a', '#b98cf5', '#33d29a'], cyc = t / 5, n = Math.floor(cyc), f = cyc - n, cmd = `$ lun task complete T-${14 + n % 60}`, typed = cmd.slice(0, Math.floor(clamp(f / .4, 0, 1) * cmd.length)), mv = ss(.46, .62, f);
  R(0, 0, 168, 84, '#0b0f20'); R(0, 0, 168, 10, '#1a2140'); R(3, 2, 6, 6, '#8a6cf7'); R(4, 5, 1, 2, '#fff'); R(5.5, 3, 1, 4, '#fff'); R(7, 4, 1, 3, '#fff'); put(text('lun', '#ffffff'), 11, 1); R(158, 4, 2, 2, Math.sin(t * 4) > 0 ? '#33d29a' : '#1c6f58');
  const names = [['sand', 'docs', 'nvim'], ['site', 'tests'], ['paper', 'sync'], ['wave']], card = (x, y, s, c, a = 1) => { G.globalAlpha = a; R(x, y, 37, 11, '#28325e'); R(x, y, 37, 1, '#3c4a86'); R(x, y, 1.5, 11, c); put(text(s, '#dfe6ff'), x + 2, y + 1); G.globalAlpha = 1; };
  for (let c = 0; c < 4; c++) { const x = 2 + c * 41.5; R(x, 12, 39.5, 54, '#121834'); R(x, 12, 39.5, 1.5, CC[c]); put(text(COL[c], CC[c]), x + 1, 14); names[c].forEach((s, i) => { if (c === 2 && i === 0) return; card(x + 1.2, 25 + (i + (c === 3 ? 1 : 0)) * 13, s, CC[c]); }); }
  card(3.2 + (2 + mv) * 41.5, 25 - Math.sin(mv * Math.PI) * 4, 'paper', mv > .5 ? CC[3] : CC[2], f > .94 ? (1 - f) / .06 : f < .06 ? f / .06 : 1);
  R(0, 68, 168, 16, '#05070f'); put(text(typed || ' ', '#8be28b'), 3, 71); if (mod(t, .8) < .5) R(4 + typed.length * 6, 72, 4, 7, '#8be28b');
}

/* ---------- the page ----------
   Everything a visitor can read or click is ordinary HTML: a heading, one <section data-desk="..."> per desk, a <nav>.
   This file puts the scene on top and turns each section into the screen you see when you sit down at that desk.
   If anything fails, here or while the files above load, the plain page is what stays (build.mjs adds that guard). */
const STOPS = ['physics', 'software'];
const CAPTIONS = {
  physics: ['PHYSICS DESK', ['Sound in wet sand, jammed grains,', 'and a trampoline made of paper.'], 'CLICK TO SIT DOWN'],
  software: ['SOFTWARE DESK', ["lun, Who's still in?, and the", 'tools I build around them.'], 'CLICK TO SIT DOWN'],
  family: ['FAMILY', ['Father of three amazing kids and', 'proud husband of a wonderful wife.'], '']
};
const NAME = { out: '#1a1238', grad: '#ffffff,#e4f0ff,#bcd8ff,#8fbcff,#6a9cf4,#4f7ce0,#3f62c4' };

function el(tag, cls, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.append(...kids);
  return e;
}
function icon(col, inside) {
  const c = paint(mk(11, 11), (x, y) => (inside(x - 5, y - 5) ? hex(col) : null));
  c.setAttribute('aria-hidden', 'true');
  return c;
}
/* match a screen's canvas to the size it is shown at; false while it has no size */
function fit(c) {
  const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; }
  return w > 0;
}

/* ---------- what is on the two monitors ---------- */
function physicsScreen() {
  const c = mk(8, 8), g = c.g, read = el('span', 'rw-read'), freq = el('input', '', { type: 'range', min: 0, max: 100, value: 22, id: 'rw-freq' });
  const pack = makePacking(330, 120, 5);
  let wave = null, level = 0;
  const restart = () => { while (!pack.done) pack.relax(50); wave = makeWave(pack); level = 0; };
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'Simulation: a wave crossing a packing of grains');
  freq.oninput = restart;
  const knob = el('div', 'rw-knob', {}, el('label', '', { for: 'rw-freq' }, 'Shake speed'), freq, read, el('span', 'rw-note', {}, 'A toy packing: slow shakes cross it, fast ones die near the wall.'));
  return {
    parts: [c, knob], open: restart, idle: () => pack.done || pack.relax(3),
    draw(dt) {
      if (!fit(c)) return;
      const w = c.width, h = c.height, k = Math.min(w / pack.W, h / pack.H), oy = (h - pack.H * k) / 2;
      wave.step(.1 * Math.pow(13, +freq.value / 100), dt * 9);
      g.fillStyle = '#05161d';
      g.fillRect(0, 0, w, h);
      let q = 0, m = 0;
      for (let i = 0; i < pack.n; i++) {
        const u = wave.u[i], v = clamp(Math.abs(u), 0, 1.2) / 1.2;
        g.beginPath();
        g.arc((pack.x[i] + u * 2.4) * k, oy + (pack.y[i] + wave.w[i] * 2.4) * k, pack.r[i] * k * .9, 0, TAU);
        g.fillStyle = wave.drv[i] ? '#f2ecdc' : css(mix([20, 66, 78], u > 0 ? [255, 200, 84] : [84, 190, 255], Math.pow(v, .75)));
        g.fill();
        if (pack.x[i] > pack.W * .7 && pack.x[i] < pack.W * .84) { q += u * u; m++; }
      }
      level = lerp(level, q / m, 1 - Math.exp(-dt / 1.6));
      read.textContent = `Reaches the far side: ${Math.min(100, Math.round(Math.sqrt(level * 2) * 100))}%`;
    }
  };
}
function softwareScreen() {
  const c = mk(8, 8);
  let t = 0;
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'A task board where a card moves to Closed');
  return {
    parts: [c], open() {}, idle() {},
    draw(dt) {
      if (!fit(c)) return;
      const g0 = G, s0 = S;
      t += dt;
      G = c.g;
      S = Math.max(1, Math.min(c.width / 168, c.height / 84));
      G.imageSmoothingEnabled = false;
      G.setTransform(1, 0, 0, 1, 0, 0);
      bigBoard(t);
      G = g0;
      S = s0;
    }
  };
}

function start(root) {
  const params = new URLSearchParams(location.search), still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
  const canvas = mk(8, 8), fg = mk(8, 8), lm = mk(8, 8), main = canvas.g, cam = { x: 0, y: 0 }, ridge = makeRidge(), desks = {};
  const st = { t: 0, light: 0, pal: null, hov: null, hovT: 0, mx: null, my: null, going: false, open: null, dirty: true };

  canvas.className = 'rw-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Pixel art: a family walks a mountain ridge, past a physics desk and a software desk under wooden shelters');
  const range = el('input', 'rw-light', { type: 'range', min: 0, max: 100, 'aria-label': 'Time of day' }), word = el('span', 'rw-word');
  const sun = icon('#ffd95a', (x, y) => x * x + y * y < 12 || (Math.abs(x) === 5 && y === 0) || (Math.abs(y) === 5 && x === 0) || (Math.abs(x) === 4 && Math.abs(y) === 4));
  const moon = icon('#e6ecff', (x, y) => x * x + y * y < 23 && (x - 2.4) ** 2 + (y + 1.6) ** 2 > 15);
  const stage = el('div', 'rw-stage', {}, canvas), frame = el('div', 'rw-frame', {}, stage, el('div', 'rw-bar', {}, sun, range, moon, word));

  /* ---------- light: starts at the visitor's own time, then it is theirs to play with ---------- */
  const setLight = (v, name) => { st.light = v; st.dirty = true; word.textContent = name; range.setAttribute('aria-valuetext', name === 'Now' ? `Now, ${lightName(v).toLowerCase()}` : name); };
  const now = new Date(), asked = parseFloat(params.get('light'));
  if (asked >= 0 && asked <= 100) setLight(asked / 100, lightName(asked / 100)); else setLight(lightAt(now.getHours() + now.getMinutes() / 60), 'Now');
  range.value = Math.round(st.light * 100);
  range.oninput = () => setLight(range.value / 100, lightName(range.value / 100));

  /* ---------- drawing ---------- */
  function size() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    view.w = clamp(Math.round(VH * r.width / r.height), 120, VW);
    view.x = clamp(Math.round(148 - view.w * .46), 0, VW - view.w);
    S = clamp(Math.ceil(r.height * (window.devicePixelRatio || 1) / VH - .15), 2, touch ? 4 : 6);
    const w = view.w * S, h = VH * S;
    if (canvas.width === w && canvas.height === h) return;
    for (const c of [canvas, fg, lm]) { c.width = w; c.height = h; c.g.imageSmoothingEnabled = false; }
    /* resizing clears a canvas: draw again at once, or it shows blank for a frame */
    if (st.pal && !st.open) render();
  }
  function glowAll(g, list, bloom) {
    g.setTransform(1, 0, 0, 1, -dp(view.x), 0);
    for (const l of list) { const i = bloom ? l.i * (l.g === undefined ? .22 : l.g) : l.i; if (i > .004) halo(g, l.c, l.x - cam.x, l.y - cam.y, bloom ? l.r * .9 : l.r, i); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function render() {
    const { t, pal: p } = st, W = canvas.width, H = canvas.height, f = fg.g, m = lm.g, lights = ridge.lights(t, p);
    G = main;
    base();
    ridge.sky(cam, t, p);
    /* everything light falls on gets its own layer, is multiplied by the light, then glows a little */
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, W, H);
    G = f;
    base(-cam.x, -cam.y);
    ridge.mark = st.hov ? st.hov.k : null;
    ridge.draw(cam, t);
    m.globalCompositeOperation = 'source-over';
    m.fillStyle = css(p.amb);
    m.fillRect(0, 0, W, H);
    m.globalCompositeOperation = 'lighter';
    glowAll(m, lights, false);
    m.globalCompositeOperation = 'destination-in';
    m.drawImage(fg, 0, 0);
    main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(fg, 0, 0);
    main.globalCompositeOperation = 'multiply';
    main.drawImage(lm, 0, 0);
    main.globalCompositeOperation = 'lighter';
    glowAll(main, lights, true);
    main.globalCompositeOperation = 'source-over';
    G = main;
    ridge.front(cam);
    G.setTransform(1, 0, 0, 1, 0, 0);
    words(t);
  }
  /* the name, and the caption box; on a narrow screen both shrink by whole pixels */
  function words(t) {
    const s0 = S, u = Math.min(1, Math.max(1, Math.floor(S * view.w / 236)) / S), W = view.w / u, narrow = W < 276, o = { out: '#1a1238' };
    S = s0 * u;
    const name = text('COLTON KAWAMURA', '#fff', NAME);
    put(name, 8, 7, name.width * 1.5, name.height * 1.5);
    if (narrow) { put(text('FATHER / HUSBAND', '#fff4d8', o), 8, 22); put(text('ENGINEER / PHD CANDIDATE', '#fff4d8', o), 8, 31); } else put(text('FATHER / HUSBAND / ENGINEER / PHD CANDIDATE', '#fff4d8', o), 8, 22);
    if (st.hov) {
      const [head, lines, hint] = CAPTIONS[st.hov.k], w = Math.min(244, W - 8), H = 40, x = Math.round((W - w) / 2), y = narrow ? 44 : 32;
      R(x + 1, y + 1, w, H, 'rgba(8,6,24,.55)');
      R(x, y, w, H, '#f4f7ff');
      R(x + 1, y + 1, w - 2, H - 2, '#5a6cb8');
      R(x + 2, y + 2, w - 4, H - 4, '#f4f7ff');
      for (let i = 0; i < H - 6; i++) R(x + 3, y + 3 + i, w - 6, 1.05, css(mix([38, 54, 150], [14, 18, 66], i / (H - 6))));
      put(text(head, '#ffd95a', { out: '#0c1040' }), x + 8, y + 5);
      let left = still ? 999 : Math.floor((t - st.hovT) * 48);
      lines.forEach((s, i) => { const m = clamp(left, 0, s.length); left -= s.length; if (m > 0) { const im = text(s, '#ffffff', { out: '#0c1040' }), cw = Math.min(im.width, 6 * m + 1); G.drawImage(im, 0, 0, cw, im.height, dp(x + 8), dp(y + 15 + i * 10), Math.round(cw * S), im.height * S); } });
      if (hint && left > 0 && mod(t, .9) < .6) { const im = text(hint, '#8ff0d0', { out: '#0c1040' }); put(im, x + w - im.width - 7, y + 5); }
    }
    S = s0;
  }

  /* ---------- pointing, clicking, tapping ---------- */
  const isStop = h => !!h && STOPS.includes(h.k);
  const at = e => { const r = stage.getBoundingClientRect(); return [view.x + (e.clientX - r.left) / r.width * view.w, (e.clientY - r.top) / r.height * VH]; };
  const hit = (x, y) => { const X = x + cam.x, Y = y + cam.y, all = ridge.hot.filter(h => X >= h.x && X <= h.x + h.w && Y >= h.y && Y <= h.y + h.h); return all.find(isStop) || all[0] || null; };
  const point = h => { if ((h && h.k) !== (st.hov && st.hov.k)) st.hovT = st.t; st.hov = h; canvas.style.cursor = isStop(h) ? 'pointer' : 'default'; };
  canvas.addEventListener('pointermove', e => { if (st.open || st.going) return; [st.mx, st.my] = at(e); point(hit(st.mx, st.my)); });
  canvas.addEventListener('pointerleave', () => { st.mx = st.my = null; point(null); });
  /* one click or tap on a stop sits you down; anything else just shows its caption */
  canvas.addEventListener('click', e => { if (st.open || st.going) return; const h = hit(...at(e)); if (isStop(h)) sit(h.k, h); else point(h); });

  /* ---------- sitting down at a desk ---------- */
  function sit(kind, spot, keepFocus) {
    const d = desks[kind], show = () => { st.going = false; st.open = kind; point(null); d.open(); d.section.classList.add('on'); frame.classList.add('rw-seated'); if (!keepFocus) d.back.focus({ preventScroll: true }); };
    if (!d || st.going || st.open) return;
    if (!spot || still) return show();
    st.going = true;
    canvas.style.transformOrigin = `${clamp((spot.mx - cam.x - view.x) / view.w, 0, 1) * 100}% ${(spot.my - cam.y) / VH * 100}%`;
    canvas.style.transform = 'scale(9)';
    setTimeout(show, 430);
  }
  function stand() {
    const d = desks[st.open];
    if (!d) return;
    st.open = null;
    d.section.classList.remove('on');
    frame.classList.remove('rw-seated');
    if (d.section.contains(document.activeElement)) document.activeElement.blur();
    requestAnimationFrame(() => { canvas.style.transform = ''; });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') stand(); });
  const sections = [...root.querySelectorAll('[data-desk]')];
  for (const section of sections) {
    const kind = section.dataset.desk, screen = kind === 'physics' ? physicsScreen() : softwareScreen(), back = el('button', 'rw-back', { type: 'button' }, touch ? 'Stand up' : 'Stand up (Esc)');
    back.onclick = stand;
    desks[kind] = { ...screen, section, back };
    /* the links stay reachable by keyboard: tabbing into them opens the desk, tabbing out closes it */
    section.addEventListener('focusin', () => { if (st.open !== kind && !st.going) { stand(); sit(kind, null, true); } });
    section.addEventListener('focusout', e => { if (st.open === kind && e.relatedTarget && !section.contains(e.relatedTarget)) stand(); });
  }

  /* ---------- loop ---------- */
  let last = 0, sum = 0, count = 0;
  const fps = params.has('fps') ? el('p', 'rw-fps') : null;
  function tick(time) {
    requestAnimationFrame(tick);
    const raw = (time - last) / 1000 || 0, dt = Math.min(.05, raw), ease = 1 - Math.exp(-dt * 4);
    last = time;
    if (fps && raw < 1) { sum += raw; count++; if (sum > .6) { fps.textContent = `${Math.round(count / sum)} fps`; sum = count = 0; } }
    if (!still) st.t += dt;
    if (st.open) return desks[st.open].draw(dt);
    for (const k in desks) desks[k].idle();
    cam.x = lerp(cam.x, st.mx === null ? Math.sin(st.t * .32) * 6 : ((st.mx - view.x) / view.w - .5) * 15, ease);
    cam.y = lerp(cam.y, st.my === null ? -1 : clamp(-1.5 + (st.my / VH - .5) * 3, -3, 0), ease);
    if (st.dirty) { st.pal = tod(st.light); ridge.repaint(st.pal); st.dirty = false; }
    ridge.update(dt, st.going || isStop(st.hov));
    if (st.hov) st.hov = ridge.hot.find(h => h.k === st.hov.k) || null;
    render();
  }

  /* ---------- everything is ready: swap the plain page for the scene ---------- */
  ridge.still = still;
  if (still) { ridge.v = 0; ridge.wx = 8; }
  ridge.init();
  const home = sections.map(s => [s, s.nextSibling]), first = sections[0];
  const undo = () => { root.classList.remove('rw-on'); for (const [s, next] of home) root.insertBefore(s, next && next.parentNode === root ? next : root.querySelector('nav')); frame.remove(); };
  try {
    root.insertBefore(frame, first);
    for (const k in desks) {
      const { section, parts, back } = desks[k], title = section.querySelector('h2'), lists = el('div', 'rw-lists', {}, ...[...section.childNodes].filter((n) => n !== title));
      /* only the lists scroll, so the way out never leaves the screen; they fade at the bottom while there is more to read */
      const edge = () => lists.classList.toggle('rw-more', lists.scrollTop + lists.clientHeight < lists.scrollHeight - 4);
      lists.addEventListener('scroll', edge, { passive: true });
      new ResizeObserver(edge).observe(lists);
      section.classList.add('rw-desk');
      section.append(el('div', 'rw-crt', {}, ...parts), el('div', 'rw-menu', {}, title, lists, back));
      stage.append(section);
    }
    if (fps) root.append(fps);
    root.classList.add('rw-on');
    size();
    st.pal = tod(st.light);
    ridge.repaint(st.pal);
    st.dirty = false;
    render();
  } catch (e) { undo(); throw e; }
  new ResizeObserver(size).observe(stage);
  requestAnimationFrame(tick);
  if (params.has('test')) window.ridgeWalk = { st, cam, view, ridge };
}

const mount = document.getElementById('ridge-walk');
if (mount) start(mount);
})();
} catch (e) { console.error('ridge walk: showing the plain page instead', e); }
document.documentElement.classList.remove('rw-wait');
