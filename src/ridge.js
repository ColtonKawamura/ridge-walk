/* ---------- the ridge walk: a looping trail, two stops, and the family ---------- */
function makeRidge() {
  const SPEED = 26, s = { wx: 0, v: SPEED, ph: 0, hot: [], people: {}, mark: null, still: false }; let back, mid, path, objs, fore; const LOOP = 960, GY = 176, X1 = 250, X2 = 730, CVX = 540;
  const shelter = (c1, c2, clock) => { const c = mk(96, 100), g = c.g; for (const x of [8, 82]) { box(g, x, 30, 5, 70, '#8a5f42'); box(g, x, 30, 1, 70, '#c08a58'); box(g, x + 4, 30, 1, 70, '#4a2f24'); } for (let j = 0; j < 26; j++) { const w = 10 + j * 1.46; box(g, 48 - w, 4 + j, w * 2, 1, '#24142e'); box(g, 49 - w, 4 + j, w * 2 - 2, 1, j % 5 === 4 ? c2 : c1); if (j % 5 < 4) for (let i = -w + 3 + ((j / 5) & 1) * 4; i < w - 2; i += 8) box(g, 48 + i, 4 + j, 1, 1, c2); } box(g, 0, 30, 96, 3, '#b98552'); box(g, 0, 32, 96, 1, '#5e3c2c'); if (clock) { box(g, 76, 33, 3, 4, '#c9a04e'); box(g, 77, 33, 1, 3, '#2a2140'); for (let y = 37; y <= 46; y++) for (let x = 72; x <= 82; x++) { const d = Math.hypot(x - 77.5, y - 41.5); if (d <= 4.0) box(g, x, y, 1, 1, d > 3.2 ? '#2a2140' : d > 2.4 ? '#c9a04e' : '#f4ecd4'); } box(g, 77, 39, 1, 3, '#2a2140'); box(g, 78, 41, 2, 1, '#2a2140'); } line(g, 12, 44, 22, 33, '#8a5f42', 2); line(g, 82, 44, 72, 33, '#8a5f42', 2); return c; };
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
    objs = []; const add = (x, y, cv, b = 0, bench = false) => objs.push({ x, y, cv, b, bench }); r = rng(8); const post = mk(34, 20), g = post.g; for (const x of [2, 28]) { box(g, x, 0, 4, 20, '#8a5f42'); box(g, x, 0, 1, 20, '#c08a58'); box(g, x + 3, 0, 1, 20, '#4a2f24'); } for (const yy of [4, 11]) { box(g, 0, yy, 34, 3, '#a8744c'); box(g, 0, yy, 34, 1, '#dca874'); box(g, 0, yy + 2, 34, 1, '#5e3c2c'); }
    for (let x = 0; x < LOOP; x += 33) if (!((x > X1 - 40 && x < X1 + 80) || (x > X2 - 40 && x < X2 + 80))) add(x, 156, post);
    const big = (x, sd) => { const c = mk(100, 176); trunk(c.g, 50, 58, 168, 8, 15, 4); trunk(c.g, 50, 162, 171, 15, 25); line(c.g, 52, 84, 76, 60, '#53372a', 3); tufts(c.g, 34, 68, 174, sd, ['#1d5a38', '#3c8a44', '#7fc05a']); c.g.drawImage(crown(98, 84, 32, sd), 1, 0); add(x, -8, c); }; big(20, 401); big(470, 402); big(600, 403); big(880, 404);
    add(X1 - 14, 72, shelter('#a8503f', '#7c3630'), 0, true); add(X2 - 14, 72, shelter('#4a5178', '#2b2f48', true), 0, true);
    add(CVX, 125, trailSign());
    fore = mk(960, 60); r = rng(77); for (let i = 0; i < 14; i++) { const w = 60 + r() * 50, h = 24 + r() * 18; const b = blobs(Math.round(w), Math.round(h), [{ x: w * .25, y: h * .7, r: h * .55 }, { x: w * .55, y: h * .6, r: h * .6, z: 3 }, { x: w * .8, y: h * .75, r: h * .45, z: 2 }], ['#0b2230', '#10323a', '#174440', '#22583f'].map(hex), 500 + i); fore.g.drawImage(b, Math.round(i * 68 + r() * 26) % 860, Math.round(60 - h * .7)); }
    s.sP = signBoard('PHYSICS'); s.sS = signBoard('SOFTWARE');
  };
  s.repaint = p => back.repaint(p);
  /* the layers the desk view redraws, so it shows the same spot on the trail */
  s.scenery = () => ({ mid, path, objs });
  /* the family strolls on, and waits while a visitor points at a stop */
  s.update = (dt, wait) => { s.v = lerp(s.v, wait || s.still ? 0 : SPEED, 1 - Math.exp(-dt * 3)); s.wx += s.v * dt; s.ph += dt * 7.4 * (s.v / SPEED); };
  const at = x => mod(x - s.wx + 260, LOOP) - 260;
  s.sky = (cam, t, p) => { cam.wx = s.wx; back.draw(cam, t, p); };
  s.draw = (cam, t) => {
    /* on a phone the family walks closer together */ const tight = clamp((300 - view.w) / 140, 0, 1);
    for (let X = -mod(s.wx * .55, 960); X < VW + 20; X += 960) put(mid, X, 92); for (let X = -mod(s.wx, 960); X < VW + 20; X += 960) put(path, X, 152);
    for (const o of objs) { const X = at(o.x); if (X > -120 && X < VW + 20) put(o.cv, X, o.y); }
    const a = at(X1), b = at(X2); if (a > -90 && a < VW + 20) { desk('physics', a, 172, t); put(s.sP, a + 7, 106); } if (b > -90 && b < VW + 20) { desk('software', b, 172, t); put(s.sS, b + 4, 106); }
    const cv = at(CVX);
    s.hot = [{ k: 'physics', x: a - 12, y: 74, w: 92, h: 100, mx: a + 19, my: 136 }, { k: 'software', x: b - 12, y: 74, w: 92, h: 100, mx: b + 20, my: 138 }, { k: 'cv', x: cv - 3, y: 122, w: 36, h: 52, mx: cv + 15, my: 140 }, { k: 'family', x: lerp(88, 104, tight), y: 134, w: lerp(130, 94, tight), h: 56 }].filter(h => h.x + h.w > view.x + 34 && h.x < view.x + view.w - 34);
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
