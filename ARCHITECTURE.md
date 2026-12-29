# Architecture

## Files

| Path | Owns |
| --- | --- |
| `src/engine.js` | Maths, colour, the pixel font, light glows, and the draw target: `G` (context) and `S` (canvas pixels per art pixel) |
| `src/light.js` | Turns a clock time into a time of day from 0 (afternoon) to 1 (night), and its name |
| `src/people.js` | The five people: head sprites, colours and body sizes (`CAST`), poses, walking, reaching |
| `src/world.js` | Trees, clouds, mountains, sky, the two desks and their small screens, the highlight |
| `src/ridge.js` | The scene: the looping trail, the two stops, who walks where, the boy's branch, the lamps |
| `src/packing.js` | The grain simulation on the physics screen |
| `src/board.js` | The task board on the software screen |
| `src/main.js` | The page: pointing, clicking, sitting down, the time bar, the frame loop |
| `scene.css` | Styles, all under `.rw-on` |
| `scene.js` | Built from `src/` by `build.mjs`. Committed, because Pages serves this repo as it is. Never edited by hand |
| `index.html` | The preview page, marked `noindex`. The page people find is in the site repo |
| `test/` | A small static server and the browser tests |

`build.mjs` joins the source files in a fixed order inside one function, so they share a scope and use no import statements.

## The page contract

The page supplies plain HTML and `scene.js` upgrades it:

- `#ridge-walk` holds an `h1`, one `<section data-desk="physics|software">` per desk, and a `nav`. A section is an `h2` with the desk's name, then an `h3` and a list of links for each kind of thing on it.
- Each section becomes the screen you see when you sit down: the `h2` stays at the top, everything after it scrolls, and the script adds the monitor and the "Stand up" button. Its links stay in the document the whole time, so a keyboard or screen reader reaches them; focusing one opens its desk.
- `rw-wait` on `<html>` hides the page while the scene loads. The script removes it whether it succeeds or fails, the script tag's `onerror` removes it if the file is missing, and a timer in the page removes it after 4 seconds.
- `rw-on` on `#ridge-walk` means the scene is running. Without it no style in `scene.css` applies.

## A frame

1. `ridge.update` moves the walk on. Speed eases to 0 while a visitor points at a stop.
2. `ridge.sky` draws sky, stars, sun or moon, clouds and five ridges, each scrolling at its own speed.
3. `ridge.draw` draws the trail, desks and people to a separate layer. That layer is multiplied by a light map (ambient colour plus the lamps and screens), so night falls on people but not on the sky.
4. The lamps glow on top, then the near bushes, then the name and the caption.

While a desk is open only its own screen is drawn.

## Units

- The picture is 384 x 216 art pixels. The canvas is a whole number of times larger (`S`, 2 to 6), so art pixels stay square while things move in steps smaller than one.
- A tall screen shows a slice of the 384 (`view.x`, `view.w`), centred on the family, who then walk closer together.

## Rules the code keeps

- **Movement of people follows the walk (`ph`), not the clock (`t`).** Anything placed by the clock keeps sliding when they stop. Waving and blinking may use the clock.
- **Large backdrops are recoloured, not redrawn.** `indexed()` keeps a palette number per pixel; `tint()` swaps the palette. That is what keeps the time bar smooth.
- **The grains settle a few steps per frame** while the family walks, so opening the physics desk does not freeze the page.
- **People are drawn after the highlight**, so it never covers a face.

## Deploy

GitHub Pages serves a branch of this repo as it is, at `https://coltonkawamura.github.io/ridge-walk/` (`.nojekyll` turns off processing). The home page in `coltonkawamura.github.io` loads `/ridge-walk/scene.css` and `/ridge-walk/scene.js` from there, on the same origin. A change here is live on the home page as soon as Pages publishes that branch.

`.github/workflows/test.yml` runs `npm test` on every push, inside Playwright's own image so no browser is downloaded; the image tag must match the version in `package.json`. It does not deploy.
