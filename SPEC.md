# Specification

What the scene must do. Requirements are Colton's; each names where it came from and what checks it. The tests are in `test/scene.spec.mjs`.

Status: draft until the maintainer confirms it.

| # | Requirement | Source | Checked by |
| --- | --- | --- | --- |
| R1 | The home page is a moving 2D picture of the family in 16-bit console style, but smooth and at the screen's full frame rate. Not 3D. | Colton, 2026-12-29 | Frame cost, by hand (`?fps`); see DECISIONS.md 3 |
| R2 | Five people walk the ridge, with the looks Colton chose. Those looks live in `src/people.js` and change only when he asks. | Colton, 2026-12-29 | By eye |
| R3 | No names and no ages of the children, anywhere: page, code, comments, tests, docs, commit messages. | Colton approved the plan that says so, 2026-12-29 | Review |
| R4 | Two desks, one for physics and one for software. The desks themselves are what you click. No extra Physics / Software tabs. | Colton, 2026-12-29 | "one click or tap opens the … desk" |
| R5 | When a visitor points at a desk, everyone stops and stands still. Nobody slides. | Colton, 2026-12-29 (he reported the boy sliding) | "everyone stands still while a stop is pointed at" |
| R6 | A time-of-day bar the visitor can play with. It starts at the visitor's own local time. | Colton, 2026-12-29 | "the time-of-day bar starts at the visitor's own time" |
| R7 | The page reads and works without the scene: ordinary headings and links for search engines, screen readers, keyboards, browsers without JavaScript, and when the scene fails. | Approved plan, 2026-12-29 | "without JavaScript", "cannot load", "breaks while starting", "from the keyboard alone" |
| R8 | It works on a phone, upright and on its side, with one tap to open a desk and no sideways scrolling. | Approved plan, 2026-12-29 | The `android` and `iphone` test projects; "a phone on its side" |
| R9 | Visitors who ask their system for less motion get a still picture. | Proposed by the agent, not yet confirmed | "nothing moves for visitors who ask for less motion" |
| R10 | No runtime dependencies and no requests to other sites. | Proposed by the agent, not yet confirmed | Review; `package.json` has test tools only |
| R11 | Clicking a bench opens a pixel-art room of that desk, not a page. On the desk, pointing at a thing names it and clicking it opens its page: the folder of papers for that subject's projects, the notebook for its blog posts, one list at a time with tabs to switch. | Colton, 2026-12-29 (chat), changing the earlier list-first behaviour | "a … bench opens its desk room…", "each desk page switches between projects and blog posts" |
| R13 | The octocat figure on both desks opens my GitHub in a new tab; the framed diploma on the physics desk opens my Google Scholar in a new tab. | Colton, 2026-12-29 | "the octocat and the diploma open GitHub and Google Scholar in a new tab" |
| R14 | The ways out read "Back to desk" (from a page) and "Back to hike" (from the desk room or the page). Escape steps back one level at a time. | Colton, 2026-12-29: "instead of 'stand up' make 'back to hike'" | "Escape steps back one level at a time" |
| R12 | Pointing at the family shows "FAMILY" and "Father of three amazing kids and proud husband of a wonderful wife." | Colton, 2026-12-29 | By eye |

| R16 | The trail bench carries the same things as the desk view, in the same colours: the folder with its papers, one CRT with the same live screen, the mug, the lamp, the octocat, the keyboard and the open notebook; the physics desk's framed diploma behind the folder; the software desk's duck on the CRT and clock under the beam. No other props on the bench, and no bouncing ball. | Colton, 2026-12-29: "there's a bouncing ball on the hike view, but there's not one on the desk, so update the hike view based off what the at desk view looks like" | By eye (both benches, day and night) |
| R17 | The 2D home page shows no row of links under the scene. CV is a stop on the ridge instead: a wooden trail sign that lights up and names itself (CURRICULUM VITAE) when pointed at, stops the family like a desk does, and opens the CV page in a new tab on a click. The plain page without the scene keeps its nav row. | Colton, 2026-12-29: "make it so there is no nav bar in the 2d game homepage, but it's incorporated somewhere in the hike … like a trail post" | "the CV trail sign opens the CV in a new tab, and the plain row of links is hidden" |
| R15 | Each desk stands outdoors under its open shelter (roof, posts, hanging PHYSICS / SOFTWARE sign), not in a building, and the scenery around it is the ridge walk's own: same mountains, sky, clouds, stars, sun and moon, pine belt, path, posts and trees, at the spot where the family stopped and at the time of day on the bar. | Colton, 2026-12-29: "the desk needs to be outside, just like the hike … synchronize both of the desk view and the hike view" | By eye (day, sunset and night; walk vs desk at the same spot) |

## Not goals

- A game: no score, no controls beyond pointing, clicking and the time bar.
- Dragging the ridge along by hand. Offered and left out (DECISIONS.md 7).

## Done means

`npm test` passes on the `desktop`, `android` and `iphone` projects, `scene.js` matches `src/`, and someone has looked at the page by day and by night.
