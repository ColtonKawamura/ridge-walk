/* ---------- the desks up close ----------
   Sitting down at a bench opens a pixel-art room built around that desk. Visitors point at the
   things on it: the folder of papers opens the projects page, the notebook opens the blog posts
   page, the octocat figure opens GitHub on both desks, and the framed diploma on the physics desk
   opens Google Scholar. The monitor in the middle is lit by the same day or night as the ridge. */

/* a figure from a mask: body, a lighter top-left rim, a darker bottom-right, a dark outline around */
function maskArt(w, h, inside, c) {
  return paint(mk(w, h), (x, y) => {
    if (inside(x, y)) return hex(!inside(x - 1, y - 1) ? c.hi : !inside(x + 1, y + 1) ? c.lo : c.body);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inside(x + dx, y + dy)) return hex(c.line);
    return null;
  });
}
/* the octocat, a little figure on both desks: GitHub */
function offOcto() {
  const inside = (x, y) => {
    const xc = x + .5, yc = y + .5, head = Math.hypot(xc - 10, yc - 9.6) < 6.2;
    const ear = yc >= 2 && yc <= 9 && (Math.abs(xc - 4.4) < (yc - 1.4) * .58 || Math.abs(xc - 15.6) < (yc - 1.4) * .58);
    let leg = false;
    if (yc >= 16 && yc <= 27.5) for (let k = 0; k < 5; k++) if (Math.abs(xc - (2.3 + k * 3.85 + Math.sin((yc - 16) * .72 + k * 1.5) * 1.45)) < 1.1) leg = true;
    return head || ear || leg || (yc >= 13.5 && yc <= 17 && Math.abs(xc - 10) < 6.4);
  };
  const c = maskArt(20, 28, inside, { hi: '#8d7ab5', body: '#4b3868', lo: '#2c1e44', line: '#12091f' });
  box(c.g, 6, 8, 2, 2, '#f4efff'); box(c.g, 12, 8, 2, 2, '#f4efff');
  return c;
}
/* manila folder with a couple of papers: the projects */
function offFolder() {
  const c = mk(46, 36), g = c.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col);
  L(9, 1, 30, 24, '#efe9d8'); L(9, 1, 30, 1, '#fffdf4'); L(9, 22, 30, 2, '#cdc6b2');
  for (let i = 0; i < 3; i++) L(12, 5 + i * 4, i === 1 ? 22 : 15, 1, '#b3b8c8');
  L(30, 5, 7, 9, '#dde3ef'); L(31, 7, 5, 2, '#b9c5dc'); L(31, 10, 3, 2, '#b9c5dc');
  L(5, 4, 31, 25, '#faf6ea'); L(5, 4, 31, 1, '#fffef8'); L(5, 27, 31, 2, '#d6cfba');
  L(0, 11, 46, 25, '#e6b460'); L(0, 11, 46, 1, '#f8d995'); L(0, 33, 46, 3, '#b6813e'); L(44, 12, 2, 22, '#c9964c');
  L(3, 7, 20, 5, '#e6b460'); L(3, 7, 20, 1, '#f8d995'); L(22, 8, 2, 4, '#c9964c');
  L(12, 17, 22, 11, '#fbf6e6'); L(12, 17, 22, 1, '#ffffff'); L(12, 27, 22, 1, '#cfc7ae');
  L(15, 20, 16, 1, '#5c5a70'); L(15, 23, 11, 1, '#8a889e'); L(15, 25, 13, 1, '#8a889e');
  L(17, 2, 1, 6, '#9aa3b5'); L(18, 1, 3, 1, '#c8d0e0'); L(21, 2, 1, 6, '#9aa3b5');
  return c;
}
/* open notebook and pencil: the blog posts */
function offNotebook(cover, coverHi) {
  const c = mk(44, 24), g = c.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col);
  L(1, 3, 42, 20, cover); L(1, 3, 42, 1, coverHi); L(1, 21, 42, 2, '#1b1626');
  L(3, 2, 18, 18, '#fbf7e8'); L(23, 2, 18, 18, '#f7f2e0'); L(21, 2, 2, 18, '#a9997f');
  for (let i = 0; i < 4; i++) { L(5, 8 + i * 3, 14, 1, '#c3c9d8'); L(25, 8 + i * 3, 14, 1, '#c3c9d8'); }
  L(5, 5, 8, 2, '#43435c'); L(25, 5, 12, 2, '#43435c');
  L(27, 12, 1, 8, '#9aa0b5'); L(27, 19, 11, 1, '#9aa0b5'); L(29, 16, 2, 3, '#e07a5f'); L(32, 14, 2, 5, '#5b9bf0'); L(35, 15, 2, 4, '#33d29a');
  line(g, 22, 21, 40, 19, '#f2c94c', 2); L(40, 19, 2, 2, '#e8746a'); L(22, 21, 2, 1, '#3a2c20');
  return c;
}
/* old beige computer on both desks; c = [hi, body, shadow, dark, line] */
function offCRT(c) {
  const cv = mk(58, 64), g = cv.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col);
  L(22, 52, 14, 6, c[2]); L(22, 52, 14, 1, c[1]); L(15, 58, 28, 5, c[3]); L(15, 58, 28, 1, c[2]); L(15, 62, 28, 1, c[4]);
  L(1, 1, 56, 52, c[4]); L(2, 2, 54, 49, c[1]); L(2, 2, 54, 2, c[0]); L(2, 2, 2, 49, c[0]);
  L(54, 4, 2, 47, c[2]); L(4, 50, 52, 1, c[2]); L(2, 49, 2, 2, c[2]);
  L(5, 5, 48, 40, c[4]); L(6, 6, 46, 38, c[3]); L(7, 7, 44, 36, '#06222c');
  L(8, 46, 12, 3, c[3]); L(8, 46, 12, 1, c[2]); L(24, 47, 2, 2, c[3]); L(28, 47, 2, 2, c[3]); L(46, 46, 3, 2, '#6cf08c'); L(52, 46, 2, 2, c[2]);
  return cv;
}
/* the physics monitor: a damped wave crossing a bed of grains */
function screenPhysicsClose(x, y, t) {
  R(x, y, 44, 36, '#06222c');
  for (let r0 = 0; r0 < 7; r0++) for (let c0 = 0; c0 < 10; c0++) {
    const dx = 5 + c0 * 3.9 + (r0 & 1) * 1.6 + h2(c0, r0, 3) * .6, dy = 4 + r0 * 4.3 + h2(c0, r0, 4) * .5;
    const u = Math.sin(t * 5.2 - dx * .42) * Math.exp(-dx * .06), s = h2(c0, r0, 5) > .5 ? 2.2 : 1.8;
    const X = clamp(dx + u * 2.2, 2, 44 - s - 2);
    R(x + X, y + dy, s, s, u > .45 ? '#eafff4' : u > .05 ? '#7df5c4' : u > -.4 ? '#2fb89c' : '#1c7f86');
  }
  G.globalAlpha = .1; R(x + 4, y + 4, 16, 1, '#ffffff'); R(x + 4, y + 5, 3, 2, '#ffffff'); G.globalAlpha = 1;
}
/* the software monitor: the lun board, a card moving across as a task closes */
function screenSoftwareClose(x, y, t) {
  const CC = ['#5b9bf0', '#f7bd3a', '#b98cf5', '#33d29a'];
  R(x, y, 44, 36, '#0b0f20'); R(x, y, 44, 4, '#1a2140'); R(x + 1, y + 1, 2, 2, '#8a6cf7'); R(x + 40, y + 1, 2, 2, mod(t, 2) < 1 ? '#33d29a' : '#1c6f58');
  for (let k = 0; k < 4; k++) {
    const cx = x + 1 + k * 10.7;
    R(cx, y + 5, 9.6, 22, '#121834'); R(cx, y + 5, 9.6, 1.2, CC[k]);
    for (let i = 0; i < 3; i++) if (!(k === 2 && i === 0) && !(k === 0 && i === 2)) R(cx + 1, y + 8 + i * 3.4, 7.6, 2.2, '#39467e');
  }
  const cyc = t / 4.4, f = cyc - Math.floor(cyc), mv = ss(.5, .78, f);
  R(x + 1 + 2 * 10.7 + 1 + mv * 10.7, y + 8 - Math.sin(mv * Math.PI) * 2.4, 7.6, 2.2, mv > .45 ? CC[3] : CC[2]);
  R(x, y + 28, 44, 8, '#05070f');
  const typed = Math.floor(clamp(f / .45, 0, 1) * 11);
  for (let i = 0; i < typed; i++) R(x + 2 + i * 3.3, y + 31, 2, 2, '#8be28b');
  if (mod(t, .9) < .55) R(x + 2 + typed * 3.3, y + 31, 2, 2, '#c9ffd0');
}
/* the physics desk's framed diploma, plate reading SCHOLAR: Google Scholar */
function offScholar() {
  const c = mk(46, 52), g = c.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col);
  L(0, 0, 46, 40, '#2b1a10'); L(1, 1, 44, 38, '#8a5a30'); L(1, 1, 44, 2, '#c08a4a'); L(1, 1, 2, 38, '#b07c44'); L(43, 3, 2, 36, '#5a3820'); L(2, 37, 42, 2, '#5a3820');
  L(5, 5, 36, 30, '#2b1a10'); L(6, 6, 34, 28, '#f4ecd4'); L(6, 6, 34, 1, '#fffaf0'); L(6, 31, 34, 2, '#d6c9a4');
  for (let i = 0; i < 3; i++) L(10, 22 + i * 3, i === 2 ? 14 : 22, 1, '#b6ab8c');
  for (const [y, w] of [[8, 3], [9, 7], [10, 11], [11, 15], [12, 19], [13, 15], [14, 11], [15, 7]]) L(23 - (w >> 1), y, w, 1, '#2a2140');
  L(18, 15, 10, 4, '#2a2140'); L(19, 15, 2, 4, '#4a3d6a');
  L(14, 12, 1, 9, '#c9a04e'); L(13, 20, 3, 2, '#c9a04e');
  L(1, 41, 44, 10, '#5a3d14'); L(2, 42, 42, 8, '#c9a04e'); L(2, 42, 42, 1, '#f0d58a'); L(2, 49, 42, 1, '#8f6e2a');
  g.drawImage(text('SCHOLAR', '#2c1c08'), 1, 42);
  return c;
}
/* a wall clock for the software desk */
function offClock() {
  const c = mk(26, 26), g = c.g;
  paint(c, (x, y) => { const d = Math.hypot(x - 12.5, y - 12.5); return d > 12.4 ? null : hex(d > 10.8 ? '#2a2140' : d > 9.6 ? '#c9a04e' : '#f4ecd4'); });
  for (const [x, y] of [[12, 3], [12, 21], [3, 12], [21, 12]]) box(g, x, y, 1, 2, '#2a2140');
  line(g, 12, 12, 12, 6, '#2a2140', 2); line(g, 12, 12, 17, 14, '#2a2140', 2); box(g, 11, 11, 3, 3, '#b04a3a');
  return c;
}
/* a rubber duck, software desk only */
function offDuck() {
  const c = mk(14, 11), g = c.g;
  box(g, 2, 5, 9, 4, '#ffd54a'); box(g, 1, 4, 3, 2, '#ffd54a'); box(g, 3, 9, 8, 1, '#d9a52e'); box(g, 8, 1, 4, 4, '#ffe066'); box(g, 12, 3, 2, 1, '#f08a2a'); box(g, 10, 2, 1, 1, '#2a1a10'); box(g, 8, 1, 1, 2, '#fff2a8');
  return c;
}
/* a mug, steaming */
function offMug(c) {
  const cv = mk(14, 15), g = cv.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col);
  L(1, 4, 10, 10, c[1]); L(2, 4, 2, 10, c[0]); L(9, 5, 2, 9, c[2]); L(1, 4, 10, 1, c[0]); L(2, 13, 8, 1, c[3]);
  L(11, 6, 2, 5, c[2]); L(13, 7, 1, 3, c[1]);
  return cv;
}
/* a desk lamp that comes on at night */
function offLamp(col) {
  const cv = mk(36, 86), g = cv.g;
  box(g, 13, 80, 21, 5, col[1]); box(g, 13, 80, 21, 1, col[0]); box(g, 14, 84, 19, 1, col[2]);
  box(g, 27, 26, 3, 56, col[2]); box(g, 27, 26, 1, 56, col[0]);
  line(g, 28, 26, 15, 12, col[2], 2); line(g, 28, 26, 15, 12, col[0], 1);
  for (let y = 8; y <= 24; y++) { const half = 2 + (y - 8) * .68; box(g, 15 - half, y, half * 2, 1, y < 11 ? col[0] : col[1]); box(g, 15 - half, y, 2, 1, col[0]); box(g, 15 + half - 2, y, 2, 1, col[2]); }
  box(g, 8, 24, 14, 2, '#ffe9a8'); box(g, 10, 25, 10, 1, '#fff6d6');
  return cv;
}
/* a keyboard: c = [key, body, shadow] */
function offKbd(c, accent) {
  const cv = mk(46, 14), g = cv.g, L = (x, y, w, h, col) => box(g, x, y, w, h, col);
  L(0, 1, 46, 12, c[1]); L(0, 1, 46, 1, c[0]); L(0, 12, 46, 1, c[2]); L(0, 1, 1, 12, c[0]); L(45, 2, 1, 10, c[2]);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) L(2 + k * 4, 3 + r * 4, 3, 3, k === 0 && r === 1 ? accent : c[0]);
  L(2, 11, 3, 1, c[2]); L(41, 11, 3, 1, c[2]);
  return cv;
}

