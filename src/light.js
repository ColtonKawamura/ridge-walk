/* ---------- the visitor's own time of day ----------
   One number drives the whole look: 0 afternoon, .35 golden hour, .55 sunset, .78 blue hour, 1 night.
   Mornings run the same light backwards. Hours are local clock time. */
const DAY = [[0, 1], [4.5, 1], [5.6, .8], [6.4, .57], [7.3, .36], [8.6, .14], [12, 0], [15.5, .1], [17.2, .35], [18.4, .55], [19.4, .78], [21, .96], [22, 1], [24, 1]];
function lightAt(hour) {
  const h = mod(hour, 24), i = DAY.findIndex((d, k) => k && h <= d[0]), [h0, a] = DAY[i - 1], [h1, b] = DAY[i];
  return lerp(a, b, (h - h0) / (h1 - h0));
}
const lightName = v => v < .2 ? 'Afternoon' : v < .45 ? 'Golden hour' : v < .66 ? 'Sunset' : v < .9 ? 'Blue hour' : 'Night';
