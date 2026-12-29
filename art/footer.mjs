// Chicago at the same hour as the banner: skyline, elevated track, a passing
// L train, and the cat asleep on a rooftop beside a water tank.
import { Buf, bayer, noise2, rng } from './lib.mjs';
import { layer, still, flip } from './svg.mjs';
import { SKY } from './sky.mjs';
export const FW = 423, FH = 76;
const NAP = ['..............oo....oo....', '.............oOoooooOoo...', '.....oooooooooooooooooo...', '...oooOoooOoooooOooooOoo..', '..oooOoooOoooooookkokkoo..', '.ooooOoooOoooOooooopooool.', '.ooooooooooooooOoowwwwoo..', 'Oooooooooooooooooooooooo..', 'OOOooooooooooooollooollo..', '.OOOOOOOOOOOOOOOOOOOOOO...'];
// Buildings, track and train. The banner looks out on the same view.
export function skyline(m) {
  const dusk = m === 'night', sky = SKY[m].slice(dusk ? 3 : 2), b = new Buf(FW, FH), r = rng(21), n = noise2(55);
  b.fill((x, y) => { const t = (y / 50) * (sky.length - 1) + n(x * 0.012, y * 0.06) * 0.6 + (bayer(x, y) - 0.5) * 0.45; return sky[Math.max(0, Math.min(sky.length - 1, Math.floor(t + 0.5)))]; });
  const C = dusk ? { far: '#5d4a6c', far2: '#6c5575', a: '#232a4c', al: '#39406a', b: '#1a2040', bl: '#2c335a', win: ['#ffd98a', '#ffb765', '#fff0c4'], off: '#2c3358', p: 0.5 } : { far: '#a9b6cc', far2: '#bcc6d6', a: '#6b7fa6', al: '#93a6c6', b: '#5a6d94', bl: '#8093b8', win: ['#dfe9f2', '#fff4dc', '#c9d8e8'], off: '#5a6d94', p: 0.62 };
  for (let x = 0; x < FW;) { const w = 6 + Math.floor(r() * 12), h = 12 + Math.floor(r() * 20) + 10 * Math.exp(-(((x - 230) / 90) ** 2)); b.rect(x, 62 - h, w, h, r() < 0.5 ? C.far : C.far2); x += w; }
  const wins = (x, y, w, h, dx = 3, dy = 3, p = C.p) => { for (let j = y; j < y + h; j += dy) for (let i = x; i < x + w; i += dx) b.set(i, j, r() < p ? C.win[Math.floor(r() * 3)] : C.off); };
  const slab = (x, w, h, k = 'a', dx = 3, dy = 3) => { const y = 62 - h; b.rect(x, y, w, h, C[k]).rect(x, y, 2, h, C[k + 'l']).rect(x, y, w, 1, C[k + 'l']); wins(x + 3, y + 3, w - 4, h - 4, dx, dy); };
  for (const [x, w, h, k] of [[4, 15, 20, 'b'], [22, 12, 28, 'a'], [37, 17, 17, 'b'], [57, 11, 33, 'a'], [71, 16, 23, 'b'], [103, 12, 30, 'b'], [118, 15, 22, 'a'], [172, 14, 27, 'b'], [189, 11, 36, 'a'], [203, 15, 25, 'b'], [264, 13, 31, 'a'], [280, 16, 22, 'b'], [327, 14, 29, 'b'], [345, 16, 20, 'a'], [364, 12, 32, 'b'], [380, 17, 18, 'a'], [400, 13, 26, 'b'], [414, 9, 20, 'a']]) slab(x, w, h, k);
  // Hancock: tapered, cross-braced, twin antennas
  for (let y = 12; y < 62; y++) { const hw = 6 + (y - 12) * 0.09; for (let x = Math.round(95 - hw); x <= 95 + hw; x++) b.set(x, y, x < 95 - hw + 2 ? C.al : C.a); }
  for (let k = 0; k < 4; k++) { const y0 = 14 + k * 12, a = 6 + (y0 - 12) * 0.09, c = 6 + (y0) * 0.09; b.line(95 - a, y0, 95 + c, y0 + 11, C.al).line(95 + a, y0, 95 - c, y0 + 11, C.al); } b.rect(91, 3, 1, 9, C.a).rect(98, 5, 1, 7, C.a).rect(89, 11, 13, 1, C.win[2]);
  // Willis Tower: stepped bundled tubes, twin antennas
  b.rect(143, 26, 24, 36, C.b).rect(143, 26, 2, 36, C.bl).rect(146, 15, 18, 12, C.b).rect(146, 15, 2, 12, C.bl).rect(150, 7, 10, 9, C.b).rect(150, 7, 2, 9, C.bl).rect(152, 0, 1, 7, C.bl).rect(157, 0, 1, 7, C.bl); wins(153, 9, 6, 5); wins(149, 17, 14, 8); wins(146, 28, 20, 32); for (const y of [25, 14, 6]) b.rect(y === 6 ? 150 : y === 14 ? 146 : 143, y + 1, y === 6 ? 10 : y === 14 ? 18 : 24, 1, dusk ? '#11162f' : '#4a5c82');
  // Trump-style setbacks with a spire, then the Aon slab, Marina City and the Crain diamond
  b.rect(228, 30, 24, 32, C.a).rect(228, 30, 2, 32, C.al).rect(232, 19, 18, 12, C.a).rect(232, 19, 2, 12, C.al).rect(237, 11, 11, 9, C.a).rect(237, 11, 2, 9, C.al).rect(242, 1, 1, 10, C.al); wins(240, 13, 7, 6); wins(235, 21, 14, 8); wins(231, 32, 20, 28);
  slab(300, 13, 47, 'a', 2, 4); for (const x of [208, 218]) { for (let y = 33; y < 62; y++) b.rect(x, y, 8, 1, y % 2 ? C.al : C.b); b.rect(x + 2, 30, 4, 3, C.b); }
  for (let y = 24; y < 62; y++) for (let x = 314; x < 327; x++) if (y > 24 + (x - 314) * 0.9) b.set(x, y, y < 25.6 + (x - 314) * 0.9 ? C.al : x < 316 ? C.bl : C.b); wins(317, 40, 9, 20);
  // elevated track
  const T = dusk ? ['#0a0d1c', '#141936', '#2a3158', '#e08a5a'] : ['#23392f', '#3a5a48', '#5f8268', '#f6e7c4'];
  b.rect(0, 60, FW, 1, T[2]).rect(0, 61, FW, 3, T[1]).rect(0, 64, FW, 1, T[0]); for (let x = 6; x < FW; x += 26) { b.rect(x, 64, 3, 12, T[1]).rect(x, 64, 1, 12, T[2]).line(x + 2, 69, x + 8, 64, T[1]).line(x, 69, x - 6, 64, T[1]); } for (let x = 0; x < FW; x += 4) b.set(x, 62, T[0]).set(x + 1, 62, T[0]);
  for (let y = 65; y < FH; y++) for (let x = 0; x < FW; x++) if (b.get(x, y) !== T[1] && b.get(x, y) !== T[2]) b.set(x, y, y < 72 ? (dusk ? '#10142a' : '#8598ad') : dusk ? '#080a17' : '#5c7080');
  for (let x = 12; x < FW; x += 26) b.rect(x + 4, 73, 6, 1, dusk ? '#c9a55e' : '#e6edf2');
  // the train: four cars, lit windows
  const car = 46, tr = new Buf(car * 4 + 2, 14), M = dusk ? ['#8e97b4', '#c3cbe0', '#5e6786', '#ffe39a'] : ['#c9d2da', '#f4f7f9', '#93a0ae', '#4d6480'];
  for (let k = 0; k < 4; k++) { const x = k * car; tr.rect(x + 1, 1, car - 3, 10, M[0]).rect(x + 1, 0, car - 3, 1, M[1]).rect(x + 1, 1, car - 3, 1, M[1]).rect(x + 1, 9, car - 3, 1, '#c8323c').rect(x + 1, 10, car - 3, 1, M[2]).rect(x + car - 2, 6, 2, 3, '#2a2f44'); for (let i = 0; i < 7; i++) { const d = i === 1 || i === 5; tr.rect(x + 4 + i * 6, d ? 2 : 3, 4, d ? 7 : 4, d ? M[2] : M[3]); if (d) tr.rect(x + 5 + i * 6, 3, 2, 3, M[3]); } for (const i of [6, 11, 32, 37]) tr.rect(x + i, 11, 3, 2, '#1a1d2c'); }
  tr.rect(car * 4 - 3, 3, 2, 3, '#fff6d8');
  return { b, tr, sky, n, C };
}
export function footer(m) {
  const dusk = m === 'night', { b, tr, sky, n, C } = skyline(m);
  // foreground rooftop with a water tank and the cat
  const f = new Buf(FW, FH), R = dusk ? ['#0b0f20', '#1a1f3a', '#343b62', '#4a3140', '#6b4650'] : ['#4a3038', '#8a4a44', '#c98468', '#7a5540', '#a87a58'], rx = 322, ry = 56;
  f.rect(rx, ry, 101, 20, R[1]).rect(rx - 2, ry - 2, 103, 3, R[2]).rect(rx - 2, ry + 1, 103, 1, R[0]); for (let y = ry + 3; y < FH; y += 3) { f.rect(rx, y, 101, 1, R[0]); for (let x = rx + ((y / 3) % 2 | 0) * 4; x < FW; x += 8) f.rect(x, y + 1, 1, 2, R[0]); }
  const tx = 383; for (const x of [tx + 1, tx + 9, tx + 18]) f.rect(x, 36, 2, 19, R[3]); f.line(tx + 2, 52, tx + 18, 39, R[3]).line(tx + 2, 39, tx + 18, 52, R[3]).rect(tx - 1, 35, 23, 2, R[3]);
  for (let y = 17; y < 35; y++) for (let x = 0; x < 21; x++) f.set(tx + x, y, x < 3 ? R[4] : x % 4 === 0 ? R[0] : x > 15 ? R[0] : R[3]); f.rect(tx, 21, 21, 1, R[0]).rect(tx, 29, 21, 1, R[0]); for (let j = 0; j < 8; j++) f.rect(tx + 10 - Math.round(j * 1.5), 9 + j, 1 + Math.round(j * 1.5) * 2, 1, j > 6 ? R[0] : R[4]);
  const cp = { o: '#ff9a3c', O: '#c4601f', l: '#ffc27a', w: '#ffe9cf', k: '#5a2a18', p: '#ef7a86' }, cat = [0, 1].map((k) => { const q = new Buf(30, 14); q.sprite(NAP, cp, 1, 2, { outline: dusk ? '#0b0f20' : '#4a2430' }); if (k) q.rect(6, 3, 8, 1, '#ff9a3c').rect(6, 2, 8, 1, dusk ? '#0b0f20' : '#4a2430'); return layer(q); }), cf = flip('c', cat, 3);
  const z = (k) => `<path class="z ${k ? 'z1' : ''}" fill="${dusk ? '#dfe6ff' : '#2a3560'}" d="M368 40h4v1h-1v1h-1v1h2v1h-4v-1h1v-1h1v-1h-2z"/>`;
  const css = `${cf.css}.t{animation:t 16s steps(206) infinite}@keyframes t{0%,8%{transform:translateX(-190px)}70%,100%{transform:translateX(430px)}}.z{opacity:0;animation:z 3s steps(8) infinite}.z1{animation-delay:-1.5s}@keyframes z{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(6px,-12px)}}.r{animation:r 2.4s steps(1) infinite}@keyframes r{50%{opacity:0}}`;
  const red = dusk ? '<path class="r" fill="#ff4b4b" d="M91 3h1v1h-1zM98 5h1v1h-1zM242 1h1v1h-1z"/>' : '';
  const top = new Buf(FW, 9).fill((x, y) => sky[y > 4 && n(x * 0.012, 0) * 0.6 + (bayer(x, y) - 0.5) * 0.45 > 0.5 ? 1 : 0]); for (const x of [152, 157]) top.rect(x, 4, 1, 5, C.bl); if (dusk) top.set(152, 3, '#ff4b4b').set(157, 3, '#ff4b4b');
  return { css, top, body: still(b) + red + `<g transform="translate(0 47)"><g class="t" transform="translate(60 0)">${layer(tr)}</g></g>` + still(f) + `<g transform="translate(341 42)">${cf.svg}</g>` + z(0) + z(1) };
}