/* ---------- the room behind each desk ----------
   Two wide windows look out on the same mountains as the walk: the walk's own Backdrop (world.js), with the
   same ridges, clouds, stars, sun and moon by time of day, fitted to the windows. A wall post between them
   carries the physics desk's diploma (and the software desk's clock). */
const OWIN = [[14, 194], [260, 370]], OWY = 6, OWH = 94;
let OFFVIEW;
function officeView() {
  if (OFFVIEW) return OFFVIEW;
  const rl = (y, amp, f, seed, par, x = {}) => ({ y, amp, f, seed, par, loop: 960, ...x });
  OFFVIEW = new Backdrop({
    hor: OWH, sun: .78, moon: .76, seed: 35,
    clouds: [{ x: 30, y: 6, w: 96, h: 28, v: 2.4, p: .05 }, { x: 190, y: 18, w: 62, h: 18, v: 1.6, p: .04 }, { x: 310, y: 2, w: 104, h: 32, v: 3, p: .07 }],
    ridges: [rl(22, 26, .009, 4, .03, { h: 78 }), rl(31, 25, .012, 14, .07, { h: 74 }), rl(41, 23, .016, 24, .13, { h: 66 }), rl(52, 19, .02, 33, .22, { h: 58, haze: .4 }), rl(63, 13, .028, 43, .36, { h: 44, trees: 4, haze: .25 })]
  });
  return OFFVIEW;
}
function offRoom(kind) {
  const P = kind === 'physics'
    ? { wa: hex('#5b7f73'), wb: hex('#43635b'), ws: hex('#72998c'), fa: hex('#77615a'), fb: hex('#58463f') }
    : { wa: hex('#4d5985'), wb: hex('#394369'), ws: hex('#61719f'), fa: hex('#3c4668'), fb: hex('#2a3350') };
  const c = mk(384, 216), g = c.g, FL = 152, fr = ['#fff6df', '#e3d6b4', '#b5a47e', '#3a2f20'];
  paint(c, (x, y) => {
    if (OWIN.some(([a, b]) => x >= a && x < b && y >= OWY && y < OWY + OWH)) return null;
    if (y < FL) {
      const v = clamp(y / 150 * .85 + (bay(x, y) - .5) * .16, 0, 1);
      let col = mix(P.wa, P.wb, v);
      const off = x % 14; if (off === 0) col = mix(col, P.ws, .55); else if (off === 1) col = mix(col, P.ws, .25);
      return col;
    }
    return mix(P.fa, P.fb, clamp((y - FL) / 64 + (bay(x, y) - .5) * .15, 0, 1));
  });
  /* frame bands around each pane, muntins, and a sill on the back edge of the desk; the glass stays clear */
  for (const [a, b] of OWIN) {
    const ox = a - 5, oy = OWY - 5, ow = b - a + 10, oh = OWH + 10, mx = (a + b) >> 1, my = OWY + (OWH >> 1);
    box(g, ox - 1, oy - 1, ow + 2, 1, fr[3]); box(g, ox - 1, oy + oh, ow + 2, 1, fr[3]); box(g, ox - 1, oy, 1, oh, fr[3]); box(g, ox + ow, oy, 1, oh, fr[3]);
    box(g, ox, oy, ow, 5, fr[1]); box(g, ox, oy, ow, 2, fr[0]);
    box(g, ox, OWY + OWH, ow, 5, fr[1]); box(g, ox, OWY + OWH + 3, ow, 2, fr[2]);
    box(g, ox, oy + 5, 5, oh - 10, fr[1]); box(g, ox, oy + 5, 2, oh - 10, fr[0]);
    box(g, b, oy + 5, 5, oh - 10, fr[1]); box(g, b + 3, oy + 5, 2, oh - 10, fr[2]);
    box(g, mx - 1, OWY, 3, OWH, fr[1]); box(g, mx - 1, OWY, 1, OWH, fr[0]); box(g, mx + 1, OWY, 1, OWH, fr[2]);
    box(g, a, my - 1, b - a, 3, fr[1]); box(g, a, my - 1, b - a, 1, fr[0]); box(g, a, my + 1, b - a, 1, fr[2]);
    box(g, a - 9, OWY + OWH + 4, b - a + 18, 4, fr[1]); box(g, a - 9, OWY + OWH + 4, b - a + 18, 1, fr[0]); box(g, a - 9, OWY + OWH + 7, b - a + 18, 2, fr[2]);
  }
  return c;
}
/* the desk: a surface seen slightly from above, with a front lip, apron and legs */
function offDesk(kind) {
  const c = mk(384, 216), g = c.g;
  const W = kind === 'physics'
    ? { hi: hex('#f6c886'), lt: hex('#dba25e'), md: hex('#b67c46'), dk: hex('#8a5630'), seam: 22, noise: .07, lipHi: '#f6c886', lipMd: '#c78d52', apron: '#8a5630', apronD: '#5e3a21', leg: '#7a4c2a', legD: '#3a2114' }
    : { hi: hex('#cdd7ee'), lt: hex('#a3aecb'), md: hex('#7c88a3'), dk: hex('#566078'), seam: 0, noise: .5, lipHi: '#cdd7ee', lipMd: '#8f9bb8', apron: '#5a647f', apronD: '#333b52', leg: '#4a536b', legD: '#1c2238' };
  const BY = 110, FY = 176;
  paint(c, (x, y) => {
    if (y < BY || y > FY) return null;
    const t = (y - BY) / (FY - BY), xl = lerp(112, 56, t), xr = lerp(272, 328, t);
    if (x < xl || x >= xr) return null;
    const n = vn(x * W.noise + y * .33, kind === 'physics' ? 12 : 7) * .6 + vn(x * .21, kind === 'physics' ? 15 : 9) * .4;
    let col = mix(W.md, W.lt, clamp(n * 1.15 - .08, 0, 1));
    col = mix(col, W.hi, clamp((y - BY) / (FY - BY) * .3 - .12, 0, .32));
    if (W.seam && (y - BY) % W.seam === 0) col = mix(col, W.dk, .55);
    col = mix(col, W.dk, lerp(.04, .44, clamp((x - xl) / (xr - xl), 0, 1)));
    if (y < BY + 3) col = mix(col, W.dk, (BY + 3 - y) / 3 * .4);
    return col;
  });
  box(g, 56, FY, 272, 3, W.lipHi); box(g, 56, FY + 3, 272, 5, W.lipMd); box(g, 55, FY + 7, 274, 1, W.apronD);
  box(g, 58, FY + 8, 268, 13, W.apron); box(g, 58, FY + 8, 268, 1, W.lipMd); box(g, 58, FY + 20, 268, 1, W.apronD);
  for (const x of [110, 190, 270]) box(g, x, FY + 9, 1, 11, W.apronD);
  box(g, 54, FY + 21, 16, 19, W.leg); box(g, 54, FY + 21, 2, 19, W.lipMd); box(g, 68, FY + 21, 2, 19, W.legD); box(g, 54, FY + 39, 16, 1, W.legD);
  box(g, 314, FY + 21, 16, 19, W.leg); box(g, 314, FY + 21, 2, 19, W.lipMd); box(g, 328, FY + 21, 2, 19, W.legD); box(g, 314, FY + 39, 16, 1, W.legD);
  g.globalAlpha = .3; box(g, 70, FY + 21, 244, 5, '#000000'); g.globalAlpha = 1;
  return c;
}

