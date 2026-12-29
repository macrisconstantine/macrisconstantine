// The six project scenes, 208 x 84 pixels each. Every function returns
// { body, css } ready to drop into a card.
import { Buf, bayer, noise2, rng } from './lib.mjs';
import { layer, still, spr, flip } from './svg.mjs';
import { text, width } from './font.mjs';
export const SW = 208, SH = 84;
const ramp = (R, t, x, y, k = 1) => R[Math.max(0, Math.min(R.length - 1, Math.floor(t + (bayer(x, y) - 0.5) * k)))];
const glow = (x, y, cx, cy, r, sy = 1) => Math.max(0, 1 - Math.hypot(x - cx, (y - cy) * sy) / r);

// ---------------------------------------------------------------- Pottimea
export const HERO = { y: '#ffd84f', Y: '#d79a2b', s: '#f7cda2', S: '#cf9a6c', e: '#2a1830', w: '#dfe8f2', W: '#9fb2cc', b: '#4a6fb8', n: '#7a4a2c', k: '#3a2430', c: '#cfe6f5', g: '#fff7d8' };
export const hero = ['....y..yy.....', '..yyyyyyyyy...', '.yyyyyyyyyyy..', '.yYyyyyyyYyy..', 'yyYyyyyyssYy..', '.YYyyssessy...', '..YYsssess....', '...Ysssss.....', '...wwwwww.....', '..swwwwwwss...', '..swWwwwwss...', '...nnnnnn.....', '...bbbbbb.....', '...bb..bb.....', '...kk..kk.....'];
export const POT = ['...NNNNN...', '..NnllnnN..', '...NnnnN...', '..NnlnnnN..', '.NnlnnnnnN.', 'NnllnnnnnmN', 'NytytytytyN', 'NnlnnnnnnmN', '.NnnnnnnmN.', '.NNnnnnmNN.', '..NNNNNNN..'];
export const POTP = { N: '#4a2018', n: '#c4703f', l: '#eaa468', m: '#94482c', y: '#f2c86a', t: '#7e3626' };
export const GEM = ['..dd..', '.dlld.', 'dlgggd', 'dlgggd', 'dlgggd', 'dggGGd', '.dGGd.', '..dd..'], GEMP = { d: '#0f3b2a', l: '#c8ffd8', g: '#46d68a', G: '#238a5c' };
export const HEART = ['.kk.kk.', 'krrkrrk', 'krwrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'], HEARTP = { k: '#2a0c16', r: '#e8344e', w: '#ffc4c4' };
const LANTERN = ['..kkk..', '.kNNNk.', 'kNyyyNk', 'kNyWyNk', 'kNyyyNk', '.kNNNk.', '..kkk..'];
function dungeon(b, R, wallR, lights, { door = null, wall = 27, trim = '#8a4634' } = {}) {
  const n = noise2(4);
  b.fill((x, y) => {
    let L = 0; for (const [cx, cy, r, p = 1] of lights) L += glow(x, y, cx, cy, r, 1.15) * p;
    if (y < wall) { const row = Math.floor(y / 6), bx = (x + (row % 2) * 6) % 12, mortar = y % 6 === 5 || bx === 11; return mortar ? wallR[0] : ramp(wallR, 1 + L * 3.4 + n(Math.floor((x + (row % 2) * 6) / 12) * 3.1, row * 2.7) * 1.1 + (y % 6 === 0 ? 0.6 : 0), x, y, 0.7); }
    if (y < wall + 2) return wallR[0];
    const tx = x % 26, ty = (y - wall) % 26, seam = tx === 0 || ty === 3; return ramp(R, 0.8 + L * 3.6 - (seam ? 0.9 : 0) + n(x * 0.09, y * 0.09) * 0.5, x, y, 0.8);
  });
  for (let x = 8; x < SW - 8; x += 3) b.set(x, wall + 6, trim).set(x, SH - 5, trim); for (let y = wall + 6; y < SH - 4; y += 3) b.set(8, y, trim).set(SW - 9, y, trim);
  if (door != null) { b.rect(door - 2, 4, 22, wall - 3, '#8d8391').rect(door - 2, 4, 22, 2, '#b9afb8').rect(door + 1, 7, 16, wall - 6, '#160813'); for (let y = 8; y < wall; y++) for (let x = 0; x < 14; x++) if (y < wall) b.set(door + 2 + x, y, (x + Math.floor(y / 2)) % 5 < 2 ? '#d42b6a' : '#a81f55'); for (let y = 6; y < wall; y += 5) b.rect(door - 2, y, 3, 1, '#5c5062').rect(door + 17, y, 3, 1, '#5c5062'); }
}
export function pottimea() {
  const b = new Buf(SW, SH), R = ['#170713', '#210c1b', '#301324', '#451c2e', '#64303a', '#85463f'], WR = ['#12060f', '#2a1220', '#3d1c29', '#572b33', '#7a4440', '#a3684a'];
  dungeon(b, R, WR, [[34, 14, 42], [76, 14, 42], [146, 14, 42], [188, 14, 42], [98, 58, 46, 0.7]], { door: 101 });
  const LP = { k: '#2a1018', N: '#8a5a2c', y: '#ffc95a', W: '#fff6cf' }; for (const x of [31, 73, 143, 185]) b.sprite(LANTERN, LP, x, 11);
  for (const [x, y] of [[150, 36], [164, 36], [178, 36], [136, 65], [164, 64], [178, 64], [22, 38], [22, 62], [36, 66]]) { for (let i = 0; i < 11; i++) b.set(x + i, y + 11, R[0]); b.sprite(POT, POTP, x, y); }
  for (let i = 0; i < 4; i++) b.sprite(HEART, HEARTP, 6 + i * 9, 4 + 0);
  b.sprite(GEM, GEMP, 197, 3); text(b, '055', 179, 4, '#fff4e4', '#2a0c16');
  const hx = 100, hy = 46; for (let x = 0; x < 10; x++) b.set(hx + 2 + x, hy + 15, R[0]).set(hx + 3 + (x % 8), hy + 16, R[0]);
  const body = (sword) => { const q = new Buf(SW, SH); q.sprite(hero, HERO, hx, hy, { outline: '#1d0a18' });
    if (sword === 0) { for (let i = 0; i < 10; i++) q.set(hx + 12, hy + 9 - i, HERO.c).set(hx + 13, hy + 9 - i, i > 8 ? null : '#7f9bb8'); q.rect(hx + 11, hy + 9, 4, 1, '#d79a2b').set(hx + 12, hy + 10, '#7a4a2c').set(hx + 12, hy + 11, '#7a4a2c'); }
    if (sword === 1) { for (let i = 0; i < 11; i++) q.set(hx + 12 + i, hy + 9, HERO.c).set(hx + 12 + i, hy + 10, '#7f9bb8'); for (let a = -1.25; a < 0.5; a += 0.03) for (let r = 13; r < 17 - Math.abs(a); r++) q.set(hx + 9 + Math.cos(a) * r, hy + 9 + Math.sin(a) * r, r > 14 ? '#fff7d8' : '#ffe08a'); }
    if (sword === 2) for (let i = 0; i < 9; i++) q.set(hx + 11 + i * 0.6, hy + 10 + i * 0.7, HERO.c).set(hx + 11 + i * 0.6, hy + 11 + i * 0.7, '#7f9bb8'); return q; };
  const px = 124, py = 47, pot = (q) => q.sprite(POT, POTP, px, py), bits = (q, k) => { const r = rng(5); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 3 + r() * 5 * k; q.rect(Math.round(px + 5 + Math.cos(a) * d * 1.4), Math.round(py + 7 + Math.sin(a) * d * 0.8), 1 + (i % 3 > 0), 1 + (i % 2), [POTP.n, POTP.l, POTP.m, POTP.N][i % 4]); } return q; }, gem = (q, y) => q.sprite(GEM, GEMP, px + 3, py + y);
  const f = [pot(body(0)), pot(body(0)), pot(body(0)), bits(body(1), 0.7), gem(bits(body(1), 1.3), 0), gem(bits(body(2), 1.8), -4), gem(bits(body(2), 1.8), -2), gem(bits(body(0), 1.8), -4), bits(body(0), 1.8), body(0), body(0), pot(body(0))];
  const a = flip('a', f.map((q) => layer(q)), 3.6), fl = `<path class="l" fill="#fff6cf" d="${[33, 75, 145, 187].map((x) => `M${x} 13h3v3h-3z`).join('')}"/>`;
  return { body: still(b) + fl + a.svg, css: a.css + '.l{animation:l 1.4s steps(1) infinite}@keyframes l{0%{opacity:.9}30%{opacity:.2}50%{opacity:.7}70%{opacity:0}}' };
}

