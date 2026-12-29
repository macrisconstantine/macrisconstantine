// The banner: my room, with everything I've made loose in it.
// Things are painted in their daytime colours on `A`; anything that gives off
// light goes on `E`. One lighting pass then turns that into night or morning.
import { Buf, bayer, noise2, rng, hex, toHex } from './lib.mjs';
import { neon } from './neon.mjs';
import { text } from './font.mjs';
import { skyline } from './footer.mjs';
export const W = 423, H = 214, FLOOR = 152;
export const WIN = { x: 112, y: 42, w: 200, h: 62 };
const g2 = (x, y, cx, cy, rx, ry = rx) => Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry));

export const WOOD = { h: '#c98a55', m: '#a2673c', d: '#7a4a2c', k: '#4f2e1f' };
const frame = (b, x, y, w, h, c, hi, lo) => b.rect(x, y, w, h, c).rect(x, y, w, 1, hi).rect(x, y, 1, h, hi).rect(x, y + h - 1, w, 1, lo).rect(x + w - 1, y, 1, h, lo);

// Greek pots, drawn as profiles: half-widths from top to bottom.
export function amphora(b, cx, base, prof, { clay = '#d9793b', hi = '#f2a765', lo = '#a14f26', ink = '#2b1a1a', bands = [], handles = null, black = false } = {}) {
  const top = base - prof.length, body = black ? ink : clay, L = black ? '#5a3a34' : hi, D = black ? '#160d10' : lo;
  prof.forEach((r, j) => { for (let x = -r; x <= r; x++) b.set(cx + x, top + j, x <= -r + 1 && r > 1 ? L : x >= r - 1 && r > 2 ? D : body); });
  for (const [j, kind] of bands) { const r = prof[j]; for (let x = -r; x <= r; x++) { if (kind === 'line') b.set(cx + x, top + j, black ? clay : ink); if (kind === 'key' && (x + r) % 4 < 3) { b.set(cx + x, top + j, black ? clay : ink); if ((x + r) % 4 === 0) b.set(cx + x, top + j + 1, black ? clay : ink); if ((x + r) % 4 === 2) b.set(cx + x, top + j + 2, black ? clay : ink); } if (kind === 'wave') b.set(cx + x, top + j + ((x + r) % 4 < 2 ? 0 : 1), black ? clay : ink); } }
  if (handles) for (const s of [-1, 1]) for (const [dx, dy] of handles) b.set(cx + s * dx, top + dy, s < 0 ? L : D);
  return b;
}

