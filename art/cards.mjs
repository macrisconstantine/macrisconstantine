import { doc, esc, layer, still } from './svg.mjs';
import { Buf } from './lib.mjs';
import * as S from './scenes.mjs';
import { FRAMES } from './cat-run.mjs';
import { footer, FW, FH } from './footer.mjs';
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const THEME = {
  dark: { bg: '#151b23', line: '#3d444d', ink: '#f0f6fc', dim: '#9198a1', go: '#ff9d7a' },
  light: { bg: '#ffffff', line: '#d1d9e0', ink: '#1f2328', dim: '#59636e', go: '#b3372b' },
};
// The sprite's own shapes in a brighter coat, so the cat reads against asphalt.
const COAT = { a: '#4a1a16', b: '#5e2418', c: '#7c3218', d: '#4a1a16', e: '#cf6424', f: '#ec8432', g: '#ffa648' };

export const CARDS = [
  { id: 'taxi-cat-gets-big', scene: S.getsbig, title: 'Taxi Cat Gets Big', go: 'Source', text: ['Dodge taxis for cash, buy upgrades, and grow until', 'the whole city fits under your paws. JavaScript.'] },
  { id: 'pots-of-pottimea', scene: S.pottimea, title: 'Pots of Pottimea', go: 'Source and build', text: ['A Zelda-inspired action RPG I designed and built', 'on my own in Unity and C#, over one semester.'] },
  { id: 'llm-companion', scene: S.companion, title: 'A companion with a local LLM', go: 'Source and build', text: ["For my capstone I gave Pottimea's companion a 7B", "language model that runs on the player's own PC."] },
  { id: 'physics-in-space', scene: S.space, title: 'Debunking Physics in Space', go: 'Play in browser', text: ['Fly a ship between planets in a universe whose', 'physical laws you can change. Unity and WebGL.'] },
  { id: 'interviews-thesis', scene: S.thesis, title: 'Detecting depression', go: 'Source', text: ['My honors thesis: LSTM classifiers compared with', 'local LLMs on 189 clinical interview transcripts.'] },
  { id: 'taxi-cat', scene: () => S.taxicat(FRAMES.map((f) => new Buf(22, 11).sprite(f, COAT, 0, 0))), title: 'Taxi Cat', go: 'Get it on Google Play', text: ["You're a cat, and you dodge taxis for as long as you", 'can. Java, free on Google Play since 2023.'] },
];

const W = 408, AH = S.SH * 2, CH = AH + 88;
function card(c, theme) {
  const t = THEME[theme], s = c.scene(), id = c.id.replace(/\W/g, '');
  const css = `text{font-family:${FONT}}.px{shape-rendering:crispEdges}${s.css}`;
  return doc({ w: W + 2, h: CH, title: `${c.title}. ${c.text.join(' ')}`, css, body: `<g transform="translate(1 0)">` +
    `<clipPath id="r"><path d="M0 ${AH}V12a12 12 0 0 1 12-12H${W - 12}a12 12 0 0 1 12 12V${AH}z"/></clipPath><rect x=".5" y=".5" width="${W - 1}" height="${CH - 1}" rx="11.5" fill="${t.bg}"/><g clip-path="url(#r)"><g class="px" transform="translate(-4 0) scale(2)">${s.body}</g></g><rect x=".5" y=".5" width="${W - 1}" height="${CH - 1}" rx="11.5" fill="none" stroke="${t.line}"/>` +
    `<text x="16" y="${AH + 29}" font-size="17" font-weight="600" fill="${t.ink}">${esc(c.title)}</text><text x="${W - 16}" y="${AH + 29}" font-size="14" font-weight="500" text-anchor="end" fill="${t.go}">${esc(c.go)}</text>` +
    c.text.map((l, i) => `<text x="16" y="${AH + 52 + i * 20}" font-size="14.5" fill="${t.dim}">${esc(l)}</text>`).join('') + '</g>' });
}