// --------------------------------------------------------------- companion
export function companion() {
  const b = new Buf(SW, SH), R = ['#06131c', '#0a1e29', '#0f2c38', '#164049', '#22595c', '#3a7a72'], WR = ['#050f17', '#0e2230', '#163242', '#20485a', '#2f6672', '#4d8f8c'];
  dungeon(b, R, WR, [[128, 34, 62, 1.1], [30, 12, 40, 0.8], [186, 12, 30, 0.7]], { wall: 22, trim: '#2f6a68' });
  const LP = { k: '#071a22', N: '#2f6672', y: '#8ff0d4', W: '#efffF6'.toLowerCase() }; b.sprite(LANTERN, LP, 27, 8).sprite(LANTERN, LP, 183, 8);
  for (const [x, y] of [[20, 30], [34, 32], [172, 31]]) b.sprite(POT, POTP, x, y);
  for (let x = 0; x < 10; x++) b.set(84 + x, 46, R[0]); b.sprite(hero, HERO, 81, 30, { outline: '#06131c' });
  for (let x = 0; x < 8; x++) b.set(124 + x, 47, R[1]);
  // dialogue box
  const bx = 10, by = 51, bw = 188, bh = 29, lines = ['You still owe the potter', 'three pots. I kept count.'];
  b.rect(bx, by, bw, bh, '#eafff4').rect(bx + 1, by + 1, bw - 2, bh - 2, '#0a1620'); for (const [x, y] of [[bx, by], [bx + bw - 1, by], [bx, by + bh - 1], [bx + bw - 1, by + bh - 1]]) b.set(x, y, R[2]);
  // portrait
  const wisp = (q, cx, cy, s) => { q.disc(cx, cy, 5 * s, '#7fe9cf').disc(cx - s, cy - s, 3.4 * s, '#c9fff0').disc(cx - s, cy - s, 1.6 * s, '#ffffff'); return q; };
  b.rect(bx + 5, by + 5, 19, 19, '#12343c'); wisp(b, bx + 14, by + 14, 1.35); b.rect(bx + 11, by + 13, 2, 3, '#0a1620').rect(bx + 16, by + 13, 2, 3, '#0a1620');
  const T = new Buf(SW, SH); lines.forEach((l, i) => text(T, l, bx + 31, by + 5 + i * 11, '#eafff4'));
  const cover = lines.map((l, i) => `<g class="k k${i}"><path fill="#0a1620" d="M${bx + 30} ${by + 4 + i * 11}h${bw - 34}v10h-${bw - 34}z"/></g>`).join('');
  const w = new Buf(26, 24); wisp(w, 13, 12, 1); w.set(11, 12, '#0a3a3c').set(11, 13, '#0a3a3c').set(14, 12, '#0a3a3c').set(14, 13, '#0a3a3c');
  const wing = (u) => { const q = new Buf(26, 24), A = u ? ['..##.', '.####', '#####', '####.', '.##..'] : ['.....', '.###.', '#####', '.####', '..##.']; A.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { const k = i + j > 5 ? '#8fe6d6' : '#dffff7'; q.set(17 + i, 5 + j + (u ? 0 : 5), k).set(8 - i, 5 + j + (u ? 0 : 5), k); } })); return q; };
  const wf = flip('w', [layer(wing(1)), layer(wing(0))], 0.36), n = 24;
  const caret = `<path class="v" fill="#7fe9cf" d="M${bx + bw - 12} ${by + bh - 9}h5v1h-1v1h-1v1h-1v-1h-1v-1h-1z"/>`;
  const css = `${wf.css}.h{animation:h 2.4s steps(4) infinite alternate}@keyframes h{to{transform:translateY(-4px)}}.k{clip-path:inset(0)}.k path{transform:translateX(${bw - 34}px);animation:k0 9s steps(${n}) -5s infinite}.k1 path{animation-name:k1}@keyframes k0{0%,6%{transform:none}24%,96%{transform:translateX(${bw - 34}px)}96.1%,100%{transform:none}}@keyframes k1{0%,26%{transform:none}46%,96%{transform:translateX(${bw - 34}px)}96.1%,100%{transform:none}}.v{animation:v 1s steps(1) infinite}@keyframes v{50%{opacity:0}}`;
  return { body: still(b) + `<g transform="translate(115 18)"><g class="h">${wf.svg}${layer(w)}</g></g>` + layer(T) + `<clipPath id="q"><rect x="${bx + 30}" y="${by + 2}" width="${bw - 34}" height="${bh - 4}"/></clipPath><g clip-path="url(#q)">${cover}</g>` + caret, css: css.replace('.k{clip-path:inset(0)}', '') };
}