export function room(day) {
  const A = new Buf(W, H), E = new Buf(W, H), n = noise2(12), r = rng(4);
  // ---- walls and floor
  A.fill((x, y) => { if (y < FLOOR - 34) return (Math.floor(x / 9) % 2 ? '#5f9f96' : '#589890'); if (y < FLOOR) { const px = x % 30, yy = y - (FLOOR - 34); return yy < 2 ? '#8cc4b6' : yy === 2 ? '#336660' : yy > 28 ? (yy === 29 ? '#8cc4b6' : '#4c8a82') : px === 4 || (yy === 6 && px > 4 && px < 27) ? '#39706a' : px === 27 || (yy === 25 && px >= 4 && px < 27) ? '#74b0a5' : '#4a8780'; } return null; });
  const rows = [FLOOR, 156, 161, 167, 174, 182, 191, 201, H]; for (let k = 0; k < rows.length - 1; k++) { let x = -Math.floor(r() * 50); while (x < W) { const w = 46 + Math.floor(r() * 40), v = r(), c = v < 0.33 ? '#b87848' : v < 0.66 ? '#ad6e41' : '#c08250'; for (let y = rows[k]; y < rows[k + 1]; y++) for (let i = 0; i < w - 1; i++) A.set(x + i, y, n((x + i) * 0.05, y * 1.3) > 0.42 ? '#a0633a' : c); for (let y = rows[k]; y < rows[k + 1]; y++) A.set(x + w - 1, y, '#7f4b2c'); x += w; } A.rect(0, rows[k], W, 1, k ? '#8a5432' : '#5e3823'); }

  // ---- window
  const { x: wx, y: wy, w: ww, h: wh } = WIN, sky = skyline(day ? 'day' : 'night'); const view = crop(sky.b, 78, 4, ww, wh); for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) A.clear(wx + i, wy + j);
  const T = '#efe2c8', TH = '#fff7e4', TL = '#b8a585'; A.rect(wx - 5, wy - 5, ww + 10, 5, T).rect(wx - 5, wy - 5, ww + 10, 1, TH).rect(wx - 5, wy, 5, wh, T).rect(wx - 5, wy, 1, wh, TH).rect(wx - 1, wy, 1, wh, TL).rect(wx + ww, wy, 5, wh, T).rect(wx + ww + 4, wy, 1, wh, TL).rect(wx - 1, wy - 1, ww + 2, 1, TL);
  const bars = new Buf(W, H); for (const x of [wx + 49, wx + 99, wx + 149]) bars.rect(x, wy, 3, wh, T).rect(x + 2, wy, 1, wh, TL); bars.rect(wx, wy + 17, ww, 2, T).rect(wx, wy + 18, ww, 1, TL);
  A.blit(bars);
  A.rect(wx - 9, wy + wh, ww + 18, 4, T).rect(wx - 9, wy + wh, ww + 18, 1, TH).rect(wx - 9, wy + wh + 3, ww + 18, 1, TL).rect(wx - 7, wy + wh + 4, ww + 14, 1, '#3d7a72');

  // ---- bookcase
  const bx = 10, by = 48, bw = 90, bb = 170; A.rect(bx + bw, by + 6, 3, bb - by - 6, '#3a6f69').rect(bx, by, bw, bb - by, WOOD.d); A.rect(bx + 3, by + 3, bw - 6, bb - by - 6, '#5a3524');
  const sh = [76, 105, 133, 165]; for (const y of sh) A.rect(bx, y, bw, 3, WOOD.m).rect(bx, y, bw, 1, WOOD.h).rect(bx + 3, y + 3, bw - 6, 1, '#3d2318');
  A.rect(bx, by, 3, bb - by, WOOD.m).rect(bx, by, 1, bb - by, WOOD.h).rect(bx + bw - 3, by, 3, bb - by, WOOD.d).rect(bx - 2, by - 3, bw + 4, 4, WOOD.m).rect(bx - 2, by - 3, bw + 4, 1, WOOD.h);
  // shelf 1: the pottery he is working his way through
  amphora(A, 23, 76, [3, 3, 2, 2, 2, 3, 5, 6, 7, 7, 7, 7, 6, 6, 5, 4, 3, 2, 3, 3], { bands: [[7, 'line'], [9, 'key'], [13, 'line']], handles: [[3, 2], [4, 2], [5, 3], [6, 4], [6, 5]] });
  amphora(A, 41, 76, [4, 4, 3, 3, 4, 5, 6, 6, 6, 5, 5, 4, 3, 2, 3], { black: true, bands: [[5, 'line'], [7, 'wave'], [10, 'line']], handles: [[4, 3], [5, 3], [6, 4], [6, 5]] });
  // shelf 2: books, a trophy, a game box
  let x = 14; const books = ['#d95f4a', '#efe2c8', '#4b8fe0', '#e8b04a', '#3f6f8f', '#c2577c', '#7fa67f', '#efe2c8', '#d9793b', '#4b5fa8']; books.forEach((c, i) => { const w = 3 + (i * 7) % 3, h = 17 + (i * 5) % 6; A.rect(x, 105 - h, w, h, c).rect(x, 105 - h, 1, h, mixc(c, '#ffffff', 0.3)).rect(x, 105 - h + 3, w, 1, mixc(c, '#000000', 0.35)).rect(x, 101, w, 1, mixc(c, '#000000', 0.35)); x += w; });
  for (let i = 0; i < 17; i++) A.rect(x + 1 + Math.round(i * 0.28), 88 + i, 4, 1, i === 3 || i === 13 ? '#7c3a2c' : '#c9523f'); // leaning book
  frame(A, 65, 85, 14, 20, '#2f7f5f', '#63c08f', '#1f5a44'); A.rect(67, 88, 10, 9, '#efe2c8').rect(70, 90, 4, 5, '#d9793b').rect(67, 100, 10, 2, '#efe2c8');
  A.rect(84, 92, 9, 5, '#f2c14e').rect(85, 97, 7, 2, '#d79a2b').rect(83, 93, 1, 3, '#f2c14e').rect(93, 93, 1, 3, '#d79a2b').rect(87, 99, 3, 3, '#d79a2b').rect(85, 102, 7, 3, '#4f2e1f').rect(85, 92, 1, 6, '#fff0b8');
  // shelf 3: a game of chess in progress
  A.rect(16, 130, 62, 3, '#efe2c8'); for (let i = 0; i < 8; i++) A.rect(16 + i * 8 - (i > 6 ? 0 : 0), 130, 4, 2, '#6b4630'); A.rect(16, 132, 62, 1, '#4f2e1f');
  const P = { pawn: ['.##.', '.##.', '####', '.##.', '.##.', '####'], rook: ['#.#.#', '#####', '.###.', '.###.', '.###.', '.###.', '#####', '#####'], king: ['..#..', '.###.', '..#..', '.###.', '#####', '.###.', '..#..', '.###.', '.###.', '#####', '#####'], queen: ['#.#.#', '#.#.#', '#####', '.###.', '..#..', '..#..', '.###.', '#####', '#####'], knight: ['..##..', '.####.', '######', '##.###', '...##.', '..###.', '.####.', '.#####'] };
  const piece = (k, px, white) => P[k].forEach((row, j) => [...row].forEach((c, i) => c === '#' && A.set(px + i, 130 - P[k].length + j, white ? (i === 0 || row[i - 1] === '.' ? '#fffaf0' : '#e5d3b0') : i === 0 || row[i - 1] === '.' ? '#6a5a72' : '#2c2433')));
  piece('rook', 17, 1); piece('king', 25, 1); piece('pawn', 33, 1); piece('pawn', 48, 0); piece('knight', 56, 0); piece('queen', 64, 0); piece('king', 72, 0);
  frame(A, 83, 122, 11, 11, '#6b4630', '#a2673c', '#4f2e1f'); A.rect(85, 124, 7, 7, '#fffaf0').rect(88, 125, 1, 3, '#2c2433').rect(88, 127, 3, 1, '#2c2433');
  // shelf 4: records, tennis balls, a console
  for (let i = 0; i < 17; i++) { const c = ['#2c2433', '#d95f4a', '#efe2c8', '#3f6f8f', '#e8b04a', '#2c2433', '#7fa67f'][(i * 5) % 7]; A.rect(14 + i * 2, 143, 2, 22, c).rect(14 + i * 2, 143, 1, 22, mixc(c, '#ffffff', 0.18)); }
  A.rect(52, 146, 9, 19, '#d8ecd0').rect(52, 146, 9, 3, '#3f6f8f').rect(60, 149, 1, 16, '#9fbfa0'); for (const y of [153, 160]) A.disc(56, y, 3, (i, j) => (i + j < -1 ? '#eaff8a' : '#c8e04a'));
  frame(A, 65, 155, 28, 10, '#d9d3c6', '#fffaf0', '#9a9184'); A.rect(67, 157, 24, 2, '#9a9184').rect(68, 161, 7, 2, '#5b5668').rect(78, 161, 3, 2, '#c9523f'); frame(A, 69, 147, 19, 8, '#4b4a5c', '#7c7a90', '#2c2433'); A.rect(72, 150, 3, 1, '#fffaf0').rect(73, 149, 1, 3, '#fffaf0').set(82, 151, '#ff7a5c').set(84, 149, '#e8b04a');
  // on top of the bookcase
  A.rect(14, 39, 14, 6, '#d9793b').rect(14, 39, 14, 2, '#f2a765').rect(26, 41, 2, 4, '#a14f26'); for (const [lx, ly] of [[13, 36], [17, 32], [21, 30], [25, 33], [29, 37], [10, 40], [32, 41], [34, 46], [35, 51], [33, 55], [8, 45], [7, 50]]) A.disc(lx, ly, 2.4, (i, j) => (i + j < 0 ? '#8fcf7a' : '#4f9a5c'));

  // ---- pictures over the bookcase
  const Q = new Buf(60, 26); frame(Q, 0, 0, 28, 24, '#efe2c8', '#fff7e4', '#b8a585'); Q.rect(3, 3, 22, 18, '#7cc0e8').rect(3, 13, 22, 4, '#3f7fc0').rect(3, 17, 22, 4, '#fffaf0'); Q.disc(11, 12, 4, (i, j) => (j > 0 ? null : i < -1 ? '#6aa0f0' : '#3560b8')).rect(6, 12, 11, 9, '#fffaf0').rect(15, 12, 2, 9, '#c8d6e4').rect(11, 6, 1, 3, '#fffaf0').rect(10, 16, 3, 5, '#3560b8').rect(18, 15, 7, 6, '#fffaf0').rect(20, 17, 2, 2, '#3560b8');
  for (let j = 0; j < 14; j++) Q.rect(33, 4 + j, Math.round(24 * (1 - Math.abs(j - 6.5) / 7)), 1, j < 7 ? '#e6bd55' : '#cfa23c'); Q.rect(33, 4, 2, 14, '#fffaf0'); text(Q, 'GT', 37, 7, '#22365c'); A.blit(Q, 36, 11);
  return { A, E, view, train: sky.tr, day };
}
export const mixc = (a, b, t) => { const p = hex(a), q = hex(b); return toHex(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
export const crop = (b, x, y, w, h) => { const o = new Buf(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.set(i, j, b.get(x + i, y + j)); return o; };

// ---- furniture in front of the wall
export function furnish({ A, E, day }) {
  const put = A.set.bind(A); A.set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c) E.clear(x, y); return put(x, y, c); };
  // olive tree in a Greek pot
  const ox = 118; A.rect(ox - 1, 120, 3, 38, '#8a6a4a').rect(ox - 1, 120, 1, 38, '#b8956a'); const lr = rng(21), tips = [[0, 98], [-8, 103], [9, 104], [-11, 112], [11, 113], [-4, 108], [5, 96], [6, 119], [-8, 120], [0, 113], [3, 106]];
  for (const [tx, ty] of tips) A.line(ox, 126, ox + tx, ty, '#8a6a4a');
  for (const [tx, ty] of tips) for (let i = 0; i < 30; i++) { const a = lr() * 6.28, d = Math.sqrt(lr()) * 6.2, px = Math.round(ox + tx + Math.cos(a) * d), py = Math.round(ty + Math.sin(a) * d * 0.85), c = py < ty - 2 ? '#c3dba0' : py < ty + 2 ? (lr() < 0.6 ? '#93b981' : '#7aa372') : '#5a8562'; if (lr() < 0.5) A.rect(px, py, 3, 1, c); else A.set(px, py, c).set(px + 1, py - 1, c).set(px + 2, py - 1, c); }
  for (const [px, py] of [[-9, 107], [7, 101], [9, 117], [-3, 115], [1, 95]]) A.rect(ox + px, py, 2, 2, '#4a3a5c').set(ox + px, py, '#9a88b8');
  amphora(A, ox, 173, [8, 8, 7, 7, 8, 9, 9, 9, 9, 8, 8, 7, 6, 5, 5, 6], { bands: [[4, 'line'], [6, 'key'], [10, 'line']] });
  // whiteboard with a small neural network
  frame(A, 331, 72, 44, 32, '#c9c4ba', '#f2eee4', '#8e887c'); A.rect(333, 74, 40, 28, '#f7f6f0').rect(342, 104, 22, 2, '#8e887c').rect(346, 103, 5, 1, '#d95f4a').rect(354, 103, 5, 1, '#3f7fc0');
  const L = [[340, [80, 88, 96]], [352, [78, 85, 92, 99]], [365, [84, 93]]]; for (let k = 0; k < 2; k++) for (const a of L[k][1]) for (const b of L[k + 1][1]) A.line(L[k][0], a, L[k + 1][0], b, '#b9c6d6'); L.forEach(([px, ys], k) => ys.forEach((py) => A.disc(px, py, 1.6, ['#3f7fc0', '#d9793b', '#4f9a5c'][k])));
  // sideboard with a turntable
  A.rect(332, 128, 44, 34, WOOD.m).rect(332, 128, 44, 1, WOOD.h).rect(332, 129, 44, 1, WOOD.d).rect(375, 128, 1, 34, WOOD.k).rect(335, 133, 38, 26, '#4f2e1f'); for (const px of [335, 370]) A.rect(px, 162, 3, 9, WOOD.d); A.rect(353, 133, 2, 26, WOOD.m);
  for (let i = 0; i < 8; i++) { const c = ['#d95f4a', '#efe2c8', '#2c2433', '#e8b04a', '#4b8fe0', '#efe2c8', '#7fa67f', '#c2577c'][i]; A.rect(336 + i * 2, 138, 2, 21, c); } A.rect(358, 143, 12, 16, '#d9793b').rect(358, 143, 12, 1, '#f2a765').rect(361, 147, 6, 6, '#2c2433').rect(363, 149, 2, 2, '#efe2c8');
  A.rect(336, 120, 32, 8, '#3a3444').rect(336, 120, 32, 1, '#6a6078').rect(338, 128, 3, 1, '#17121c').rect(363, 128, 3, 1, '#17121c').rect(339, 117, 22, 2, '#17121c').rect(348, 116, 4, 1, '#d95f4a').rect(362, 112, 2, 8, '#c9c4ba').rect(356, 114, 7, 1, '#c9c4ba');
  // arcade cabinet
  const ax = 383, ay = 82; A.rect(ax + 34, ay + 12, 3, 80, '#33625d'); for (let y = 0; y < 92; y++) { const inset = y > 18 && y < 44 ? 3 : y >= 44 && y < 52 ? 0 : y >= 52 ? 2 : 0; A.rect(ax + inset, ay + y, 34 - inset * 2, 1, '#c9523f').rect(ax + inset, ay + y, 2, 1, '#f08a6a').rect(ax + 32 - inset, ay + y, 2, 1, '#8a3130'); }
  A.rect(ax + 2, ay + 60, 30, 1, '#f2c14e').rect(ax + 2, ay + 63, 30, 1, '#f2c14e').rect(ax + 8, ay + 68, 18, 18, '#7a2c2c').rect(ax + 9, ay + 69, 16, 16, '#5a2226').rect(ax + 12, ay + 73, 3, 6, '#f2c14e').rect(ax + 19, ay + 73, 3, 6, '#f2c14e').rect(ax, ay + 90, 34, 3, '#2c2433');
  E.rect(ax + 3, ay + 3, 28, 12, day ? '#ffe9a8' : '#ffe08a').rect(ax + 3, ay + 3, 28, 1, '#fffbe0'); A.rect(ax + 2, ay + 2, 30, 1, '#8a3130').rect(ax + 2, ay + 15, 30, 1, '#8a3130'); // marquee
  for (const [c, rows] of [['#c9523f', ['#.....#', '##...##', '#######', '#.###.#', '#######', '.##.##.', '..###..']]]) rows.forEach((row, j) => [...row].forEach((q, i) => q === '#' && E.set(ax + 14 + i, ay + 6 + j, c))); for (const px of [ax + 6, ax + 24]) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) E.set(px + i, ay + 7 + j, (i + j) % 2 ? '#3a2430' : '#f2a03a');
  A.rect(ax + 5, ay + 18, 24, 24, '#2c2433'); E.rect(ax + 7, ay + 20, 20, 20, '#1b1a2a');
  A.rect(ax, ay + 44, 34, 3, '#4b4a5c').rect(ax, ay + 44, 34, 1, '#7c7a90').rect(ax + 7, ay + 40, 1, 4, '#c9c4ba').rect(ax + 6, ay + 38, 3, 3, '#ff5c4a').rect(ax + 17, ay + 43, 3, 1, '#f2c14e').rect(ax + 22, ay + 43, 3, 1, '#63d0a0').rect(ax + 27, ay + 43, 3, 1, '#4b8fe0');
  // tennis racket behind the cat, and a ball that got away
  const kx = 322; for (let a = 0; a < 6.283; a += 0.05) for (const k of [0, 1]) A.set(kx + Math.cos(a) * (6 - k * 0.6) + Math.sin(a) * 0.6, 135 + Math.sin(a) * (9 - k * 0.7), k ? '#e8b04a' : '#d95f4a'); for (let y = 128; y < 143; y += 2) for (let d = -4; d < 5; d += 2) if ((d / 5) ** 2 + ((y - 135) / 8) ** 2 < 0.95) A.set(kx + d, y, '#efe2c8').set(kx + d + 1, y + 1, '#efe2c8');
  A.line(kx - 1, 144, kx - 3, 151, '#d95f4a').line(kx, 144, kx - 2, 151, '#d95f4a').line(kx - 3, 151, kx - 5, 170, '#2c2433').line(kx - 2, 151, kx - 4, 170, '#2c2433');
  A.disc(70, 189, 3, (i, j) => (i + j < -1 ? '#eaff8a' : i + j > 3 ? '#9ab03a' : '#c8e04a')).set(69, 188, '#fffaf0').set(70, 189, '#fffaf0').set(70, 190, '#fffaf0').rect(68, 193, 6, 1, '#6f4128');
  // road rug
  const R = { x: 92, y: 179, w: 232, h: 30 }; A.rect(R.x + 2, R.y + R.h, R.w - 2, 2, '#6f4128'); for (let y = 0; y < R.h; y++) for (let i = 0; i < R.w; i++) { const e = Math.min(i, y, R.w - 1 - i, R.h - 1 - y); A.set(R.x + i, R.y + y, e < 1 ? '#efe2c8' : e < 2 ? '#d95f4a' : '#7db87a'); }
  for (let y = 0; y < R.h; y += 2) A.set(R.x - 1, R.y + y, '#efe2c8').set(R.x + R.w, R.y + y, '#efe2c8');
  const inRR = (px, py, x0, y0, x1, y1, q) => { const cx = Math.max(x0 + q, Math.min(x1 - q, px)), cy = Math.max(y0 + q * 0.7, Math.min(y1 - q * 0.7, py)); return px >= x0 && px <= x1 && py >= y0 && py <= y1 && ((px - cx) / q) ** 2 + ((py - cy) / (q * 0.7)) ** 2 <= 1.02; };
  for (let y = R.y; y < R.y + R.h; y++) for (let px = R.x; px < R.x + R.w; px++) { const o = inRR(px, y, R.x + 5, R.y + 4, R.x + R.w - 6, R.y + R.h - 4, 11), i = inRR(px, y, R.x + 21, R.y + 11, R.x + R.w - 22, R.y + R.h - 11, 5); if (o && !i) A.set(px, y, '#6a6a7c'); }
  for (let px = R.x + 22; px < R.x + R.w - 22; px += 9) A.rect(px, R.y + 7, 4, 1, '#efe2c8').rect(px, R.y + 22, 4, 1, '#efe2c8'); for (const [px, c] of [[122, '#d95f4a'], [146, '#4b8fe0'], [252, '#e8b04a'], [276, '#d95f4a']]) A.rect(px, R.y + 13, 6, 4, '#fffaf0').rect(px - 1, R.y + 12, 8, 1, c).rect(px + 1, R.y + 11, 4, 1, c); for (const px of [136, 160, 266, 290]) A.disc(px, R.y + 14, 1.8, '#4f9a5c');
  // desk
  const D = { x: 134, y: 128, w: 158 }; A.rect(D.x + 6, 132, D.w - 12, 3, '#3a6f69'); for (const px of [D.x + 4, D.x + D.w - 9]) A.rect(px, 132, 5, 42, WOOD.d).rect(px, 132, 1, 42, WOOD.m); A.rect(D.x + D.w - 40, 132, 32, 20, WOOD.m).rect(D.x + D.w - 40, 132, 32, 1, WOOD.k).rect(D.x + D.w - 38, 134, 28, 8, WOOD.d).rect(D.x + D.w - 38, 143, 28, 8, WOOD.d).rect(D.x + D.w - 27, 137, 6, 1, '#f2c14e').rect(D.x + D.w - 27, 146, 6, 1, '#f2c14e');
  A.rect(D.x, D.y, D.w, 4, WOOD.m).rect(D.x, D.y, D.w, 1, WOOD.h).rect(D.x, D.y + 3, D.w, 1, WOOD.k);
  for (const mx of [152, 226]) { A.rect(mx + 18, 122, 10, 4, '#4b4a5c').rect(mx + 12, 126, 22, 2, '#4b4a5c').rect(mx + 12, 126, 22, 1, '#7c7a90').rect(mx, 90, 46, 32, '#2c2433').rect(mx, 90, 46, 1, '#5b5668').rect(mx, 121, 46, 1, '#17121c'); E.rect(mx + 2, 92, 42, 28, '#141a2c'); }
  // desk lamp, mug, books, pad
  A.rect(138, 126, 11, 2, '#c9523f').line(143, 126, 139, 112, '#c9c4ba').line(144, 126, 140, 112, '#8e887c').line(139, 112, 146, 103, '#c9c4ba'); for (let j = 0; j < 6; j++) A.rect(143 - j, 101 + j, 7 + j * 2 - 2, 1, j < 1 ? '#f08a6a' : '#c9523f'); E.rect(140, 107, 10, 2, day ? '#fff3cf' : '#fff6d0');
  A.rect(277, 122, 12, 3, '#4b8fe0').rect(276, 125, 14, 3, '#e8b04a').rect(277, 122, 12, 1, '#8cc0ff').rect(276, 125, 14, 1, '#ffe08a').rect(278, 115, 6, 7, '#efe2c8').rect(284, 117, 2, 3, '#efe2c8').rect(278, 115, 1, 7, '#fffaf0');
  // string lights
  const bulbs = []; const swag = (x0, x1, y0, d) => { for (let px = x0; px <= x1; px++) { const t = (px - x0) / (x1 - x0), y = y0 + Math.round(4 * d * t * (1 - t)); A.set(px, y, '#2c3a3a'); if ((px - x0) % 11 === 5) bulbs.push([px, y + 1]); } }; swag(0, 50, 1, 4); swag(50, 103, 1, 4); swag(322, 372, 1, 4); swag(372, 422, 1, 4);
  return bulbs;
}

