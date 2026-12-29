// node art/build.mjs  ->  writes every image in ../assets
import fs from 'node:fs';
import { doc } from './svg.mjs';
import { banner } from './banner.mjs';
import { W, H } from './room.mjs';
import { all } from './cards.mjs';
const OUT = new URL('../assets/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const save = (n, s) => { fs.writeFileSync(new URL(n, OUT), s); console.log(n.padEnd(26), (s.length / 1024).toFixed(0) + ' KB'); };
for (const [name, day] of [['dark', false], ['light', true]]) {
  const b = banner(day);
  save(`banner-${name}.svg`, doc({ w: W, h: H, scale: 2, title: `Constantine Macris, in neon on the wall of a cosy pixel-art room${day ? ' on a bright morning' : ' at night'}. Someone codes at a desk with the Chicago skyline out the window, while characters from their games run loose: tiny taxis circle a road rug in front of an orange cat, a hero smashes pots on the bookshelf, and a small ship orbits a planet lamp.`, css: `svg{shape-rendering:crispEdges}${b.css}`, body: `<clipPath id="r"><rect width="${W}" height="${H}" rx="6"/></clipPath><g clip-path="url(#r)">${b.body}</g>` }));
}
all(save);
