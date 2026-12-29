# Agent instructions

The pixel-art scene on Colton's home page. Read `SPEC.md`, `ARCHITECTURE.md` and the part of `DECISIONS.md` you are about to touch before changing anything.

## Where things are

| You need | Read |
| --- | --- |
| What it must do | `SPEC.md` |
| Files, what a frame does, units, deploy | `ARCHITECTURE.md` |
| Why something is the way it is | `DECISIONS.md` |
| What each desk lists | The site repo's `_pages/home.html`. The items come from the tags `physics` and `software` on posts and projects (the site's `DECISIONS.md` D20), not from here |
| The caption texts | `CAPTIONS` in `src/main.js` |

## Commands

```sh
node test/serve.mjs            # http://127.0.0.1:4178/   (?light=10 by day, ?light=96 at night, ?fps)
node build.mjs                 # after any edit in src/
npm test                       # scene.js matches src/, then desktop, Android and iPhone
CHROME=1 npm test              # the same, with the Chrome already on this Mac
```

## Standing rules

1. **Never write a child's name or age** in any file, test, doc or commit message. This repo is public. In code they are `k1`, `k2` and `k3`.
2. **How the family looks, and what the captions say, is Colton's call.** Do not restyle hair, faces, clothes or words on your own.
3. **Edit `src/`, never `scene.js`.** Run `node build.mjs` and commit both together; CI fails if they differ.
4. **People move with the walk (`ph`), not the clock (`t`).** Anything placed by the clock keeps moving when they stand still.
5. **No libraries at run time, and no requests to other sites.**
6. **Keep the page working without the scene.** Anything a visitor needs goes in the HTML first.
7. **What is on `main` is live on the home page.** Pages serves this repo's `main`, and the site repo loads it from there, so a push to `main` shows at once. Work on a branch; `main` moves only when Colton approves.
8. **Look at a change** by day and by night, at desktop and phone size. The tests do not judge looks.
9. **Keep the page contract in mind when changing the scene.** The site repo's `home.html` may change before or after this repo does; the scene has to accept both the old page and the new one during a deploy.