// ---- a planet for a lamp
export function planet(b, cx, cy, back) {
  const C = ['#8a3a4a', '#c95a52', '#ee8a5c', '#ffb878', '#ffdca0', '#fff2cc'], ring = (front) => { for (let a = 0; a < 6.283; a += 0.01) if (Math.sin(a) > 0 === front) for (let k = 18; k < 24; k += 0.5) { if (k > 20.4 && k < 21.4) continue; const x = Math.cos(a) * k, y = Math.sin(a) * k * 0.26; b.set(cx + x, cy + y - x * 0.24, k < 21 ? '#ffd9a0' : '#d9977a'); } };
  b.rect(cx, 0, 1, cy - 12, '#2c3a3a').rect(cx - 2, cy - 15, 5, 3, '#e8b04a'); ring(false);
  b.disc(cx, cy, 12.4, (x, y) => { const v = 3.6 - Math.hypot(x + 3, y + 3) * 0.2 + Math.sin((y + x * 0.25) * 0.85) * 0.9; return C[Math.max(0, Math.min(5, Math.floor(v + bayer(cx + x, cy + y))))]; }); ring(true);
}

// ---- figures. shape() fills a region with a lit side and a shaded side.
const shape = (b, inside, x0, y0, x1, y1, [base, hi, lo], cx, cy, k = 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) { const v = ((x - cx) * 0.7 + (y - cy) * 0.55) * k + (bayer(x, y) - 0.5) * 2.4; b.set(x, y, v < -5.2 ? hi : v > 5.6 ? lo : base); } return b; };
const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const tri = (A, B, C) => (x, y) => { const e = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), a = e(A, B), b = e(B, C), c = e(C, A); return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0); };
export const outline = (b, c) => { const o = b.d.slice(), W = b.w; for (let y = 0; y < b.h; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (o[i]) continue; if ((x && o[i - 1]) || (x < W - 1 && o[i + 1]) || (y && o[i - W]) || (y < b.h - 1 && o[i + W])) b.d[i] = c; } return b; };

