// Wraps pixel layers and a little CSS animation into a standalone SVG.
import { Buf, paths, indexedPng } from './lib.mjs';
// A still layer. It is a bitmap at one pixel per pixel, scaled up with hard edges.
export const still = (b, attr = '') => `<image${attr ? ' ' + attr : ''} width="${b.w}" height="${b.h}" style="image-rendering:pixelated" href="data:image/png;base64,${indexedPng(b).toString('base64')}"/>`;
export const layer = (b, attr = '') => `<g${attr ? ' ' + attr : ''}>${paths(b)}</g>`;
export const spr = (art, pal, x, y, attr = '', o = {}) => { const b = new Buf(art[0].length + 2, art.length + 2).sprite(art, pal, 1, 1, o); return `<g transform="translate(${x - 1} ${y - 1})">${layer(b, attr)}</g>`; };
// Flip-book: each frame is a group, shown for its share of the cycle plus a
// hair, so rounding can never leave a moment with no frame showing.
export const flip = (name, frames, sec) => ({
  css: `.${name}{animation:${name} ${+sec.toFixed(4)}s steps(1) infinite;opacity:0}.${name}0{opacity:1}@keyframes ${name}{0%{opacity:1}${+(100 / frames.length + 0.1).toFixed(3)}%,100%{opacity:0}}` + frames.map((_, i) => `.${name}${i}{animation-delay:${+((i * sec) / frames.length - sec).toFixed(3)}s}`).join(''),
  svg: frames.map((f, i) => `<g class="${name} ${name}${i}">${f}</g>`).join(''),
});
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function doc({ w, h, title, css = '', body, scale = 1 }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>`;
}