/* everything static, built once */
let OFFCACHE;
function officeArt() {
  if (OFFCACHE) return OFFCACHE;
  OFFCACHE = {
    physics: {
      room: offRoom('physics'), desk: offDesk('physics'), folder: offFolder(), notebook: offNotebook('#2f7f86', '#5fb3b6'),
      crt: offCRT(['#f6f0dc', '#d9d1ba', '#a69c84', '#6e6654', '#2a2418']), octo: offOcto(), scholar: offScholar(),
      mug: offMug(['#f08a72', '#d8584a', '#a83e3a', '#5e2320']), kbd: offKbd(['#f7f1de', '#d1c9b2', '#8f8672'], '#d8584a'),
      lamp: offLamp(['#a8a3c9', '#3d3758', '#6e6990'])
    },
    software: {
      room: offRoom('software'), desk: offDesk('software'), folder: offFolder(), notebook: offNotebook('#5a4ab8', '#8a7ce0'),
      crt: offCRT(['#4e5882', '#363e63', '#232a48', '#161b33', '#0a0d1c']), octo: offOcto(), clock: offClock(), duck: offDuck(),
      mug: offMug(['#7fb4f0', '#3f7fd0', '#2a5ea8', '#173060']), kbd: offKbd(['#39446e', '#232a4a', '#12162c'], '#33d29a'),
      lamp: offLamp(['#a8a3c9', '#3d3758', '#6e6990'])
    }
  };
  return OFFCACHE;
}