// ---------------------------------------------------------------- Taxi Cat
const taxiArt = (Y = '#ffc928', D = '#d9970f', L = '#ffe27a') => { // 40 x 19, seen from above, driving left
  const b = new Buf(42, 21), K = '#17141c', G = '#26364a', g = '#4d6d8c';
  b.rect(6, 0, 7, 21, K).rect(28, 0, 7, 21, K).rect(2, 1, 38, 19, Y).rect(1, 3, 40, 15, Y).rect(2, 17, 38, 3, D).rect(4, 1, 34, 1, L).rect(1, 4, 1, 3, '#fff8d2').rect(1, 14, 1, 3, '#fff8d2').rect(40, 4, 1, 3, '#e23b3b').rect(40, 14, 1, 3, '#e23b3b');
  b.rect(11, 3, 5, 15, G).rect(12, 4, 2, 6, g).rect(31, 4, 3, 13, G).rect(17, 3, 13, 1, G).rect(17, 17, 13, 1, G).rect(17, 4, 13, 13, L).rect(17, 14, 13, 3, Y); b.rect(21, 7, 5, 7, '#fff8d2').rect(22, 8, 3, 5, K);
  for (let i = 0; i < 18; i++) b.set(3 + i * 2, 18 + (i % 2) * 0, i % 2 ? K : '#fff8d2'); return b;
};
export function taxicat(cats) {
  const b = new Buf(SW, SH), n = noise2(8), road = ['#1f1d29', '#23212e', '#282534'], walk = ['#7d6a66', '#8f7a72', '#a08a7e'];
  b.fill((x, y) => { if (y < 9 || y > 74) { if (y === 8 || y === 75) return '#c2ab98'; if (y === 9 || y === 74) return '#4c4048'; return x % 17 === 0 || y === 3 || y === 80 ? walk[0] : walk[1 + (n(Math.floor(x / 17) * 2.3, y > 40 ? 5 : 1) > 0)]; } return road[1 + (n(x * 0.05, y * 0.4) > 0.35) - (n(x * 0.3, y * 0.3) < -0.55)]; });
  b.rect(0, 9, SW, 1, '#14121b').rect(0, 74, SW, 1, '#14121b');
  const dash = `<g class="d"><path fill="#e9d9a0" d="${[30, 52].map((y) => [...Array(12)].map((_, i) => `M${i * 24} ${y}h11v1h-11z`).join('')).join('')}"/></g>`;
  const run = flip('r', cats.map((c) => layer(c)), 0.56), lane = [11, 32, 53], cab = layer(taxiArt()), red = layer(taxiArt('#e8553f', '#b0342c', '#ff8d6e')), blue = layer(taxiArt('#4b8fe0', '#2f62a8', '#8cc0ff')), violet = layer(taxiArt('#9a5be0', '#6a36a8', '#c79cff'));
  // Taxis reach the cat at 25%, 55% and 85% of the loop; the cat is always one lane ahead.
  const taxi = (t, y, at, x = 215) => `<g transform="translate(0 ${y})"><g class="x" style="animation-delay:${(-6 + at * 6 - 3).toFixed(2)}s;transform:translateX(${x}px)">${t}</g></g>`;
  const css = `${run.css}.d{animation:d .5s steps(12) infinite}@keyframes d{to{transform:translateX(-24px)}}.x{animation:x 6s steps(58) infinite}@keyframes x{0%{transform:translateX(212px)}40%,100%{transform:translateX(-50px)}}.g{animation:g 6s steps(6) -1.3s infinite;transform:translateY(-21px)}@keyframes g{0%,13%{transform:none}19%,43%{transform:translateY(-21px)}49%,73%{transform:translateY(21px)}79%,100%{transform:none}}`;
  return { body: still(b) + dash + `<g transform="translate(38 ${lane[1] + 4})"><g class="g">${run.svg}</g></g>` + taxi(cab, lane[1], 0.25, 70) + taxi(red, lane[2], 0.32, 142) + taxi(cab, lane[0], 0.55) + taxi(blue, lane[1], 0.61) + taxi(cab, lane[2], 0.85) + taxi(violet, lane[0], 0.9), css };
}

