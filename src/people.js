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
