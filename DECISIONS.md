# Decisions

Newest last. Each entry: the decision, why, and its source.

1. **The scene has its own repo.** The site repo keeps runtime code out (its `SPEC.md` R1, `DECISIONS.md` D1 and D4), and the live site stays unchanged while this is built. Rejected: copying the script into the site's `assets/`. Source: plan approved by Colton, 2026-12-29.
2. **Plain canvas and JavaScript, no libraries, art drawn from code.** One file of about 66 KB draws everything. Rejected: Three.js (Colton wants 2D) and p5.js (a large library for things the canvas already does). Source: agent's choice within the approved plan, 2026-12-29.
3. **Smooth 16-bit, not authentic 16-bit.** Pixel art stays at 384 x 216, but it moves in fractions of an art pixel and draws at the screen's frame rate. Colton picked it over the stricter console look. Measured in headless Chrome at 2304 x 1296: 2.5 ms of main-thread work per frame walking, 4.2 ms while dragging the time bar, against 8.3 ms available at 120 Hz. In Safari's engine on a MacBook Pro it runs at 60 frames a second at that size, the same as an empty page. Other machines are UNVERIFIED; open `?fps` to read the rate on one. Source: Colton, 2026-12-29.
4. **The page is HTML first.** The scene is added on top of real headings and links instead of drawing them, so search, screen readers and a failed script all still have a page. Source: approved plan, 2026-12-29.
5. **People move with the walk, not the clock.** The boy's lead over the others was tied to the clock, so he slid about while everyone stood still. Colton spotted it. It is now tied to the walk and has a test. Source: Colton, 2026-12-29.
6. **The desks are the only way in from the picture.** Corner tabs that ran the family to a desk were tried and removed at Colton's request. The page's own links sit in one quiet row underneath. Source: Colton, 2026-12-29.
7. **The ridge cannot be dragged.** A visitor may wait up to about 20 seconds for the other desk. Dragging was offered and Colton did not ask for it. Source: chat, 2026-12-29.
8. **The home page loads this repo's Pages files directly.** Same origin, so no copies to keep in step. The cost: a change published here is live on the home page at once, so it goes through review here. Source: agent's choice within the approved plan, 2026-12-29.
9. **The children are never named and no ages are given,** in any file or commit. Source: approved plan, 2026-12-29.