export function me(typing) {
  const b = new Buf(W, H), cx = 212, G = ['#45b87f', '#7fe0ab', '#2c8a62'], s = typing ? 1 : 0;
  shape(b, (x, y) => { const d = Math.abs(x - cx), t = y - 111; return y >= 111 && y < 154 && d <= (t < 4 ? 8 + t * 2.2 : t < 10 ? 16.8 + (t - 4) * 0.75 : t < 26 ? 21.3 + (t - 10) * 0.12 : 23.2 - (t - 26) * 0.28); }, 180, 110, 244, 154, G, cx, 128, 0.42);
  for (const d of [-1, 1]) { b.line(cx + d * 15, 124, cx + d * 16, 146, G[2]); const y = 121 + (d < 0 ? s : 1 - s); b.rect(cx + d * 24 - 2, y + 4, 4, 11, G[0]).rect(cx + d * 24 - (d < 0 ? 2 : -1), y + 5, 1, 9, d < 0 ? G[1] : G[2]); }
  shape(b, ell(cx, 114, 11, 4.6), 200, 108, 224, 119, ['#38a06f', '#6fd6a0', '#256f50'], cx, 113, 0.9); b.line(cx - 6, 116, cx + 6, 116, '#256f50').line(cx - 4, 117, cx + 4, 117, '#256f50');
  b.rect(cx - 4, 106, 9, 5, '#d9a076').rect(cx - 4, 109, 9, 2, '#a8704e');
  shape(b, (x, y) => ell(cx, 99, 9.6, 10.4)(x, y) && y < 109, 200, 86, 224, 110, ['#3d2a22', '#6b4c3a', '#241814'], cx, 97, 1); for (const [x0, y0, x1, y1] of [[207, 91, 205, 98], [211, 90, 211, 97], [216, 92, 218, 99], [208, 102, 210, 107], [215, 102, 214, 107]]) b.line(x0, y0, x1, y1, '#523a2d'); b.set(212, 88, '#6b4c3a').set(214, 87, '#3d2a22').set(210, 88, '#3d2a22');
  for (let a = 3.3; a < 6.13; a += 0.03) for (const k of [0, 0.8]) b.set(cx + Math.cos(a) * (11 + k), 99 + Math.sin(a) * (11.6 + k), a < 4.6 ? '#fff4dc' : '#cbbd9f'); for (const d of [-1, 1]) { const x = cx + d * 11 - 2; b.rect(x, 96, 4, 10, '#efe2c8').rect(x + (d < 0 ? 0 : 3), 96, 1, 10, d < 0 ? '#fff4dc' : '#a89a80').rect(x + (d < 0 ? 0 : 2), 98, 2, 6, '#d9793b'); }
  // chair
  const c = new Buf(W, H), K = '#3b3f5a', KH = '#5d6388', KL = '#262940'; c.rect(198, 130, 29, 27, K).rect(199, 129, 27, 1, KH).rect(198, 130, 1, 26, KH).rect(226, 130, 1, 27, KL).rect(204, 131, 2, 25, '#d95f4a').rect(219, 131, 2, 25, '#d95f4a').rect(207, 135, 11, 1, KL).rect(207, 142, 11, 1, KL).rect(207, 149, 11, 1, KL).rect(195, 157, 35, 4, K).rect(195, 157, 35, 1, KH).rect(195, 160, 35, 1, KL).rect(210, 161, 5, 8, '#262940').rect(211, 161, 1, 8, '#5d6388'); c.line(212, 168, 197, 173, KL).line(212, 169, 197, 174, KL).line(212, 168, 228, 173, KL).line(212, 169, 228, 174, KL).rect(211, 168, 3, 7, KL); for (const x of [195, 211, 227]) c.rect(x, 174, 3, 3, '#17121c');
  outline(b, '#1b2a2c'); return b.blit(outline(c, '#17182a'));
}