// ------------------------------------------------------ Taxi Cat Gets Big
export function getsbig() {
  const b = new Buf(SW, SH), S = ['#3b2f5c', '#5b3d6b', '#864b72', '#b85e6d', '#e27d63', '#f6a867', '#fccb84'], r = rng(12), n = noise2(6);
  b.fill((x, y) => ramp(S, (y / 60) * 6 + 0.4 + n(x * 0.02, y * 0.08) * 0.5, x, y, 0.8));
  // far skyline
  for (let x = 0; x < SW;) { const w = 7 + Math.floor(r() * 9), h = 16 + Math.floor(r() * 24); b.rect(x, SH - 14 - h, w, h + 14, '#7a4268'); for (let j = 0; j < h; j += 4) for (let i = 2; i < w - 1; i += 3) if (r() < 0.25) b.set(x + i, SH - 11 - h + j, '#f6a867'); x += w; }
  // the cat
  const O = '#f28c35', L = '#ffb866', D = '#c4601f', DD = '#8f3f1a', W = '#fff0da', P = '#f29aa0', cx = 104, cy = 38, K = '#3a1c22';
  const tri = (A, B, C, f) => { const e = (p, q, x, y) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), sg = Math.sign(e(A, B, C[0], C[1])); for (let y = 0; y < 40; y++) for (let x = 50; x < 160; x++) if (e(A, B, x, y) * sg >= 0 && e(B, C, x, y) * sg >= 0 && e(C, A, x, y) * sg >= 0) b.set(x, y, f(x, y)); };
  const ear = (s) => { tri([cx + s * 32, 3], [cx + s * 36, 31], [cx + s * 11, 14], (x) => (s < 0 ? (x < cx - 32 ? L : O) : D)); tri([cx + s * 30, 9], [cx + s * 32, 23], [cx + s * 19, 14], () => (s < 0 ? P : '#d97b84')); };
  const inHead = (x, y) => ((x - cx) / 36) ** 2 + ((y - cy) / 27) ** 2 < 1;
  for (let y = 60; y < SH; y++) for (let x = cx - 40; x < cx + 40; x++) if (((x - cx) / 40) ** 2 + ((y - 84) / 30) ** 2 < 1) b.set(x, y, x > cx + 16 + bayer(x, y) * 8 ? D : O);
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (inHead(x, y)) { const t = (x - cx) / 36 + (y - cy) / 50 + (bayer(x, y) - 0.5) * 0.18; b.set(x, y, t > 0.72 ? D : t < -0.78 ? L : O); }
  ear(-1); ear(1);
  for (const s of [0, -7, 7]) for (let j = 0; j < (s ? 8 : 11); j++) for (let i = -1; i < 2; i++) if (j < (s ? 7 : 10) || !i) b.set(cx + s + i, 12 + j + (s ? 1 : 0), D);
  for (const s of [-1, 1]) for (const [y, l] of [[37, 9], [43, 11], [49, 8]]) for (let i = 0; i < l; i++) for (let k = 0; k < 2; k++) if (inHead(cx + s * (35 - i), y + k)) b.set(cx + s * (35 - i), y + k, D);
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (((x - cx) / 15) ** 2 + ((y - 51) / 9.5) ** 2 < 1) b.set(x, y, x > cx + 9 ? '#eccfae' : W);
  b.rect(cx - 2, 44, 5, 2, '#e2606e').rect(cx - 1, 46, 3, 1, '#e2606e').rect(cx, 47, 1, 3, K); for (const s of [-1, 1]) b.set(cx + s, 50, K).set(cx + s * 2, 51, K).set(cx + s * 3, 51, K).set(cx + s * 4, 50, K);
  for (const s of [-1, 1]) { b.line(cx + s * 13, 48, cx + s * 45, 44, '#fff0da').line(cx + s * 13, 52, cx + s * 44, 54, '#fff0da'); }
  const eyes = new Buf(SW, SH), pup = new Buf(SW, SH), lid = new Buf(SW, SH);
  for (const s of [-1, 1]) { const ex = cx + s * 15; for (let y = -6; y <= 6; y++) for (let x = -7; x <= 7; x++) { const q = (x / 7.2) ** 2 + (y / 6) ** 2; if (q < 1) eyes.set(ex + x, 34 + y, q > 0.72 ? K : y > 2 ? '#8fd45a' : '#c5f06c'); if (q < 1.02) lid.set(ex + x, 34 + y, y >= 1 && y < 3 && q < 0.95 ? K : O); } pup.rect(ex - 1, 30, 3, 8, '#1c1420').set(ex - 1, 31, '#ffffff').set(ex, 31, '#ffffff'); }
  // near buildings the paws rest on
  const front = new Buf(SW, SH), B = [[0, 19, 30, '#c9694f', '#9c4a40'], [19, 22, 22, '#7d8fa8', '#566782'], [41, 24, 17, '#cdb588', '#a38a62'], [65, 21, 13, '#7fa67f', '#55795f'], [86, 36, 10, '#b184a8', '#855d82'], [122, 21, 13, '#7d8fa8', '#566782'], [143, 24, 17, '#c9694f', '#9c4a40'], [167, 21, 25, '#7fa67f', '#55795f'], [188, 20, 33, '#cdb588', '#a38a62']], street = SH - 13;
  for (const [x, w, h, c, d] of B) { front.rect(x, street - h, w, h, c).rect(x + w - 4, street - h, 4, h, d).rect(x, street - h, w, 2, '#f2dcc0').rect(x, street - h + 2, w, 1, d); for (let y = street - h + 5; y < street - 3; y += 5) for (let i = x + 3; i < x + w - 5; i += 4) front.rect(i, y, 2, 3, r() < 0.6 ? '#ffe39a' : '#4a3a58'); }
  for (const s of [-1, 1]) { const px = cx + s * 42; for (let y = 47; y < 60; y++) for (let x = px - 11; x <= px + 11; x++) if (((x - px) / 11) ** 2 + ((y - 54) / 7) ** 2 < 1) front.set(x, y, x > px + 5 ? D : y < 50 ? L : O); for (const t of [-4, 1, 5]) front.rect(px + t, 55, 1, 5, DD); }
  front.rect(0, street, SW, 2, '#d9c0a4').rect(0, street + 2, SW, 11, '#3b3444'); for (let x = 0; x < SW; x += 14) front.rect(x, street + 7, 7, 1, '#e9d9a0');
  const cab = new Buf(20, 9); cab.rect(5, 0, 9, 3, '#ffc928').rect(6, 1, 3, 2, '#26364a').rect(10, 1, 3, 2, '#26364a').rect(1, 3, 18, 4, '#ffc928').rect(1, 6, 18, 1, '#d9970f').rect(18, 3, 1, 2, '#fff8d2').rect(1, 3, 1, 2, '#e23b3b').rect(3, 6, 4, 3, '#17141c').rect(13, 6, 4, 3, '#17141c'); for (let i = 0; i < 5; i++) cab.set(6 + i * 2, 4, '#17141c');
  const css = '.x{transform:translateX(62px);animation:x 7s steps(118) -2s infinite}@keyframes x{from{transform:translateX(-24px)}to{transform:translateX(212px)}}.e{animation:e 7s steps(1) -2s infinite}@keyframes e{0%{transform:translateX(-3px)}28%{transform:translateX(-2px)}40%{transform:translateX(-1px)}48%{transform:none}56%{transform:translateX(1px)}66%{transform:translateX(2px)}78%{transform:translateX(3px)}}.i{opacity:0;animation:i 7s steps(1) -2s infinite}@keyframes i{0%{opacity:0}94%{opacity:1}97%{opacity:0}}';
  return { body: still(b) + layer(eyes) + layer(pup, 'class="e"') + layer(lid, 'class="i"') + still(front) + `<g transform="translate(0 ${street + 1})">${layer(cab, 'class="x"')}</g>`, css };
}

