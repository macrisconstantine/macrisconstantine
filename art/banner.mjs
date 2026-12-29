import { Buf, noise2, bayer, rng, mix } from './lib.mjs';
import { lettering } from './letters.mjs';
import { range, pick } from './terrain.mjs';
export const W = 423, H = 200;

export const MOOD = {
  dusk: {
    sky: ['#0b1226', '#101a35', '#182545', '#243253', '#343f62', '#4b4a6c', '#6b5673', '#935f73', '#bd6d6c', '#dd8a68', '#f0ab72'],
    cloud: ['#2a3557', '#4a4a6d', '#7d5a73', '#b56a6f'],
    rock: ['#141a33', '#1c2544', '#283356', '#3a4568', '#54597b', '#7a6d88'],
    snow: ['#4a5680', '#6b789f', '#97a0be', '#d1b3b8', '#f6cdb4'],
    slope: ['#1c0c1f', '#32101f', '#521828', '#7c2430', '#a83636', '#d2543f', '#ee8050'],
  },
  dawn: {
    sky: ['#7db7de', '#8ec3e4', '#a0cee8', '#b4d9ea', '#c8e2ea', '#dbe9e6', '#ebecdd', '#f6ead0', '#fce3c0', '#fdd8ae', '#fccb9c'],
    cloud: ['#c6dfeb', '#deeaee', '#f3f2ec', '#fffaf0'],
    rock: ['#5a6d96', '#6d80a6', '#8193b5', '#98a7c3', '#b3bbcf', '#d0cdd6'],
    snow: ['#a3b8d6', '#bfd0e4', '#dbe5ef', '#f3f3f2', '#fffaf0'],
    slope: ['#5c2436', '#7c2e3a', '#a03e3e', '#c25545', '#dc7450', '#ee9862', '#f8bd80'],
  },
};

export function mountains(m, seedA = 11, seedB = 5) {
  const P = MOOD[m];
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const far = range({ w: W, h: H, seed: seedA, oct: 5, horizon: 130, focal: 300, z0: 900, z1: 1900, cam: 60, amp: 560, base: -80, freq: 0.0021, sun: [-0.9, 0.3, -0.28],
    env: (x, z) => sm(850, 1500, z) * (1 - 0.35 * sm(1500, 1900, z)) * (0.92 + 0.12 * Math.sin(x * 0.0041 + 1.2)),
    shade: ({ y, h, lam, slope, conc, d }) => {
      const haze = sm(104, 146, y), t = lam * 0.86 - conc * 0.55 + 0.2 + d * 0.12;
      if (h + slope * 170 + d * 22 - conc * 50 > 268) return pick(P.snow, t * 0.95);
      return pick(P.rock, t * 0.72 * (1 - haze * 0.5) + haze * 0.42);
    } });
  const near = range({ w: W, h: H, seed: seedB, oct: 5, horizon: 130, focal: 300, z0: 230, z1: 640, cam: 95, amp: 165, base: -24, freq: 0.0047, sun: [-0.92, 0.26, -0.22],
    env: (x, z) => sm(200, 470, z) * (0.42 + 0.78 * sm(-160, 330, x + (z - 420) * 0.2)) * (1 + 0.25 * sm(-150, -420, x)),
    shade: ({ y, lam, conc, d }) => pick(P.slope, lam * 0.78 - conc * 0.6 + 0.16 + d * 0.11 - sm(130, 185, y) * 0.22) });
  return { far, near };
}

export function sky(m) {
  const P = MOOD[m], n = noise2(77), n2 = noise2(78), b = new Buf(W, H), k = P.sky.length;
  return b.fill((x, y) => { const t = Math.pow(Math.min(1, y / 118), 1.25) * (k - 1) + n(x * 0.012, y * 0.05) * 0.55, i = Math.floor(t + (bayer(x, y) - 0.5) * 0.42 + 0.5); return P.sky[Math.max(0, Math.min(k - 1, i))]; });
}

