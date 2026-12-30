# Architecture

## Files

| Path | Owns |
| --- | --- |
| `src/engine.js` | Maths, colour, the pixel font, light glows, and the draw target: `G` (context) and `S` (canvas pixels per art pixel) |
| `src/light.js` | Turns a clock time into a time of day from 0 (afternoon) to 1 (night), and its name |
| `src/people.js` | The five people: head sprites, colours and body sizes (`CAST`), poses, walking, reaching |
| `src/world.js` | Trees, clouds, mountains, sky, the two trail benches (`smallDesk`: the desk view's own art shrunk, plus the live screens), the CV trail sign (`trailSign`), the highlight |
| `src/ridge.js` | The scene: the looping trail, the three stops (two desks and the CV trail sign), who walks where, the boy's branch, the lamps |
| `src/packing.js` | The grain simulation on the physics screen |
| `src/board.js` | The task board on the software screen |
| `src/office.js` | The two desks up close, out in the open under their shelters: the shelter and sign, the desk and its things, the animated monitor, the things that can be pointed at and their hotspots |
| `src/main.js` | The page: pointing, clicking, the desk room, the page over it, the time bar, the frame loop |
| `scene.css` | Styles, all under `.rw-on` |
| `scene.js` | Built from `src/` by `build.mjs`. Committed, because Pages serves this repo as it is. Never edited by hand |
| `index.html` | The preview page, marked `noindex`. The page people find is in the site repo |
| `test/` | A small static server and the browser tests |

`build.mjs` joins the source files in a fixed order inside one function, so they share a scope and use no import statements.

## The page contract

The page supplies plain HTML and `scene.js` upgrades it:

- `#ridge-walk` holds an `h1`, one `<section data-desk="physics|software">` per desk, and a `nav`. A section is an `h2` with the desk's name, then an `h3` and a list of links for each kind of thing on it. `scene.css` hides the `nav` while the scene runs (`rw-on`); it stays in the document for the plain page and for `LINKS` in `src/main.js`, which reads the GitHub, Google Scholar and CV links from it (with the addresses as fallbacks) and opens them in a new tab.
- Clicking a bench opens that desk's room (drawn on the canvas by `src/office.js`). Pointing at a thing in the room (the folder, the notebook, the octocat, the physics desk's diploma) names it; clicking opens its page, or a link in a new tab.
- A section becomes that desk's page when a thing opens it: the `h2` stays at the top, each `h3` with its list is a switchable page behind the tabs, the lists scroll, and the script adds the monitor and the "Back to desk" and "Back to hike" buttons. The links stay in the document the whole time, so a keyboard or screen reader reaches them; focusing one opens its page.
- `rw-wait` on `<html>` hides the page while the scene loads. The script removes it whether it succeeds or fails, the script tag's `onerror` removes it if the file is missing, and a timer in the page removes it after 4 seconds.
- `rw-on` on `#ridge-walk` means the scene is running. Without it no style in `scene.css` applies.

## A frame

1. `ridge.update` moves the walk on. Speed eases to 0 while a visitor points at a stop.
2. `ridge.sky` draws sky, stars, sun or moon, clouds and five ridges, each scrolling at its own speed.
3. `ridge.draw` draws the trail, desks and people to a separate layer. That layer is multiplied by a light map (ambient colour plus the lamps and screens), so night falls on people but not on the sky.
4. The lamps glow on top, then the near bushes, then the name and the caption.

At a desk room the same lighting applies to the room; the family waits on the ridge behind it. While a page is open over the desk only its own screen is drawn.

## Units

- The picture is 384 x 216 art pixels. The canvas is a whole number of times larger (`S`, 2 to 6), so art pixels stay square while things move in steps smaller than one.
- A tall screen shows a slice of the 384 (`view.x`, `view.w`), centred on the family (who then walk closer together) or, at a desk, on the desk's things (art x 133–251: the folder, monitor, notebook and octocat all stay in view).

## Rules the code keeps

- **Movement of people follows the walk (`ph`), not the clock (`t`).** Anything placed by the clock keeps sliding when they stop. Waving and blinking may use the clock.
- **The CV stop is a trail sign, not a desk.** `trailSign()` (world.js) stands at `CVX = 540` on the loop, in `objs` so it scrolls with the scenery. Its hot spot (`k: 'cv'`) sits in `s.hot` beside the benches', so pointing at it stops the walk and draws the brackets, and `CAPTIONS.cv` gives the caption box. A click opens `LINKS.cv` in a new tab; it is in `STOPS` but `sit` refuses it (no office). `CVX` is picked so the sign is off screen in both desk views.
- **Large backdrops are recoloured, not redrawn.** `indexed()` keeps a palette number per pixel; `tint()` swaps the palette. That is what keeps the time bar smooth.
- **The grains settle a few steps per frame** while the family walks, so opening the physics desk does not freeze the page.
- **People are drawn after the highlight**, so it never covers a face.
- **State:** `st.open` is the desk you are at (null on the ridge); `st.page` is the list open over it (`projects`, `posts`, or null while looking at the room). Escape clears `st.page` first, then `st.open`. Hotspots for a room live in `makeOffice(kind).hot`, in art pixels.
- **The trail bench and the desk view show the same things.** `smallDesk(kind)` builds the 64×48 bench sprite from the desk view's pieces (`offScholar`, `offFolder`, `offNotebook`, `offOcto` shrunk; the CRT, duck, mug, lamp and keyboard drawn small in the same colours) on the same drawer-less desk; its screen is drawn live at art (18, 7, 16×13) by `screenPhysics` / `screenSoftware`, the small kin of the close-up screens. `DESKART` is built lazily (`deskArt`) so those functions are available. The software shelter carries the clock (`shelter(c1, c2, true)`), the physics bench has none. Change a thing on the desk and change it in both places.
- **The desk view is the walk's own place, close up.** No room, no walls: the desk stands under the shelter (`offShelter`, `offSignClose`), and `makeOffice(kind).draw` lays the walk's scenery behind it from `ridge.scenery()` (pine belt, path, posts and big trees) at the same scroll (`ridge.wx`), skipping the small shelter sprites (`bench`). The sky is `ridge.sky` itself, called for both views. So the sky, parallax, pines and path match the hike for the same `wx` and the same time of day; `ridge.wx` stops while you sit at the desk, so the view stays the spot where the family stopped.

## Deploy

GitHub Pages serves a branch of this repo as it is, at `https://coltonkawamura.github.io/ridge-walk/` (`.nojekyll` turns off processing). The home page in `coltonkawamura.github.io` loads `/ridge-walk/scene.css` and `/ridge-walk/scene.js` from there, on the same origin. A change here is live on the home page as soon as Pages publishes that branch.

`.github/workflows/test.yml` runs `npm test` on every push, inside Playwright's own image so no browser is downloaded; the image tag must match the version in `package.json`. It does not deploy.
