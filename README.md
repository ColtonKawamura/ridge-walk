# ridge-walk

The home page of [coltonkawamura.github.io](https://coltonkawamura.github.io/): my family walks a mountain ridge in smooth 16-bit style, past a physics desk and a software desk. Point at a desk and everyone waits; click it and you sit at it, in a pixel-art room where the things on the desk open its pages: the folder the projects, the notebook the blog posts, the octocat my GitHub, and on the physics desk the diploma my Google Scholar. A bar in the corner sets the time of day, starting from your own clock.

It is one canvas, plain JavaScript and one style sheet. No libraries, no image files, no requests to anywhere else. Every person, tree and letter is drawn from the code in `src/`.

## Work on it

```sh
node test/serve.mjs     # http://127.0.0.1:4178/
node build.mjs          # after editing src/: writes scene.js
npm ci && npm test      # scene.js is up to date, then the browser tests
```

Handy addresses: `?light=60` pins the time of day (0 afternoon, 100 night), `?fps` shows the frame rate.

## Use it on a page

```html
<script>document.documentElement.classList.add("rw-wait")</script>
<link rel="stylesheet" href="/ridge-walk/scene.css" />
<script defer src="/ridge-walk/scene.js" onerror="document.documentElement.classList.remove('rw-wait')"></script>

<main id="ridge-walk">
  <h1>…</h1>
  <section data-desk="physics">
    <h2>Physics</h2>
    <h3>Projects</h3> <ul>…links…</ul>
    <h3>Blog posts</h3> <ul>…links…</ul>
  </section>
  <section data-desk="software">…the same…</section>
  <nav aria-label="Site">…links…</nav>
</main>
```

The page works without the scene: it is an ordinary list of links until `scene.js` takes over, and stays one if it cannot. [`index.html`](index.html) is a full example.

What it must do is in [SPEC.md](SPEC.md), how it is built in [ARCHITECTURE.md](ARCHITECTURE.md), and why in [DECISIONS.md](DECISIONS.md).