export function cat(paw, tail) {
  const b = new Buf(W, H), O = ['#f0903a', '#ffbd73', '#c4601f'], D = '#a84a1a', Wt = ['#fff0da', '#fffaf0', '#e3c6a4'];
  const T = [[[338, 202], [346, 201], [351, 196], [352, 189], [349, 184]], [[338, 202], [346, 202], [353, 199], [357, 193], [356, 187]], [[338, 202], [345, 200], [348, 194], [346, 188], [341, 185]]][tail];
  for (let i = 0; i < T.length - 1; i++) for (let t = 0; t <= 1; t += 0.05) { const x = T[i][0] + (T[i + 1][0] - T[i][0]) * t, y = T[i][1] + (T[i + 1][1] - T[i][1]) * t; b.disc(x, y, i > 2 ? 2 : 2.5, (p, q) => (i > 2 ? Wt[0] : p + q > 1.6 ? O[2] : i === 1 && t < 0.4 ? D : O[0])); }
  shape(b, ell(328, 192, 14.5, 13), 312, 178, 344, 205, O, 326, 191, 0.75); shape(b, ell(318, 186, 11, 18), 305, 166, 330, 205, O, 318, 186, 0.7);
  for (const [x0, y0, x1, y1] of [[326, 176, 322, 183], [331, 179, 327, 187], [337, 183, 332, 190], [341, 189, 335, 194]]) b.line(x0, y0, x1, y1, D).line(x0 + 1, y0, x1 + 1, y1, D); for (let a = 2.4; a < 5; a += 0.06) b.set(331 + Math.cos(a) * 9, 197 + Math.sin(a) * 8, O[2]);
  shape(b, ell(310, 184, 5.5, 9), 303, 174, 317, 194, Wt, 311, 184, 1);
  shape(b, ell(326, 203, 9, 3), 316, 199, 336, 206, O, 325, 202, 1); b.rect(317, 203, 4, 3, Wt[0]);
  const leg = (x, y0) => b.rect(x, y0, 5, 206 - y0, O[0]).rect(x, y0, 1, 206 - y0, O[1]).rect(x + 4, y0, 1, 206 - y0, O[2]).rect(x - 1, 203, 6, 3, Wt[0]).rect(x + 1, 204, 1, 2, Wt[2]).rect(x + 3, 204, 1, 2, Wt[2]); leg(315, 188); if (!paw) leg(308, 188);
  const arm = (pts) => { for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t <= 1; t += 0.05) b.disc(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, 2.5, (p, q) => (p + q < -1.6 ? O[1] : p + q > 1.6 ? O[2] : O[0])); const [x, y] = pts.at(-1); b.disc(x - 1, y, 3, (p, q) => (p + q > 2 ? Wt[2] : Wt[0])); }; if (paw === 1) arm([[311, 188], [304, 186], [299, 179]]); if (paw === 2) arm([[311, 188], [304, 191], [297, 198]]);
  const hx = 312, hy = 167; for (const [P, i] of [[[[302, 164], [301, 151], [311, 158]], 0], [[[313, 158], [323, 151], [322, 165]], 1]]) { shape(b, tri(...P), 299, 149, 325, 166, i ? [O[0], O[0], O[2]] : [O[0], O[1], O[0]], hx, 158, 1); const m = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]; shape(b, tri(...P.map(([x, y]) => [m[0] + (x - m[0]) * 0.5, m[1] + 1 + (y - m[1]) * 0.55])), 299, 149, 325, 166, ['#f29aa0', '#f29aa0', '#d97b84'], hx, 158, 1); }
  shape(b, ell(hx, hy, 12.6, 10.2), 298, 156, 326, 178, O, hx, hy, 0.85); for (const [x, y, h] of [[311, 157, 4], [307, 158, 3], [315, 158, 3]]) b.rect(x, y, 2, h, D); for (const [x, y] of [[320, 166], [321, 170]]) b.rect(x, y, 4, 1, D); b.rect(299, 167, 3, 1, D);
  shape(b, ell(308, 172, 6.5, 4.2), 300, 167, 316, 177, Wt, 308, 171, 1); b.rect(305, 169, 3, 2, '#e2606e').set(306, 171, '#5a2a18').set(305, 172, '#5a2a18').set(307, 172, '#5a2a18').set(304, 171, '#5a2a18').set(308, 171, '#5a2a18');
  for (const ex of [302, 312]) b.rect(ex, 163, 5, 5, '#3a1c22').rect(ex, 163, 4, 4, '#c5f06c').rect(ex, 165, 2, 3, '#1c1420').set(ex + 3, 163, '#f4ffd0');
  outline(b, '#4a2018'); for (const [x0, y0, x1, y1] of [[302, 171, 294, 169], [302, 173, 295, 175], [314, 172, 323, 171], [314, 174, 322, 176]]) b.line(x0, y0, x1, y1, '#fff4e0'); return b;
}

