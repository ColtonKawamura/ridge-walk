import { test, expect } from '@playwright/test';

// ?test exposes the running scene as window.ridgeWalk; ?light=N pins the time of day (0 afternoon, 100 night).
const PAGE = '/?test&light=10';
const DESKS = ['physics', 'software'];

let problems;
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
});

const start = async (page, url = PAGE) => {
  await page.goto(url);
  await expect(page.locator('#ridge-walk')).toHaveClass(/rw-on/);
};
const open = (page) => page.evaluate(() => window.ridgeWalk.st.open);
const pageOpen = (page) => page.evaluate(() => window.ridgeWalk.st.page);
/* bring a stop on screen and return where a visitor would point at it */
const stop = async (page, kind) => {
  /* two frames, so the scene has been redrawn there before anyone asks where the stop is */
  await page.evaluate((k) => new Promise((drawn) => {
    const w = window.ridgeWalk;
    w.ridge.wx = ({ physics: 250, software: 730, cv: 540 }[k]) + 34 - w.view.x - w.view.w / 2;
    requestAnimationFrame(() => requestAnimationFrame(drawn));
  }), kind);
  return page.evaluate((k) => {
    const { ridge, cam, view } = window.ridgeWalk, h = ridge.hot.find((q) => q.k === k), r = document.querySelector('.rw-stage').getBoundingClientRect();
    return { x: r.left + (h.mx - cam.x - view.x) / view.w * r.width, y: r.top + (h.my - cam.y) / 216 * r.height };
  }, kind);
};
/* where a thing on a desk room is on screen: 'projects', 'posts', 'github', or 'scholar' on the physics desk */
const thing = (page, kind, k) => page.evaluate(([kind, k]) => {
  const { view, offices } = window.ridgeWalk, o = offices[kind].hot.find((h) => h.k === k), r = document.querySelector('.rw-stage').getBoundingClientRect();
  return { x: r.left + (o.x + o.w / 2 - view.x) / view.w * r.width, y: r.top + (o.y + o.h / 2) / 216 * r.height };
}, [kind, k]);
/* from the ridge: click (or tap) a bench and wait for its desk room */
const enter = async (page, kind, tap) => {
  const p = await stop(page, kind);
  await (tap ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y));
  await expect.poll(() => open(page)).toBe(kind);
  await expect(page.locator('.rw-frame')).toHaveClass(/rw-deskview/);
};
/* how far each person moves sideways over a stretch of time, in art pixels */
const drift = (page, ms) => page.evaluate((time) => new Promise((done) => {
  const seen = {}, t0 = performance.now();
  const look = () => {
    for (const [who, x] of Object.entries(window.ridgeWalk.ridge.people)) { const s = (seen[who] ||= [x, x]); s[0] = Math.min(s[0], x); s[1] = Math.max(s[1], x); }
    if (performance.now() - t0 < time) return requestAnimationFrame(look);
    done(Object.fromEntries(Object.entries(seen).map(([who, s]) => [who, s[1] - s[0]])));
  };
  look();
}), ms);

test('the scene starts cleanly and fits the screen', async ({ page }) => {
  await start(page);
  const walked = await page.evaluate(() => window.ridgeWalk.ridge.wx);
  await expect.poll(() => page.evaluate(() => window.ridgeWalk.ridge.wx)).toBeGreaterThan(walked);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(problems).toEqual([]);
});

for (const kind of DESKS) {
  test(`a ${kind} bench opens its desk room, and a thing on the desk opens its page`, async ({ page, hasTouch }) => {
    await start(page);
    await enter(page, kind, hasTouch);
    /* pointing at a thing names it; one click or tap opens its page */
    if (!hasTouch) {
      const t = await thing(page, kind, 'projects');
      await page.mouse.move(t.x - 2, t.y);
      await page.mouse.move(t.x, t.y);
      await expect.poll(() => page.evaluate(() => window.ridgeWalk.st.hov && window.ridgeWalk.st.hov.k)).toBe(kind + ':projects');
    }
    const t = await thing(page, kind, 'projects');
    await (hasTouch ? page.touchscreen.tap(t.x, t.y) : page.mouse.click(t.x, t.y));
    await expect.poll(() => pageOpen(page)).toBe('projects');
    const desk = page.locator(`[data-desk="${kind}"]`);
    await expect(desk.getByRole('heading', { level: 2 })).toBeVisible();
    await expect(desk.getByRole('heading', { level: 3 })).toHaveText('Projects');
    for (const link of await desk.getByRole('link').all()) await expect(link).toHaveAttribute('href', /^(\/|https:\/\/)/);
    await desk.getByRole('button', { name: /back to hike/i }).click();
    await expect.poll(() => open(page)).toBeNull();
    expect(problems).toEqual([]);
  });
}