function makeOffice(kind) {
  const A = officeArt()[kind], phys = kind === 'physics';
  /* what can be pointed at, in art pixels */
  const hot = [
    { k: 'projects', x: 133, y: 100, w: 46, h: 36 },
    { k: 'posts', x: 207, y: 150, w: 44, h: 24 },
    { k: 'github', x: 133, y: 145, w: 20, h: 28 },
    ...(phys ? [{ k: 'scholar', x: 204, y: 10, w: 46, h: 52 }] : [])
  ];
  /* the screen sits at (190, 77), 44 x 36 art pixels */
  const SX = 190, SY = 77;
  return {
    hot,
    hit: (x, y) => hot.find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null,
    /* the view through the windows: drawn on the sky layer, before the room, so the room's light never dims it */
    sky(t, p, cam) {
      const back = officeView();
      if (back.pal !== p) { back.repaint(p); back.pal = p; }
      G.save();
      G.beginPath();
      for (const [a, b] of OWIN) G.rect(a * S, OWY * S, (b - a) * S, OWH * S);
      G.clip();
      G.translate(OWIN[0][0] * S, OWY * S);
      put(back.sky, 0, 0);
      if (p.star > .02) for (const st of back.stars) { const a = p.star * (.35 + .65 * st.b) * (.7 + .3 * Math.sin(t * (1 + st.b * 2) + st.p)); G.globalAlpha = clamp(a, 0, 1); const X = mod(st.x - cam.x * .02, VW); R(X, st.y, 1, 1, '#eaf0ff'); if (st.big) { G.globalAlpha = clamp(a * .4, 0, 1); R(X - 1, st.y, 3, 1, '#bcd0ff'); R(X, st.y - 1, 1, 3, '#bcd0ff'); } } G.globalAlpha = 1;
      /* the sun and moon keep to the left window, where they stay in view on a phone too */
      const sx = 136, sy = lerp(24, 86, ss(0, .62, p.t)) + (p.t > .6 ? (p.t - .6) * 160 : 0);
      if (p.t < .72) { G.globalCompositeOperation = 'lighter'; halo(G, '#ffcf80', sx, sy, 62, .34); halo(G, '#fff0c0', sx, sy, 20, .4); G.globalCompositeOperation = 'source-over'; R(sx - 7, sy - 4, 14, 8, css(p.sun)); R(sx - 4, sy - 7, 8, 14, css(p.sun)); R(sx - 6, sy - 6, 12, 12, css(p.sun)); }
      const mk1 = ss(.6, .98, p.t); if (mk1 > 0) { const my = lerp(OWH * .8, 20, mk1), mx = 162; G.globalCompositeOperation = 'lighter'; halo(G, '#8fb0ff', mx, my, 46, .38 * mk1); G.globalCompositeOperation = 'source-over'; put(MOON, mx - 9, my - 9); }
      for (const c of back.clouds) put(c.cv, mod(c.x + t * c.v - cam.x * c.p + c.w, VW + c.w * 1.4) - c.w * 1.2, c.y - cam.y * c.p);
      for (const r of back.rl) for (let X = -mod(cam.wx * r.par + cam.x * r.par, r.loop); X < VW; X += r.loop) put(r.cv, X, r.y - cam.y * r.par);
      G.restore();
    },
    draw(t, p, still) {
      put(A.room, 0, 0);
      put(A.desk, 0, 0);
      shadow(156, 136, 27, 4, .24); shadow(212, 134, 30, 4, .26); shadow(247, 136, 9, 3, .22); shadow(268, 136, 15, 4, .24);
      shadow(143, 173, 13, 4, .24); shadow(180, 171, 26, 4, .22); shadow(229, 175, 25, 4, .24);
      if (phys) put(A.scholar, 204, 10); else { put(A.clock, 216, 14); }
      put(A.folder, 133, 100);
      put(A.crt, 183, 70);
      if (phys) screenPhysicsClose(SX, SY, t); else screenSoftwareClose(SX, SY, t);
      if (!phys) put(A.duck, 201, 59);
      put(A.mug, 240, 121);
      steam(247, 124, t, still);
      put(A.lamp, 250, 50);
      put(A.octo, 133, 145);
      put(A.kbd, 157, 157);
      put(A.notebook, 207, 150);
    },
    lights(t, p) {
      const k = p.art, c1 = phys ? '#5fe8c0' : '#7f9cff', c2 = phys ? '#d8fff0' : '#dfe6ff';
      const o = [{ x: 212, y: 94, r: 104, c: c1, i: .40 + .5 * k }, { x: 212, y: 94, r: 40, c: c2, i: .28 + .45 * k }];
      /* the lamp comes on as the evening draws in; the window gives some light of its own */
      if (k > .02) o.push({ x: 265, y: 75, r: 168, c: '#ffcf8a', i: 1.05 * k, g: .3 }, { x: 265, y: 75, r: 44, c: '#fff0c0', i: .85 * k });
      o.push({ x: 104, y: 52, r: 150, c: p.t < .5 ? '#ffedc4' : '#8fb0ff', i: .18 + .16 * k }, { x: 315, y: 52, r: 110, c: p.t < .5 ? '#ffedc4' : '#8fb0ff', i: .16 + .14 * k });
      return o;
    }
  };
}
/* steam curling up from the mug */
function steam(x, y, t, still) {
  const tt = still ? 1 : t;
  G.globalAlpha = .3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { const yy = y - 2 - j * 1.7, xx = x + (i - 1) * 3.2 + Math.sin(tt * 1.8 + j * .7 + i * 1.9) * 1.5; R(xx, yy, 1.2, 1.4, i === 1 ? '#ffffff' : '#dfe8f5'); }
  G.globalAlpha = 1;
}