// ---------- foreground ----------
const INK = {
  dusk: { g: ['#080a17', '#0d1022', '#151a35', '#252c54'], fire: ['#3a1a24', '#6a2c26', '#a34c2b'], trunk: '#0a0712', rim: '#b0584a', star: ['#fff4e2', '#b9c4e6', '#7d8bbb'], name: ['#fffaf2', '#fff3e6', '#ffecda', '#ffe4cd'], nameShade: '#0a0f22', out: '#0a0d1b' },
  dawn: { g: ['#1d3b33', '#28503c', '#386844', '#58874c'], fire: ['#4a6c42', '#8a8a4a', '#c8a050'], trunk: '#2c2a2a', rim: '#c8c86a', star: [], name: ['#1e2a55', '#1e2a55', '#1e2a55', '#1e2a55'], nameShade: null, out: '#1a2f2c' },
};
export function pine(b, cx, base, h, C, r, lit = 1) {
  const top = base - h, tier = Math.max(4, Math.round(h / 6.5));
  for (let y = 0; y < h - 2; y++) {
    const k = (y % tier) / tier, wide = 0.5 + (y / h) * h * 0.25 * (0.55 + 0.6 * k), l = Math.round(wide + r() * 1.3), q = Math.round(wide + r() * 1.3);
    for (let x = -l; x <= q; x++) { const e = lit < 0 ? q - x : x + l; b.set(cx + x, top + y, e < 1 + k * 2 && y > 2 ? C[2] : k > 0.7 ? C[0] : e < l * 0.7 ? C[1] : C[0]); }
  }
  b.set(cx, top - 1, C[1]).rect(cx - (h > 30 ? 1 : 0), base - 2, h > 30 ? 3 : 1, 5, C[0]);
}
const PEOPLE = {
  h: '#35251c', H: '#54392a', s: '#f2c9a0', S: '#cf9a6c', g: '#4fd98a', G: '#2a8a56', '2': '#342a4e', '3': '#4a3d6b', o: '#ff9a3c', O: '#bf5f1c', l: '#ffc27a', w: '#ffe9cf', n: '#a8703f', N: '#6b4426', y: '#ffd45e', r: '#ef5367', f: '#ff7a2c', W: '#fff6d8',
};
export const SIT = ['...hhhhhh...', '..hhhhhhHh..', '..hhhhhhHH..', '..hhhhhhhH..', '..shhhhhhs..', '...hhhhhh...', '....SSSS....', '..Ggggggll..'.replace(/l/g, 'g'), '.Ggggggggggg'.slice(0, 12), '.GgGgggggGgg', '.GgGgggggGgg', '.GsGgggggGsg', '..22222222..', '.2222222233.'];
export const CATB = ['.O......o.', '.Oo....oo.', '.Ooooooool'.slice(0, 10), '.OoOooOool', '.Ooooooool', '..Oooooo..', '..Oooooo..', '.OoOoooool', '.Oooooooll', 'OoOooooool', 'Ooooooooll', '.Ooooooo..'];
export const TAIL = [['....', '....', '...o', '..oo', 'oOo.', 'ooo.'], ['...o', '...o', '..oo', '..oO', 'ooo.', 'oo..'], ['..o.', '...o', '...o', '..Oo', 'ooo.', 'oo..']];
export const FIRE = [
  ['....r....', '...rf....', '...ffr...', '..rfyf...', '..fyyfr..', '.rfyWyf..', '.fyWWyfr.', '.rfyWyf..'],
  ['.....r...', '....fr...', '..r.ff...', '..ffyfr..', '..fyyyf..', '.rfyWyfr.', '.fyWWWyf.', '..fyWyfr.'],
  ['...r.....', '...fr.r..', '...fff...', '..rfyfr..', '.rfyyyf..', '.fyyWyf..', '.fyWWWyfr', '.rfyWyf..'],
];
const LOGS = ['n..NNN..n', 'NnnnNnnnN', '.NN...NN.'];
const TEMPLE = ['.........cc.........', '......cccccccc......', '...cccccccccccddd...', '.cccccccccccccccddd.', 'cccccccccccccccccddd', '.dddddddddddddddddd.', '.cd.cd.cd.cd.cd.cd..', '.cd.cd.cd.cd.cd.cd..', '.cd.cd.cd.cd.cd.cd..', '.cd.cd.cd.cd.cd.cd..', '.cd.cd.cd.cd.cd.cd..', '.ccccccccccccccccdd.', 'cccccccccccccccccddd'];
const BALLOON = ['....rrrrrr....', '..RrrwwrrrrR..', '.RrrwwwwrrrrR.', '.RrrwwwwrrrrR.', 'RrrrwwwwrrrrRR', 'RrrrwwwwrrrrRR', 'RrrrwwwwrrrrRR', '.RrrwwwwrrrRR.', '.RrrrwwrrrrRR.', '..RrrwwrrrRR..', '...RrwwrrRR...', '....RwwrRR....', '.....n..n.....', '.....n..n.....', '.....NnnN.....', '.....NNNN.....'];

export function despeckle(b, set) {
  const S = new Set(set), o = b.d.slice();
  for (let y = 1; y < b.h - 1; y++) for (let x = 1; x < b.w - 1; x++) { const c = o[y * b.w + x]; if (!c || !S.has(c)) continue; let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && S.has(o[(y + j) * b.w + x + i])) n++; if (n < 2) b.d[y * b.w + x] = o[y * b.w + x - W + 0] && !S.has(o[(y + 1) * b.w + x]) ? o[(y + 1) * b.w + x] : o[y * b.w + x - 1]; }
}

