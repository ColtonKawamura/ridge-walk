/* ---------- the page ----------
   Everything a visitor can read or click is ordinary HTML: a heading, one <section data-desk="..."> per desk, a <nav>.
   This file puts the scene on top. Clicking a bench on the ridge opens the pixel-art desk room (src/office.js);
   pointing at a thing in the room and clicking it opens that desk's page, made from the section below it.
   If anything fails, here or while the files above load, the plain page is what stays (build.mjs adds that guard). */
const STOPS = ['physics', 'software', 'cv'];
const CAPTIONS = {
  physics: ['PHYSICS DESK', ['Sound in wet sand, jammed grains,', 'and a trampoline made of paper.'], 'CLICK TO SIT DOWN'],
  software: ['SOFTWARE DESK', ["lun, Who's still in?, and the", 'tools I build around them.'], 'CLICK TO SIT DOWN'],
  family: ['FAMILY', ['Father of three amazing kids and', 'proud husband of a wonderful wife.'], ''],
  cv: ['CURRICULUM VITAE', ['Experience, education and skills.', 'Opens in a new tab.'], 'CLICK TO OPEN']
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
  const offices = { physics: makeOffice('physics'), software: makeOffice('software') };
  /* st.open: the desk we are at (null on the ridge). st.page: the list open over the desk (null = looking at the room). */
  const st = { t: 0, light: 0, pal: null, hov: null, hovT: 0, mx: null, my: null, going: false, open: null, page: null, dirty: true };
  const atDesk = () => !!st.open && !st.page;

  canvas.className = 'rw-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Pixel art: a family walks a mountain ridge, past a physics desk and a software desk under wooden shelters and a CV trail sign');
  const range = el('input', 'rw-light', { type: 'range', min: 0, max: 100, 'aria-label': 'Time of day' }), word = el('span', 'rw-word');
  const sun = icon('#ffd95a', (x, y) => x * x + y * y < 12 || (Math.abs(x) === 5 && y === 0) || (Math.abs(y) === 5 && x === 0) || (Math.abs(x) === 4 && Math.abs(y) === 4));
  const moon = icon('#e6ecff', (x, y) => x * x + y * y < 23 && (x - 2.4) ** 2 + (y + 1.6) ** 2 > 15);
  const stage = el('div', 'rw-stage', {}, canvas), hikeBtn = el('button', 'rw-hike', { type: 'button' }, touch ? 'Back to hike' : 'Back to hike (Esc)'), hint = el('p', 'rw-hint', {}, 'Point at something on the desk');
  const frame = el('div', 'rw-frame', {}, stage, el('div', 'rw-bar', {}, sun, range, moon, word));

  /* ---------- light: starts at the visitor's own time, then it is theirs to play with ---------- */
  const setLight = (v, name) => { st.light = v; st.dirty = true; word.textContent = name; range.setAttribute('aria-valuetext', name === 'Now' ? `Now, ${lightName(v).toLowerCase()}` : name); };
  const now = new Date(), asked = parseFloat(params.get('light'));
  if (asked >= 0 && asked <= 100) setLight(asked / 100, lightName(asked / 100)); else setLight(lightAt(now.getHours() + now.getMinutes() / 60), 'Now');
  range.value = Math.round(st.light * 100);
  range.oninput = () => setLight(range.value / 100, lightName(range.value / 100));

  /* the links that open in a new tab come from the page's own plain links (its nav row), with the addresses as fallbacks */
  const nav = root.querySelector('nav'), navLink = re => { const a = nav && [...nav.querySelectorAll('a')].find(a => re.test(a.href)); return a ? a.href : null; };
  const LINKS = { github: navLink(/github\.com/) || 'https://github.com/ColtonKawamura', scholar: navLink(/scholar\.google\.com/) || 'https://scholar.google.com/citations?user=MWmZoaAAAAAJ', cv: navLink(/\/cv\/?$/) || '/cv/' };

  /* ---------- drawing ---------- */
  function size() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    view.w = clamp(Math.round(VH * r.width / r.height), 120, VW);
    /* the ridge frames the family, the desk room frames the desk */
    view.x = st.open ? clamp(Math.round(192 - view.w / 2), 0, VW - view.w) : clamp(Math.round(148 - view.w * .46), 0, VW - view.w);
    S = clamp(Math.ceil(r.height * (window.devicePixelRatio || 1) / VH - .15), 2, touch ? 4 : 6);
    const w = view.w * S, h = VH * S;
    if (canvas.width === w && canvas.height === h) return;
    for (const c of [canvas, fg, lm]) { c.width = w; c.height = h; c.g.imageSmoothingEnabled = false; }
    /* resizing clears a canvas: draw again at once, or it shows blank for a frame */
    if (st.pal && !st.page) render();
  }
  function glowAll(g, list, bloom) {
    g.setTransform(1, 0, 0, 1, -dp(view.x), 0);
    for (const l of list) { const i = bloom ? l.i * (l.g === undefined ? .22 : l.g) : l.i; if (i > .004) halo(g, l.c, l.x - cam.x, l.y - cam.y, bloom ? l.r * .9 : l.r, i); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function render() {
    const { t, pal: p } = st, W = canvas.width, H = canvas.height, f = fg.g, m = lm.g, desk = atDesk(), lights = desk ? offices[st.open].lights(t, p) : ridge.lights(t, p);
    G = main;
    base();
    ridge.sky(cam, t, p);
    /* everything light falls on gets its own layer, is multiplied by the light, then glows a little */
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, W, H);
    G = f;
    if (desk) { base(); offices[st.open].draw(t, p, still, ridge); }
    else { base(-cam.x, -cam.y); ridge.mark = st.hov ? st.hov.k : null; ridge.draw(cam, t); }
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
    if (desk) { base(); if (st.hov) brackets(st.hov, t); }
    else ridge.front(cam);
    G.setTransform(1, 0, 0, 1, 0, 0);
    words(t);
  }
  /* the name (or the desk's), and the caption box; on a narrow screen both shrink by whole pixels */
  function words(t) {
    const s0 = S, u = Math.min(1, Math.max(1, Math.floor(S * view.w / 236)) / S), W = view.w / u, narrow = W < 276, o = { out: '#1a1238' };
    S = s0 * u;
    if (atDesk()) {
      /* the room has no heading of its own: names and captions belong to the things on it */
    } else {
      const name = text('COLTON KAWAMURA', '#fff', NAME);
      put(name, 8, 7, name.width * 1.5, name.height * 1.5);
      if (narrow) { put(text('FATHER / HUSBAND', '#fff4d8', o), 8, 22); put(text('ENGINEER / PHD CANDIDATE', '#fff4d8', o), 8, 31); } else put(text('FATHER / HUSBAND / ENGINEER / PHD CANDIDATE', '#fff4d8', o), 8, 22);
    }
    const cap = st.hov && (CAPTIONS[st.hov.k] || CAPS[st.hov.k]);
    if (cap) {
      const [head, lines, hint] = cap, w = Math.min(244, W - 8), H = 40, x = Math.round((W - w) / 2), y = narrow ? 44 : 32;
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
  const isStop = h => !!h && STOPS.includes(h.k), isThing = h => !!h && !!h.act;
  const at = e => { const r = stage.getBoundingClientRect(); return [view.x + (e.clientX - r.left) / r.width * view.w, (e.clientY - r.top) / r.height * VH]; };
  const hitRidge = (x, y) => { const X = x + cam.x, Y = y + cam.y, all = ridge.hot.filter(h => X >= h.x && X <= h.x + h.w && Y >= h.y && Y <= h.y + h.h); return all.find(isStop) || all[0] || null; };
  const thingAt = (x, y) => { const o = st.open && offices[st.open].hit(x, y); return o ? { k: st.open + ':' + o.k, act: o.k, x: o.x, y: o.y, w: o.w, h: o.h } : null; };
  const point = h => { if ((h && h.k) !== (st.hov && st.hov.k)) st.hovT = st.t; st.hov = h; canvas.style.cursor = isStop(h) || isThing(h) ? 'pointer' : 'default'; };
  canvas.addEventListener('pointermove', e => {
    if (st.page || st.going) return;
    [st.mx, st.my] = at(e);
    point(st.open ? thingAt(st.mx, st.my) : hitRidge(st.mx, st.my));
  });
  canvas.addEventListener('pointerleave', () => { st.mx = st.my = null; point(null); });
  /* on the ridge a stop opens its desk room; at a desk a thing opens its page or its link */
  canvas.addEventListener('click', e => {
    if (st.page || st.going) return;
    const [x, y] = at(e);
    if (st.open) { const h = thingAt(x, y); if (h) openThing(h); return; }
    const h = hitRidge(x, y); if (h && h.k === 'cv') window.open(LINKS.cv, '_blank', 'noopener'); else if (isStop(h)) sit(h.k, h); else point(h);
  });
  function openThing(h) {
    if (h.act === 'projects' || h.act === 'posts') openPage(st.open, h.act);
    else if (LINKS[h.act]) window.open(LINKS[h.act], '_blank', 'noopener');
  }

  /* ---------- the desk room, the page over it, and the ways back ---------- */
  const sync = () => { frame.classList.toggle('rw-deskview', atDesk()); frame.classList.toggle('rw-page', !!st.page); };
  function sit(kind, spot) {
    if (!offices[kind] || st.going || st.open) return;
    const show = () => {
      st.going = false; st.open = kind; st.page = null; cam.x = 0; cam.y = 0; point(null);
      canvas.style.transition = 'none'; canvas.style.transform = '';
      requestAnimationFrame(() => { canvas.style.transition = ''; });
      size(); sync();
    };
    if (!spot || still) return show();
    st.going = true;
    canvas.style.transformOrigin = `${clamp((spot.mx - cam.x - view.x) / view.w, 0, 1) * 100}% ${(spot.my - cam.y) / VH * 100}%`;
    canvas.style.transform = 'scale(9)';
    setTimeout(show, 430);
  }
  function openPage(kind, sec, keepFocus) {
    const d = desks[kind];
    if (!d || !sec) return;
    st.open = kind; st.page = sec; point(null);
    d.section.dataset.page = sec;
    for (const b of d.tabs) b.setAttribute('aria-pressed', String(b.dataset.sec === sec));
    d.section.classList.add('on');
    d.open();
    if (!keepFocus) d.toDesk.focus({ preventScroll: true });
    sync();
  }
  function backToDesk() {
    const d = desks[st.open];
    if (!d || !st.page) return;
    st.page = null;
    d.section.classList.remove('on');
    if (d.section.contains(document.activeElement)) document.activeElement.blur();
    sync(); size();
  }
  function stand(keepFocus) {
    const d = st.open && desks[st.open];
    if (!d) return;
    st.open = null; st.page = null; point(null);
    d.section.classList.remove('on');
    if (!keepFocus && (d.section.contains(document.activeElement) || document.activeElement === hikeBtn)) document.activeElement.blur();
    sync(); size();
    requestAnimationFrame(() => { canvas.style.transform = ''; });
  }
  hikeBtn.onclick = () => stand();
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (st.page) backToDesk(); else if (st.open) stand(); });

  const sections = [...root.querySelectorAll('[data-desk]')];
  /* captions for the things on the desks, counted from what the benches list */
  const CAPS = {};
  for (const section of sections) {
    const kind = section.dataset.desk, countOf = word => { const h3 = [...section.querySelectorAll('h3')].find(h => new RegExp('^' + word, 'i').test(h.textContent)); return h3 && h3.nextElementSibling ? h3.nextElementSibling.querySelectorAll('a').length : 0; };
    const np = countOf('project'), nw = countOf('post');
    const say = {
      projects: [np + ' project' + (np === 1 ? '' : 's') + ' tagged ' + kind + '.', kind === 'physics' ? 'Simulations and papers from my research.' : 'Apps and tools I have built.'],
      posts: [nw + ' post' + (nw === 1 ? '' : 's') + ' tagged ' + kind + '.', kind === 'physics' ? 'Writing from the physics desk.' : 'Writing from the software desk.']
    };
    CAPS[kind + ':projects'] = ['PROJECTS', say.projects, 'CLICK TO OPEN'];
    CAPS[kind + ':posts'] = ['BLOG POSTS', say.posts, 'CLICK TO OPEN'];
    CAPS[kind + ':github'] = ['GITHUB', ['My code and repositories.', 'Opens in a new tab.'], 'CLICK TO OPEN'];
    if (kind === 'physics') CAPS[kind + ':scholar'] = ['GOOGLE SCHOLAR', ['Published papers and citations.', 'Opens in a new tab.'], 'CLICK TO OPEN'];
  }
  for (const section of sections) {
    const kind = section.dataset.desk, screen = kind === 'physics' ? physicsScreen() : softwareScreen();
    const toDesk = el('button', 'rw-back', { type: 'button' }, touch ? 'Back to desk' : 'Back to desk (Esc)');
    const hike = el('button', 'rw-back', { type: 'button' }, touch ? 'Back to hike' : 'Back to hike (Esc)');
    toDesk.onclick = backToDesk;
    hike.onclick = () => stand();
    const tabs = [...section.querySelectorAll('h3')].map(h3 => {
      const sec = /^project/i.test(h3.textContent) ? 'projects' : 'posts';
      const b = el('button', 'rw-tab', { type: 'button', 'data-sec': sec, 'aria-pressed': 'false' }, h3.textContent.trim());
      b.onclick = () => openPage(kind, sec, true);
      return b;
    });
    desks[kind] = { ...screen, section, toDesk, hike, tabs };
    /* keyboard: a link in the section opens its page, and leaving the section steps back out */
    section.addEventListener('focusin', e => {
      const a = e.target.closest && e.target.closest('a');
      if (!a || st.going || (st.open === kind && st.page)) return;
      if (st.open && st.open !== kind) stand(true);
      const secEl = a.closest('.rw-sec');
      openPage(kind, secEl ? secEl.dataset.sec : 'projects', true);
    });
    section.addEventListener('focusout', e => {
      if (st.open === kind && e.relatedTarget && !section.contains(e.relatedTarget)) stand(true);
    });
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
    if (st.page) return desks[st.open].draw(dt);
    for (const k in desks) desks[k].idle();
    if (st.dirty) { st.pal = tod(st.light); ridge.repaint(st.pal); st.dirty = false; }
    if (st.open) {
      /* at a desk: the family waits on the ridge, the room is drawn */
      cam.x = lerp(cam.x, 0, ease); cam.y = lerp(cam.y, 0, ease);
      ridge.update(dt, true);
      render();
      return;
    }
    cam.x = lerp(cam.x, st.mx === null ? Math.sin(st.t * .32) * 6 : ((st.mx - view.x) / view.w - .5) * 15, ease);
    cam.y = lerp(cam.y, st.my === null ? -1 : clamp(-1.5 + (st.my / VH - .5) * 3, -3, 0), ease);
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
    stage.append(hikeBtn, hint);
    for (const k in desks) {
      const { section, parts, toDesk, hike, tabs } = desks[k], title = section.querySelector('h2'), lists = el('div', 'rw-lists');
      /* each heading with the list under it becomes one switchable page */
      for (const n of [...section.children]) {
        if (n.tagName !== 'H3') continue;
        const ul = n.nextElementSibling, sec = el('div', 'rw-sec', { 'data-sec': /^project/i.test(n.textContent) ? 'projects' : 'posts' }, n, ul);
        lists.append(sec);
      }
      /* only the lists scroll, so the ways out never leave the screen; they fade at the bottom while there is more to read */
      const edge = () => lists.classList.toggle('rw-more', lists.scrollTop + lists.clientHeight < lists.scrollHeight - 4);
      lists.addEventListener('scroll', edge, { passive: true });
      new ResizeObserver(edge).observe(lists);
      section.classList.add('rw-desk');
      section.append(el('div', 'rw-crt', {}, ...parts), el('div', 'rw-menu', {}, title, el('div', 'rw-tabs', {}, ...tabs), lists, el('div', 'rw-btns', {}, toDesk, hike)));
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
  if (params.has('test')) window.ridgeWalk = { st, cam, view, ridge, offices };
}

const mount = document.getElementById('ridge-walk');
if (mount) start(mount);
