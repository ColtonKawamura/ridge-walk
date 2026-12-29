// Joins src/ into scene.js, the one file the page loads. No dependencies.
//   node build.mjs          write scene.js
//   node build.mjs --check  fail if scene.js does not match src/
import { readFileSync, writeFileSync } from 'node:fs';

const ORDER = ['engine', 'light', 'people', 'world', 'ridge', 'packing', 'board', 'office', 'main'];
const at = (path) => new URL(path, import.meta.url);
const body = ORDER.map((name) => readFileSync(at(`src/${name}.js`), 'utf8').trimEnd()).join('\n\n');
// Whatever goes wrong in the scene, the page underneath must show at once: catch it all, then stop hiding the page.
const out = `/* Built from src/ by build.mjs. Edit src/, then run: node build.mjs */
try {
(() => {
'use strict';

${body}
})();
} catch (e) { console.error('ridge walk: showing the plain page instead', e); }
document.documentElement.classList.remove('rw-wait');
`;

if (process.argv.includes('--check')) {
  if (readFileSync(at('scene.js'), 'utf8') !== out) {
    console.error('scene.js is out of date: run node build.mjs');
    process.exit(1);
  }
  console.log('scene.js matches src/');
} else {
  writeFileSync(at('scene.js'), out);
  console.log(`scene.js written, ${(out.length / 1024).toFixed(0)} KB`);
}
