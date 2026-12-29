/* a readable pixel version of the lun board for the software desk's screen */
function bigBoard(t) {
  const COL = ['PLAN', 'WORK', 'REVIEW', 'CLOSED'], CC = ['#5b9bf0', '#f7bd3a', '#b98cf5', '#33d29a'], cyc = t / 5, n = Math.floor(cyc), f = cyc - n, cmd = `$ lun task complete T-${14 + n % 60}`, typed = cmd.slice(0, Math.floor(clamp(f / .4, 0, 1) * cmd.length)), mv = ss(.46, .62, f);
  R(0, 0, 168, 84, '#0b0f20'); R(0, 0, 168, 10, '#1a2140'); R(3, 2, 6, 6, '#8a6cf7'); R(4, 5, 1, 2, '#fff'); R(5.5, 3, 1, 4, '#fff'); R(7, 4, 1, 3, '#fff'); put(text('lun', '#ffffff'), 11, 1); R(158, 4, 2, 2, Math.sin(t * 4) > 0 ? '#33d29a' : '#1c6f58');
  const names = [['sand', 'docs', 'nvim'], ['site', 'tests'], ['paper', 'sync'], ['wave']], card = (x, y, s, c, a = 1) => { G.globalAlpha = a; R(x, y, 37, 11, '#28325e'); R(x, y, 37, 1, '#3c4a86'); R(x, y, 1.5, 11, c); put(text(s, '#dfe6ff'), x + 2, y + 1); G.globalAlpha = 1; };
  for (let c = 0; c < 4; c++) { const x = 2 + c * 41.5; R(x, 12, 39.5, 54, '#121834'); R(x, 12, 39.5, 1.5, CC[c]); put(text(COL[c], CC[c]), x + 1, 14); names[c].forEach((s, i) => { if (c === 2 && i === 0) return; card(x + 1.2, 25 + (i + (c === 3 ? 1 : 0)) * 13, s, CC[c]); }); }
  card(3.2 + (2 + mv) * 41.5, 25 - Math.sin(mv * Math.PI) * 4, 'paper', mv > .5 ? CC[3] : CC[2], f > .94 ? (1 - f) / .06 : f < .06 ? f / .06 : 1);
  R(0, 68, 168, 16, '#05070f'); put(text(typed || ' ', '#8be28b'), 3, 71); if (mod(t, .8) < .5) R(4 + typed.length * 6, 72, 4, 7, '#8be28b');
}
