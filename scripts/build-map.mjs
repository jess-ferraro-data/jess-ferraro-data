// Projects Natural Earth (public domain) state outlines and capital cities
// into SVG coordinates for the animated tour map.
import { readFileSync, writeFileSync } from 'node:fs';
import { geoConicConformal, geoPath } from 'd3-geo';
const geo = JSON.parse(readFileSync(new URL('../data-src/aus.geojson', import.meta.url)));
geo.features = geo.features.filter((f) => f.properties.name !== 'Jervis Bay Territory');
const W = 640, H = 560;
const proj = geoConicConformal().rotate([-133, 0]).parallels([-18, -36]).fitExtent([[10, 10], [W - 10, H - 10]], geo);
const path = geoPath(proj).digits(1);
const states = geo.features.map((f) => ({ name: f.properties.name, d: path(f) }));
const cities = {
  S: ['Sydney', 151.21, -33.87], M: ['Melbourne', 144.96, -37.81], B: ['Brisbane', 153.03, -27.47],
  P: ['Perth', 115.86, -31.95], A: ['Adelaide', 138.6, -34.93], C: ['Canberra', 149.13, -35.28],
  H: ['Hobart', 147.33, -42.88], D: ['Darwin', 130.84, -12.46],
};
const out = { w: W, h: H, states, cities: Object.fromEntries(Object.entries(cities).map(([k, [n, lon, lat]]) => {
  const [x, y] = proj([lon, lat]); return [k, { name: n, x: +x.toFixed(1), y: +y.toFixed(1) }];
})) };
writeFileSync(new URL('../app/stories/who-gets-the-tour/map.json', import.meta.url), JSON.stringify(out));
console.log(JSON.stringify(out.cities), JSON.stringify(out).length);
