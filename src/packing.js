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