export function build(m, seedA = 23, seedB = 8) {
  const P = MOOD[m], K = INK[m], r = rng(9), { far, near } = mountains(m, seedA, seedB);
  despeckle(far, P.snow);
  const land = new Buf(W, H); land.blit(far).blit(near);
  // temple on the crimson ridge
  const tx = 225; let ty = 999; for (let x = tx; x < tx + 20; x++) ty = Math.min(ty, near.top[x]);
  const tp = m === 'dusk' ? { c: '#ffd9ae', d: '#9c5560' } : { c: '#fff8ea', d: '#c79a94' };
  ty += 3; for (let x = tx - 1; x < tx + 21; x++) for (let y = ty + 2; y < near.top[x]; y++) land.set(x, y, P.slope[x < tx + 9 ? 4 : 2]);
  land.sprite(TEMPLE, tp, tx, ty - 11);
  // foreground hill
  const n = noise2(3), campX = 116, ground = (x) => { const c = Math.exp(-(((x - campX) / 44) ** 2)); return Math.round((182 + n(x * 0.02, 1) * 6 - 13 * Math.exp(-((x / 70) ** 2)) - 20 * Math.exp(-(((x - W) / 80) ** 2))) * (1 - c) + 181 * c); };
  const fg = new Buf(W, H);
  for (let i = 0; i < 26; i++) { const x = Math.round(150 + r() * 190), h = 9 + r() * 13; pine(fg, x, ground(x) + 3, Math.round(h), [K.g[1], K.g[2], K.g[3]], r); }
  for (let x = 0; x < W; x++) for (let y = ground(x); y < H; y++) { const e = y - ground(x), t = e < 1 ? 2 : e < 3 + bayer(x, y) * 3 ? 1 : 0; fg.set(x, y, K.g[t]); }
  for (const [x, h] of [[4, 58], [17, 74], [31, 50], [43, 34], [56, 24], [338, 26], [352, 38], [366, 52], [384, 70], [401, 60], [417, 82], [374, 34], [22, 38], [409, 40]]) pine(fg, x, ground(x) + 6, h, K.g, r, x < 200 ? -1 : 1);
  // firelight on the ground
  const fx = 131, gy = 181;
  for (let y = gy - 1; y < gy + 14; y++) for (let x = fx - 46; x < fx + 46; x++) { if (y < ground(x)) continue; const d = Math.hypot((x - fx) / 42, (y - gy - 1) / 11), v = (1 - d) * 3 + bayer(x, y) - 0.6; if (v > 0) fg.set(x, y, K.fire[Math.min(2, Math.floor(v))]); }
  fg.sprite(SIT, PEOPLE, 98, gy - 12, { outline: K.out }).sprite(CATB, PEOPLE, 112, gy - 10, { outline: K.out });
  fg.sprite(LOGS, PEOPLE, fx - 4, gy + 1, { outline: K.out });
  land.blit(fg);
  const sk = sky(m); for (let i = 0; i < sk.d.length; i++) if (land.d[i]) sk.d[i] = null;
  // clouds
  const cn = noise2(41), cl = new Buf(W, H);
  cl.fill((x, y) => { const band = Math.exp(-(((y - 84) / 13) ** 2)), v = cn(x * 0.014, y * 0.11) + cn(x * 0.04, y * 0.25) * 0.4 + band * 0.62 - 0.72 + (bayer(x, y) - 0.5) * 0.06; const u = cn(x * 0.014, (y + 2) * 0.11) + cn(x * 0.04, (y + 2) * 0.25) * 0.4; if (v < 0 || y < 60) return null; const e = v - (u + band * 0.62 - 0.72); return v < 0.07 ? P.cloud[1] : e > 0.02 || v > 0.3 ? P.cloud[3] : P.cloud[2]; });
  // name
  const nm = lettering('Constantine Macris'), nx = Math.round((W - nm.w) / 2), ny = 21, nb = new Buf(W, H);
  if (K.nameShade) for (const [x, y] of nm.px) { nb.set(nx + x + 1, ny + y + 1, K.nameShade); nb.set(nx + x + 1, ny + y + 2, K.nameShade); }
  for (const [x, y] of nm.px) nb.set(nx + x, ny + y, K.name[Math.min(3, Math.floor(y / 5))]);
  // stars
  const stars = [new Buf(W, H), new Buf(W, H), new Buf(W, H)];
  if (K.star.length) for (let i = 0; i < 95; i++) { const x = 3 + Math.floor(r() * (W - 6)), y = 3 + Math.floor(r() * r() * 88); if (land.get(x, y) || (y > 14 && y < 46 && x > nx - 6 && x < nx + nm.w + 6)) continue; const s = stars[i % 3], c = K.star[Math.floor(r() * 3)]; s.set(x, y, c); if (i % 13 === 0) s.set(x - 1, y, K.star[2]).set(x + 1, y, K.star[2]).set(x, y - 1, K.star[2]).set(x, y + 1, K.star[2]).set(x, y, K.star[0]); }
  if (m === 'dusk') { const c = new Buf(W, H); c.disc(368, 24, 8, '#ffeccb'); for (let y = 0; y < 60; y++) for (let x = 340; x < 400; x++) if (Math.hypot(x - 364, y - 21.5) < 7.6) c.clear(x, y); stars.moon = c; }
  const extra = {}; if (m === 'dawn') { extra.balloon = new Buf(16, 18).sprite(BALLOON, { r: '#e0524a', R: '#a8323e', w: '#fff1dc', n: '#8a5a3a', N: '#5e3b28' }, 1, 1); }
  return { sk, stars, cl, land, nb, extra, fx, gy, tail: TAIL, catX: 122, catY: gy - 5, nx, ny };
}
