// node art/build.mjs  ->  writes every image in ../assets
import fs from 'node:fs';
import { Buf } from './lib.mjs';
import { layer, still, spr, flip, doc } from './svg.mjs';
import { build, FIRE, W, H } from './banner.mjs';
const OUT = new URL('../assets/', import.meta.url); fs.mkdirSync(OUT, { recursive: true });
const save = (n, s) => { fs.writeFileSync(new URL(n, OUT), s); console.log(n.padEnd(26), (s.length / 1024).toFixed(0) + ' KB'); };
const F = { o: '#ff9a3c', O: '#bf5f1c', r: '#ef5367', f: '#ff7a2c', y: '#ffd45e', W: '#fff6d8' };

function banner(m) {
  const S = build(m), dusk = m === 'dusk';
  const fire = flip('f', FIRE.map((f) => spr(f, F, S.fx - 4, S.gy - 6)), 0.75);
  const T = S.tail, tail = flip('t', [T[0], T[0], T[1], T[2], T[1], T[0]].map((f) => spr(f, F, S.catX - 1, S.catY)), 3);
  const puff = (i, x, w) => `<g class="p p${i}"><path fill="${dusk ? '#5a5570' : '#ffffff'}" d="M${S.fx + x} ${S.gy - 10}h${w}v${w}h-${w}z"/></g>`;
  let css = `svg{shape-rendering:crispEdges}${fire.css}${tail.css}.p{opacity:0;animation:p 4s steps(8) infinite}.p1{animation-delay:-1.25s}.p2{animation-delay:-2.75s}@keyframes p{0%{opacity:.8;transform:none}100%{opacity:0;transform:translate(5px,-24px)}}.c{animation:c 160s steps(16) infinite alternate}@keyframes c{from{transform:translateX(-8px)}to{transform:translateX(8px)}}`;
  let up = '', over = '';
  if (dusk) {
    css += `.s{animation:s 5s steps(1) infinite}.s1{animation-delay:-1.7s;animation-duration:6.5s}.s2{animation-delay:-3.1s;animation-duration:8s}@keyframes s{0%{opacity:1}62%{opacity:.35}74%{opacity:1}}.m{opacity:0;animation:m 13s steps(8) infinite}@keyframes m{0%,91%{opacity:0;transform:none}92%{opacity:1}96%{opacity:0;transform:translate(70px,28px)}100%{opacity:0;transform:translate(70px,28px)}}.y{opacity:0;animation:y 6s steps(1) infinite}@keyframes y{0%{opacity:0}40%{opacity:1}52%{opacity:0}60%{opacity:1}72%{opacity:0}}`;
    up = S.stars.map((b, i) => layer(b, `class="s s${i}"`)).join('') + layer(S.stars.moon);
    const st = new Buf(W, H); for (let i = 0; i < 15; i++) st.set(36 + i, 44 + Math.floor(i * 0.4), i > 12 ? '#fffaf0' : i > 7 ? '#c9cfe8' : '#6a76a6'); up += layer(st, 'class="m"');
    over = [[196, 176], [214, 170], [247, 178], [289, 172], [313, 176], [72, 176], [333, 166]].map(([x, y], i) => `<path class="y" style="animation-delay:-${(i * 1.7) % 6}s" fill="#ffe27a" d="M${x} ${y}h1v1h-1z"/>`).join('');
  } else {
    css += '.b{animation:b 24s steps(8) infinite alternate}@keyframes b{from{transform:none}to{transform:translate(-8px,8px)}}';
    up = `<g transform="translate(362 14)">${layer(S.extra.balloon, 'class="b"')}</g>`;
  }
  const alt = `Constantine Macris. Pixel-art mountains at ${dusk ? 'dusk' : 'dawn'}: a person and an orange cat sit by a campfire, looking out at snowy peaks and a small Greek temple.`;
  return doc({ w: W, h: H, scale: 2, title: alt, css, body: `<clipPath id="r"><rect width="${W}" height="${H}" rx="6"/></clipPath><g clip-path="url(#r)">${still(S.sk)}${up}${still(S.cl, 'class="c"')}${still(S.land)}${[puff(0, 0, 1), puff(1, 1, 2), puff(2, -1, 1)].join('')}${fire.svg}${tail.svg}${over}${still(S.nb)}</g>` });
}
if (!process.argv[2] || process.argv[2] === 'banner') { save('banner-dark.svg', banner('dusk')); save('banner-light.svg', banner('dawn')); }
if (!process.argv[2] || process.argv[2] === 'cards') try { const c = await import('./cards.mjs'); c.all(save); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