test('the octocat and the diploma open GitHub and Google Scholar in a new tab', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'a desk room is clicked with a mouse');
  await start(page);
  await page.evaluate(() => { window.__opened = []; window.open = (...a) => { window.__opened.push(a[0]); return null; }; });
  const opened = () => page.evaluate(() => window.__opened);
  for (const kind of DESKS) {
    await enter(page, kind);
    const g = await thing(page, kind, 'github'), n0 = (await opened()).length;
    await page.mouse.click(g.x, g.y);
    await expect.poll(() => page.evaluate(() => window.__opened.length)).toBe(n0 + 1);
    expect((await opened())[n0]).toBe('https://github.com/ColtonKawamura');
    let n = n0 + 1;
    if (kind === 'physics') {
      const s = await thing(page, kind, 'scholar');
      await page.mouse.click(s.x, s.y);
      await expect.poll(() => page.evaluate(() => window.__opened.length)).toBe(n + 1);
      expect((await opened())[n]).toMatch(/^https:\/\/scholar\.google\.com\//);
      n++;
    }
    /* clicking the wallpaper does nothing */
    const r = await page.locator('.rw-stage').boundingBox();
    await page.mouse.click(r.x + r.width * 0.5, r.y + r.height * 0.04);
    expect(await pageOpen(page)).toBeNull();
    expect((await opened()).length).toBe(n);
    await page.locator('.rw-hike').click();
    await expect.poll(() => open(page)).toBeNull();
  }
});

test('the CV trail sign opens the CV in a new tab, and the plain row of links is hidden', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'the ridge is pointed at with a mouse');
  await start(page);
  /* the page's own row of links (its nav) stays in the page for the plain version, but the scene does not show it */
  const box = await page.locator('#ridge-walk > nav').boundingBox();
  expect(box.width).toBeLessThanOrEqual(1);
  await page.evaluate(() => { window.__opened = []; window.open = (...a) => { window.__opened.push(a[0]); return null; }; });
  const p = await stop(page, 'cv');
  await page.mouse.move(p.x - 2, p.y);
  await page.mouse.move(p.x, p.y);
  await expect.poll(() => page.evaluate(() => window.ridgeWalk.st.hov && window.ridgeWalk.st.hov.k)).toBe('cv');
  await page.mouse.click(p.x, p.y);
  await expect.poll(() => page.evaluate(() => window.__opened.length)).toBe(1);
  expect(await page.evaluate(() => window.__opened[0])).toMatch(/\/cv\/$/);
  expect(await open(page)).toBeNull();
  expect(problems).toEqual([]);
});

test('each desk page switches between projects and blog posts, and the ways out stay on screen', async ({ page }) => {
  await start(page);
  for (const kind of DESKS) {
    const desk = page.locator(`[data-desk="${kind}"]`);
    await desk.getByRole('link').first().focus();
    await expect.poll(() => open(page)).toBe(kind);
    await expect.poll(() => pageOpen(page)).toBe('projects');
    await expect(desk.getByRole('heading', { level: 3 })).toHaveText('Projects');
    await desk.getByRole('button', { name: 'Blog posts' }).click();
    await expect(desk.getByRole('heading', { level: 3 })).toHaveText('Blog posts');
    for (const name of [/back to desk/i, /back to hike/i]) await expect(desk.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
    /* a trial click scrolls to the link and fails if anything covers it */
    for (const link of await desk.getByRole('link').all()) await link.click({ trial: true });
    await desk.locator('.rw-lists').evaluate((e) => e.scrollTo(0, e.scrollHeight));
    await expect(desk.getByRole('listitem').last()).toBeInViewport({ ratio: 1 });
    await expect(desk.locator('.rw-lists')).not.toHaveClass(/rw-more/);
    await desk.getByRole('button', { name: /back to desk/i }).click();
    await expect.poll(() => pageOpen(page)).toBeNull();
    await expect.poll(() => open(page)).toBe(kind);
    await page.locator('.rw-hike').click();
    await expect.poll(() => open(page)).toBeNull();
  }
});

test('Escape steps back one level at a time: page, then desk room, then the hike', async ({ page }) => {
  await start(page);
  await page.locator('[data-desk="software"] a').first().focus();
  await expect.poll(() => pageOpen(page)).toBe('projects');
  await page.keyboard.press('Escape');
  await expect.poll(() => pageOpen(page)).toBeNull();
  await expect.poll(() => open(page)).toBe('software');
  await page.keyboard.press('Escape');
  await expect.poll(() => open(page)).toBeNull();
});

test('the desk links work from the keyboard alone', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to links when the visitor turns that on');
  await start(page);
  for (const kind of DESKS) {
    await page.locator(`[data-desk="${kind}"] a`).first().focus();
    await expect.poll(() => open(page)).toBe(kind);
    await page.keyboard.press('Tab');
    expect(await page.evaluate((k) => !!document.activeElement.closest(`[data-desk="${k}"]`), kind)).toBe(true);
  }
  await page.locator('nav a').first().focus();
  await expect.poll(() => open(page)).toBeNull();
});