// ------------------------------------------------ Debunking Physics in Space
export function space() {
  const b = new Buf(SW, SH), n = noise2(31), n2 = noise2(32), r = rng(77), N = ['#07050f', '#0d0819', '#170d29', '#25133d', '#381b54'];
  b.fill((x, y) => ramp(N, 0.6 + Math.max(0, n(x * 0.016, y * 0.03) + 0.35 * n2(x * 0.05, y * 0.07)) * 4.6 * (0.4 + 0.6 * glow(x, y, 95, 40, 120)), x, y, 0.9));
  const star = [new Buf(SW, SH), new Buf(SW, SH)]; for (let i = 0; i < 80; i++) { const x = Math.floor(r() * SW), y = Math.floor(r() * SH); if (Math.hypot(x - 165, y - 40) < 30 || Math.hypot(x - 28, y - 66) < 14 || Math.hypot(x - 72, y - 14) < 6 || (y < 25 && x < 56) || (x > 118 && y > 30 && y < 60)) continue; star[i % 2].set(x, y, ['#ffffff', '#b9a6e8', '#6d5a9c'][i % 3]); }
  const planet = (cx, cy, R, C, seed, band) => { const m = noise2(seed); b.disc(cx, cy, R, (x, y) => { const z = Math.sqrt(Math.max(0, R * R - x * x - y * y)) / R, l = (-x * 0.62 - y * 0.5) / R + z * 0.55; return ramp(C, l * (C.length - 0.6) + (band ? Math.sin((y + m(x * 0.05, y * 0.2) * 5) * band) * 0.7 : m(x * 0.12, y * 0.12) * 1.5), cx + x, cy + y, 0.9); }); };
  const ring = (front) => { for (let a = 0; a < 6.283; a += 0.004) for (let k = 35; k < 47; k++) { if (k === 40 || k === 41) continue; const x = Math.cos(a) * k, y = Math.sin(a) * k * 0.24, X = 165 + x * 0.96 - y * 0.3, Y = 40 + y - x * 0.2; if (Math.sin(a) > 0 !== front) continue; b.set(X, Y, x > 12 && !front ? '#3a2440' : k < 40 ? '#e8b48a' : '#b0787c'); } };
  ring(false); planet(165, 40, 27, ['#2a1030', '#5a1f45', '#97375a', '#d9606a', '#f59a72', '#ffd09a'], 3, 0.42); ring(true);
  planet(28, 66, 12, ['#0c1c30', '#14425a', '#1f7a80', '#4fbf9a', '#c2f0b8'], 9); planet(72, 14, 4, ['#4a4460', '#8a84a6', '#d6d2e8'], 12);
  const P = { k: '#3b3452', K: '#5c5378', g: '#8a80a8', p: '#e06bff', P: '#9a3cc4', s: '#e0a27c', h: '#8a80a8', w: '#ffffff', o: '#120e1c' };
  const ship = ['..KK............................', '.kKKp...........................', '.kKKpp..............hh..........', '.kkKKp.............hhss.........', '..kKKpK............ppsso........', '..kkKKKKKKKKKKKKKKKKKKKKpp......', '.kkKKgggKKKKKKKKKKgggggKKpppK...', 'PkkKKKKKKKKpppKKKKKKKKKKKKKKKKpp', 'PkkkKKKKKKpwwppKKKKKKKKKKKKKKKpP', 'PkkkkkkkkKppwpPkkkKKKKKKKKKKKKpp', '..kkkkkkkkPPPPkkkkkkkkkkkkkkkk..', '....kkkkkkkkkkkkkkkkkkkkkkkk....', '......KggggggggKK..kkk..........', '.....KgggggggKKK................', '....KKKKKKKKKK..................'];
  const prop = [0, 1].map((k) => { const q = new Buf(4, 24); k ? q.rect(1, 6, 1, 12, '#efe4ff') : q.rect(1, 0, 2, 24, '#5d566e').rect(1, 0, 1, 24, '#9a92ad'); return layer(q); }), pr = flip('q', prop, 0.24);
  const fl = [9, 14, 11].map((l, k) => { const q = new Buf(20, 7); for (let i = 0; i < l; i++) { const h = Math.max(1, Math.round(4 * (1 - i / l) + (k === 1 && i % 3 === 0 ? 1 : 0))); q.rect(19 - i, 3 - (h >> 1), 1, h, i < 3 ? '#ffffff' : i < l * 0.55 ? '#f08cff' : '#a13fd0'); } return layer(q); }), ff = flip('f', fl, 0.36);
  // HUD: the pause menu lets you change the laws of physics
  const H = new Buf(SW, SH); text(H, 'Gravity', 7, 6, '#efe4ff'); H.rect(7, 17, 42, 5, '#efe4ff').rect(8, 18, 40, 3, '#0d0819');
  const css = `${pr.css}${ff.css}.s{animation:s 4s steps(1) infinite}.s1{animation-delay:-2s}@keyframes s{0%{opacity:1}60%{opacity:.3}}.h{animation:h 3.2s steps(5) infinite alternate}@keyframes h{from{transform:translateY(-3px)}to{transform:translateY(3px)}}.b{transform-origin:8px 0;animation:b 10s steps(12) infinite alternate}@keyframes b{0%,10%{transform:scaleX(.3)}90%,100%{transform:scaleX(1)}}`;
  return { body: still(b) + star.map((q, i) => layer(q, `class="s s${i}"`)).join('').replace(/^/, '') + `<g transform="translate(72 32)"><g class="h"><g transform="translate(-18 6)">${ff.svg}</g>${spr(ship, P, 0, 0, '', { outline: '#120e1c' })}<g transform="translate(31 -3)">${pr.svg}</g></g></g>` + layer(H) + '<path class="b" fill="#c24be0" d="M8 18h40v3h-40z"/>', css };
}