// ---- buttons, built like keys on a game console ----
const ICON = {
  pad: ['..kkkkkkkkk..', '.kwwwwwwwwwk.', 'kwwkwwwwwrwwk', 'kwkkkwwwrwrwk', 'kwwkwwwwwrwwk', 'kwwwwwwwwwwwk', 'kwwwkkkkkwwwk', 'kwwk.....kwwk', '.kk.......kk.'],
  in: ['kk.........', 'kk.........', '...........', 'kk.kkkkkk..', 'kk.kkkkkkk.', 'kk.kk...kk.', 'kk.kk...kk.', 'kk.kk...kk.', 'kk.kk...kk.'],
  tube: ['.rrrrrrrrrrr.', 'rrrrrrrrrrrrr', 'rrrrrKrrrrrrr', 'rrrrrKKKrrrrr', 'rrrrrKKKKrrrr', 'rrrrrKKKrrrrr', 'rrrrrKrrrrrrr', 'rrrrrrrrrrrrr', '.rrrrrrrrrrr.'],
  mail: ['kkkkkkkkkkkkk', 'kkwwwwwwwwwkk', 'kwkwwwwwwwkwk', 'kwwkwwwwwkwwk', 'kwwwkwwwkwwwk', 'kwwwwkkkwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kkkkkkkkkkkkk'],
};
export const BUTTONS = [{ id: 'portfolio', label: 'Play my portfolio', icon: 'pad', w: 204, main: true }, { id: 'youtube', label: 'YouTube', icon: 'tube', w: 137 }, { id: 'linkedin', label: 'LinkedIn', icon: 'in', w: 134 }, { id: 'email', label: 'Email', icon: 'mail', w: 116 }];
function button(b, theme) {
  const dark = theme === 'dark', C = b.main ? { f: '#c93f33', hi: '#ee7a55', lo: '#7c2430', ink: '#ffffff', k: '#ffffff', w: '#c93f33', r: '#ffd45e' } : dark ? { f: '#212830', hi: '#3d444d', lo: '#0d1117', ink: '#f0f6fc', k: '#f0f6fc', w: '#212830', r: '#e8443a', K: '#ffffff' } : { f: '#f6f8fa', hi: '#ffffff', lo: '#c3ccd5', ink: '#1f2328', k: '#1f2328', w: '#f6f8fa', r: '#d9342b', K: '#ffffff' };
  const h = 44, line = b.main ? '#5a1622' : dark ? '#4b535d' : '#aeb8c2', p = 2, w = b.w;
  const cut = (x, y, W, H) => `M${x + p * 2} ${y}h${W - p * 4}v${p}h${p}v${p}h${p}v${H - p * 4}h-${p}v${p}h-${p}v${p}h-${W - p * 4}v-${p}h-${p}v-${p}h-${p}v-${H - p * 4}h${p}v-${p}h${p}z`;
  const ic = new Buf(13, 9).sprite(b.main ? ICON[b.icon].map((r) => r.replace(/k/g, 'K').replace(/w/g, 'k').replace(/K/g, 'w')) : ICON[b.icon], b.main ? { k: C.k, w: null, r: C.w } : C, 0, 0), iw = ICON[b.icon][0].length * 2;
  return doc({ w, h, title: b.label, css: `text{font-family:${FONT}}`, body: `<path fill="${line}" d="${cut(0, 0, w, h)}"/><path fill="${C.lo}" d="${cut(2, 2, w - 4, h - 4)}"/><path fill="${C.f}" d="${cut(2, 2, w - 4, h - 8)}"/><path fill="${C.hi}" d="M6 2h${w - 12}v2h-${w - 12}z"/><g transform="translate(18 12) scale(2)" shape-rendering="crispEdges">${layer(ic)}</g><text x="${18 + iw + 11}" y="26.5" font-size="15" font-weight="600" fill="${C.ink}">${b.label}</text>` });
}

export function all(save) {
  for (const t of ['dark', 'light']) {
    for (const c of CARDS) save(`${c.id}-${t}.svg`, card(c, t));
    for (const b of BUTTONS) save(`button-${b.id}-${t}.svg`, button(b, t));
    const f = footer(t === 'dark' ? 'night' : 'day');
    save(`footer-${t}.svg`, doc({ w: FW, h: FH + 8, scale: 2, title: `The Chicago skyline at ${t === 'dark' ? 'dusk' : 'dawn'}, with an L train passing and an orange cat asleep on a rooftop.`, css: `svg{shape-rendering:crispEdges}${f.css}`, body: `<clipPath id="r"><rect width="${FW}" height="${FH + 8}" rx="6"/></clipPath><g clip-path="url(#r)">${still(f.top)}<g transform="translate(0 8)">${f.body}</g></g>` }));
  }
}