// ---- light
export function light(day) {
  const seg = (x, y, x0, x1, cy) => Math.hypot(x < x0 ? x0 - x : x > x1 ? x - x1 : 0, y - cy), f = (d, r) => { const t = Math.max(0, 1 - d / r); return t * t * (3 - 2 * t); };
  const S = day ? [] : [
    [(x, y) => f(seg(x, y, 108, 316, 21), 62) * 0.78, [1, 0.38, 0.34]],                                  // neon
    [(x, y) => f(Math.hypot(x - 145, (y - 114) * 1.15), 62) * 1.05, [1, 0.72, 0.36]],                    // desk lamp
    [(x, y) => f(Math.hypot((x - 212) * 0.8, y - 112), 52) * 0.85, [0.36, 0.72, 0.86]],                  // monitors
    [(x, y) => f(Math.hypot(x - 366, y - 42), 104) * 0.95, [1, 0.7, 0.42]],                               // planet lamp
    [(x, y) => f(Math.hypot(x - 400, (y - 108) * 0.8), 46) * 0.7, [1, 0.62, 0.3]],                       // arcade
    [(x, y) => f(Math.hypot((x - 55) * 0.9, y - 34), 74) * 0.6, [1, 0.76, 0.46]],                        // string lights
    [(x, y) => { if (x < 13 || x > 96 || y < 51 || y > 164) return 0; const top = [51, 79, 108, 136].findLast((s) => y >= s); return 0.95 - (y - top) * 0.026; }, [1, 0.74, 0.44]], // strip lights under each shelf
    [(x, y) => (y > FLOOR ? f(Math.hypot((x - 268) * 0.4, (y - 186) * 0.9), 58) * 0.92 : 0), [1, 0.76, 0.48]], // warm pool on the rug
  ];
  const beam = (x, y) => { if (y < FLOOR) return 0; const s = (y - FLOOR) * 0.55; for (const k of [0, 1, 2, 3]) { const a = 120 + k * 50 + s; if (x > a && x < a + 42) return 1; } return 0; };
  return (x, y, c) => {
    const q = (v) => Math.floor(v * 18 + bayer(x, y) * 0.9) / 18; let L;
    if (day) { L = beam(x, y) ? [1.12, 1.07, 0.93] : y > FLOOR ? [0.93, 0.93, 0.95] : [1, 0.99, 0.95]; } else { L = [0.3, 0.35, 0.54]; for (const [fn, col] of S) { const v = q(fn(x, y)); if (v > 0) for (let i = 0; i < 3; i++) L[i] += col[i] * v * 0.92; } }
    const p = hex(c); return toHex(...p.map((v, i) => { const o = v * L[i]; return Math.round((o > 215 ? 215 + (o - 215) * 0.35 : o) / 3) * 3; }));
  };
}
export const lit = (b, fn, ox = 0, oy = 0) => { const o = new Buf(b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = b.d[y * b.w + x]; if (c) o.d[y * b.w + x] = fn(x + ox, y + oy, c); } return o; };

// ---- the sign
export function sign(day) {
  const s = neon('Constantine Macris'), x0 = Math.round((W - s.w) / 2), y0 = 10, b = new Buf(W, H), on = new Set(s.px.map(([x, y]) => x + ',' + y));
  const tube = day ? '#c9523f' : '#ff7a66', core = day ? '#fffaf0' : '#fff3e4';
  for (const [x, y] of s.px) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!on.has(x + i + ',' + (y + j)) && (day || !(i && j))) b.set(x0 + x + i, y0 + y + j, tube); for (const [x, y] of s.px) b.set(x0 + x, y0 + y, core);
  if (day) { const o = new Buf(W, H); for (let i = 0; i < W * H; i++) if (b.d[i]) o.set((i % W) + 1, Math.floor(i / W) + 2, '#39706a'); return o.blit(b); } return b;
}