// ------------------------------------------------------------------ thesis
const NAP = ['..............oo....oo....', '.............oOoooooOoo...', '.....oooooooooooooooooo...', '...oooOoooOoooooOooooOoo..', '..oooOoooOoooooookkokkoo..', '.ooooOoooOoooOooooopooool.', '.ooooooooooooooOoowwwwoo..', 'Oooooooooooooooooooooooo..', 'OOOooooooooooooollooollo..', '.OOOOOOOOOOOOOOOOOOOOOO...'];
export function thesis() {
  const b = new Buf(SW, SH), n = noise2(14), R = ['#0c1222', '#121a30', '#1a2540', '#263350', '#3a4560', '#5b5a64', '#8a6f5c', '#b98c5e'], desk = 66;
  b.fill((x, y) => ramp(R, 0.9 + glow(x, y, 176, 34, 62) * 5.6 + glow(x, y, 88, 36, 70) * 1.3 + n(x * 0.03, y * 0.03) * 0.3, x, y, 0.9));
  // window with rain
  b.rect(8, 6, 36, 40, '#4a5068').rect(10, 8, 32, 36, '#0b1730'); for (let i = 0; i < 9; i++) { const h = 6 + ((i * 7) % 13); b.rect(10 + i * 4 - (i > 7), 44 - h, 4 - (i > 7), h, '#15264a'); if (i % 2) b.set(12 + i * 4 - (i > 7 ? 2 : 0), 47 - h, '#ffd98a'); } b.rect(25, 8, 2, 36, '#4a5068').rect(10, 25, 32, 1, '#4a5068').rect(6, 46, 40, 2, '#6a6f86');
  // desk
  b.fill((x, y) => (y < desk ? null : y === desk ? '#c99462' : y > desk + 10 ? (y === desk + 11 ? '#2b1a1c' : '#3c2422') : ramp(['#4a2c26', '#6b4030', '#8c573a', '#b0743f'], 0.8 + glow(x, y, 170, 66, 90, 2) * 3, x, y, 0.8)));
  // monitor
  const mx = 58, my = 8, mw = 76, mh = 50; b.rect(mx + 28, my + mh, 20, 6, '#6f6a72').rect(mx + 18, my + mh + 5, 40, 3, '#8c8790').rect(mx, my, mw, mh, '#b9b2ab').rect(mx, my, mw, 2, '#e2dbd0').rect(mx + mw - 3, my, 3, mh, '#8d8584').rect(mx, my + mh - 3, mw, 3, '#8d8584').rect(mx + 5, my + 5, mw - 11, mh - 13, '#0a1a24').rect(mx + mw - 14, my + mh - 6, 5, 2, '#58d68d');
  const sx = mx + 6, sy = my + 6, sw = mw - 13, r = rng(3); let y = sy + 19; for (let l = 0; l < 4; l++) { let x = sx + 3; while (x < sx + sw - 8) { const w = Math.min(4 + Math.floor(r() * 9), sx + sw - 3 - x), hot = r() < 0.2; b.rect(x, y, w, 2, hot ? '#ffb454' : l % 2 ? '#3f7f8c' : '#5fb0b8'); x += w + 2; } y += 4; }
  // lamp
  b.rect(172, desk - 3, 18, 3, '#2f3a4c').rect(180, 34, 2, 30, '#3f4c62'); for (let j = 0; j < 11; j++) b.rect(172 - j, 22 + j, 18 + j * 2 - 6 + 6, 1, j > 9 ? '#fff0c2' : j < 2 ? '#e0705c' : '#c4523f'); b.rect(176, 33, 10, 2, '#fff6d8');
  // papers and mug
  b.rect(18, desk - 5, 26, 5, '#d9d2c4').rect(20, desk - 7, 26, 2, '#f4eee0').rect(18, desk - 3, 26, 1, '#a79f94').rect(20, desk - 5, 24, 1, '#a79f94'); b.rect(48, desk - 8, 7, 8, '#4f8fb0').rect(48, desk - 8, 7, 1, '#8cc4dc').rect(46, desk - 6, 2, 4, '#4f8fb0').rect(54, desk - 7, 1, 7, '#386a88');
  const cp = { o: '#ff9a3c', O: '#c4601f', l: '#ffc27a', w: '#ffe9cf', k: '#5a2a18', p: '#ef7a86' };
  const cat = [0, 1].map((k) => { const q = new Buf(30, 14); q.sprite(NAP, cp, 1, 2, { outline: '#2a1a24' }); if (k) q.rect(6, 3, 8, 1, '#ff9a3c').rect(6, 2, 8, 1, '#2a1a24'); return layer(q); }), cf = flip('c', cat, 3);
  // speech waveform scrolling across the screen
  const wv = new Buf(sw * 2, 15); for (let i = 0; i < sw * 2; i++) { const t = (i % sw) / sw, a = Math.abs(Math.sin(t * 6.283 * 3) * Math.sin(t * 6.283 * 2 + 1)) * 0.8 + 0.12 * Math.abs(Math.sin(t * 6.283 * 17)), h = Math.max(1, Math.round(a * 7)); if (i % 2 === 0) wv.rect(i, 7 - h, 1, h * 2, h > 5 ? '#b8fff0' : '#58d6c4'); }
  const rain = [...Array(16)].map((_, i) => `M${11 + ((i * 7) % 30)} ${8 + ((i * 11) % 36)}h1v3h-1zM${11 + ((i * 7) % 30)} ${8 + ((i * 11) % 36) - 36}h1v3h-1z`).join('');
  const css = `${cf.css}.w{animation:w ${sw / 10}s steps(${sw}) infinite}@keyframes w{to{transform:translateX(-${sw}px)}}.n{animation:n 1.2s steps(6) infinite}@keyframes n{to{transform:translateY(36px)}}.z{opacity:0;animation:z 3s steps(8) infinite}.z1{animation-delay:-1.5s}@keyframes z{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(6px,-12px)}}`;
  const zz = (x, y, k) => `<path class="z ${k ? 'z1' : ''}" fill="#dfe6ff" d="M${x} ${y}h4v1h-1v1h-1v1h2v1h-4v-1h1v-1h1v-1h-2z"/>`;
  return { body: still(b) + `<clipPath id="q"><rect x="${sx}" y="${sy}" width="${sw - 1}" height="16"/></clipPath><g clip-path="url(#q)"><g transform="translate(${sx} ${sy + 1})">${layer(wv, 'class="w"')}</g></g><clipPath id="u"><path d="M10 8h15v17h-15zM27 8h15v17h-15zM10 26h15v18h-15zM27 26h15v18h-15z"/></clipPath><g clip-path="url(#u)"><path class="n" fill="#6f8fc4" d="${rain}"/></g><g transform="translate(138 ${desk - 11})">${cf.svg}</g>${zz(164, 50, 0)}${zz(164, 50, 1)}`, css };
}