test('everyone walks, and everyone stands still while a stop is pointed at', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'pointing needs a mouse');
  test.slow();
  await start(page);
  expect((await drift(page, 4000)).k1).toBeGreaterThan(1);
  for (const kind of DESKS) {
    const p = await stop(page, kind);
    await page.mouse.move(p.x - 3, p.y);
    await page.mouse.move(p.x, p.y);
    /* the scene slows its clock below 20 frames a second, so a busy machine needs longer to come to a stop */
    await expect.poll(() => page.evaluate(() => window.ridgeWalk.ridge.v), { timeout: 15_000 }).toBeLessThan(0.01);
    const moved = await drift(page, 4000);
    expect(Object.keys(moved).sort()).toEqual(['dad', 'k1', 'k2', 'k3', 'mom']);
    for (const [who, d] of Object.entries(moved)) expect(d, who).toBeLessThan(0.1);
    await page.mouse.move(5, 5);
  }
});

test('the time-of-day bar starts at the visitor\'s own time and then follows their hand', async ({ page }) => {
  const bar = page.getByRole('slider', { name: 'Time of day' });
  for (const [when, low, high, say] of [['2026-06-01T12:00:00', 0, 5, 'Now, afternoon'], ['2026-06-01T18:24:00', 45, 65, 'Now, sunset'], ['2026-06-01T02:00:00', 95, 100, 'Now, night']]) {
    await page.clock.setFixedTime(new Date(when));
    await start(page, '/?test');
    const v = Number(await bar.inputValue());
    expect(v, when).toBeGreaterThanOrEqual(low);
    expect(v, when).toBeLessThanOrEqual(high);
    await expect(bar).toHaveAttribute('aria-valuetext', say);
  }
  await bar.fill('35');
  await expect(bar).toHaveAttribute('aria-valuetext', 'Golden hour');
  await expect.poll(() => page.evaluate(() => window.ridgeWalk.st.light)).toBe(0.35);
});

test('nothing moves for visitors who ask for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  const frame = () => page.evaluate(() => { const { ridge, cam } = window.ridgeWalk; return JSON.stringify([ridge.wx, ridge.people, cam.x]); });
  await page.waitForTimeout(1500);
  const before = await frame();
  await page.waitForTimeout(1500);
  expect(await frame()).toBe(before);
});

test('a phone on its side still shows the scene and every link', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await start(page);
  for (const kind of DESKS) {
    await page.locator(`[data-desk="${kind}"] a`).first().focus();
    await expect.poll(() => open(page)).toBe(kind);
    const button = page.locator(`[data-desk="${kind}"]`).getByRole('button', { name: /back to hike/i });
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await expect.poll(() => open(page)).toBeNull();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

/* well inside the page's own 4-second safety timer */
const AT_ONCE = { timeout: 1500 };
test('if the scene cannot load, the plain page is there instead', async ({ page }) => {
  await page.route('**/scene.js', (r) => r.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible(AT_ONCE);
  await expect(page.getByRole('link', { name: 'Proximity to Jamming' }).first()).toBeVisible();
});

test('if the scene breaks while starting, the plain page is there instead', async ({ page }) => {
  await page.addInitScript(() => { window.ResizeObserver = undefined; HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible(AT_ONCE);
  await expect(page.getByRole('link', { name: 'Proximity to Jamming' }).first()).toBeVisible();
  await expect(page.locator('.rw-frame')).toHaveCount(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the page is a plain list of links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(2);
    for (const link of await page.getByRole('link').all()) await expect(link).toBeVisible();
  });
});
