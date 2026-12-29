// Puts the room together and sets it moving.
import { Buf, quantize } from './lib.mjs';
import { layer, still, flip } from './svg.mjs';
import * as R from './room.mjs';
import { HERO, hero, POT, POTP, GEM, GEMP } from './scenes.mjs';
const { W, H, WIN } = R;
// Every movement steps on the same 15-a-second clock. Browsers redraw the whole
// image whenever any part changes, so changes that land together cost one redraw.
const T = (ticks) => +(ticks / 15).toFixed(4) + 's';
const px = (c, x, y, w = 1, h = 1) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`;
const at = (x, y, s) => `<g transform="translate(${x} ${y})">${s}</g>`;

export function banner(day) {
  const s = R.room(day), bulbs = R.furnish(s), fn = R.light(day), css = [], over = []; delete s.A.set;
  s.A.rect(366, 0, 1, 30, '#2c3a3a');
  // ---- screens: code on the left, the physics game on the right
  const scr = new Buf(W, H), C = ['#ff9d7a', '#7fe0ab', '#8cc0ff', '#ffe08a', '#c9b6ff', '#e8e4f0']; let k = 3; const lines = []; for (let j = 0; j < 9; j++) { let x = 157 + [0, 2, 4, 4, 6, 4, 2, 2, 0][j] * 1; const parts = []; const n = 2 + ((j * 5) % 3); for (let i = 0; i < n; i++) { const w = 3 + ((j * 7 + i * 5) % 8); if (x + w > 194) break; parts.push([x, 94 + j * 3, w, C[(k = (k * 7 + 3) % 6)]]); x += w + 2; } lines.push(parts); }
  lines.slice(0, 6).flat().forEach(([x, y, w, c]) => scr.rect(x, y, w, 1, c)); scr.rect(154, 92, 1, 28, '#26304a');
  scr.disc(262, 108, 8, (i, j) => (i * 0.7 + j * 0.6 > 3 ? '#4a2a5c' : (j + 20) % 5 < 2 ? '#e06b8a' : '#f2a07a')); for (const [x, y] of [[232, 96], [239, 104], [246, 95], [251, 116], [235, 114], [244, 109], [257, 95], [268, 97], [230, 106]]) scr.set(x, y, '#c9b6ff'); for (let i = -13; i < 14; i++) scr.set(262 + i, Math.round(108 - i * 0.25), Math.abs(i) > 7 || i % 2 ? '#ffe0b0' : null); scr.rect(230, 117, 12, 1, '#7fe0ab');
  scr.d.forEach((c, i) => { if (c && s.E.d[i]) s.E.d[i] = c; });
  // Flattens the room with the figures in a given pose.
  const pose = (typing, paw, tail) => { const f = new Buf(W, H).blit(R.me(typing)).blit(R.cat(paw, tail)), a = new Buf(W, H).blit(s.A), e = new Buf(W, H).blit(s.E); for (let i = 0; i < f.d.length; i++) if (f.d[i]) { a.d[i] = f.d[i]; e.d[i] = null; } const out = R.lit(a, fn).blit(e); return out; };
  const base = pose(0, 0, 0), diff = (b) => { const o = new Buf(W, H); b.d.forEach((c, i) => { if (c && c !== base.d[i]) o.d[i] = c; }); return o; };
  const tint = (b, x, y) => R.lit(b, (i, j, c) => fn(x, y, c));

  // ---- outside: the L, and snow or birds
  const [vx, vy] = [WIN.x, WIN.y]; css.push(`.t{animation:t ${T(270)} infinite}@keyframes t{0%{transform:translateX(-190px)}10%{transform:translateX(-190px);animation-timing-function:steps(162)}70%,100%{transform:translateX(210px)}}`);
  let sky = still(s.view) + `<g transform="translate(0 43)"><g class="t">${layer(s.train)}</g></g>`;
  if (!day) { let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, flake = (n, w) => [...Array(n)].map(() => { const x = Math.floor(rnd() * 200), y = Math.floor(rnd() * 62); return `M${x} ${y}h${w}v${w}h-${w}zM${x} ${y - 62}h${w}v${w}h-${w}z`; }).join(''); css.push(`.n{animation:n ${T(124)} steps(62) infinite}.n1{animation-duration:${T(186)}}@keyframes n{to{transform:translate(0,62px)}}`); sky += `<path class="n n1" fill="#a9b6dc" d="${flake(34, 1)}"/><path class="n" fill="#ffffff" d="${flake(20, 1)}"/>`; }
  else { css.push('.n{animation:n 26s steps(130) infinite}@keyframes n{from{transform:translateX(-20px)}to{transform:translateX(215px)}}'); sky += `<path class="n" fill="#4a5c82" d="M0 12h2v1h-2zM2 13h1v1h-1zM3 12h2v1h-2zM9 8h2v1h-2zM11 9h1v1h-1zM12 8h2v1h-2zM-6 7h2v1h-2zM-4 8h1v1h-1zM-3 7h2v1h-2z"/>`; }

  const typed = lines.slice(6).flat(), reveal = [typed, typed, [], ...typed.map((_, i) => typed.slice(0, i + 1))]; const code = flip('k', reveal.map((l) => l.map(([x, y, w, c]) => px(c, x, y, w)).join('')), reveal.length * 8 / 15); css.push(code.css);

  // ---- arcade cabinet: Taxi Cat in attract mode
  const road = '<path fill="#3a3a4c" d="M390 102h20v20h-20z"/><path class="d" fill="#ffe9a8" d="M396 97h1v3h-1zM396 104h1v3h-1zM396 111h1v3h-1zM396 118h1v3h-1zM403 97h1v3h-1zM403 104h1v3h-1zM403 111h1v3h-1zM403 118h1v3h-1z"/><g class="e"><path fill="#f2a03a" d="M398 114h1v1h-1zM401 114h1v1h-1zM398 115h4v4h-4z"/></g><g class="f"><path fill="#ffd23a" d="M391 92h4v7h-4z"/><path fill="#26364a" d="M391 96h4v1h-4z"/></g>';
  css.push(`.d{animation:d ${T(14)} steps(7) infinite}@keyframes d{to{transform:translateY(7px)}}.f{animation:f ${T(42)} steps(14) infinite}@keyframes f{to{transform:translateY(32px)}}.e{animation:e ${T(84)} steps(1) infinite}@keyframes e{0%{transform:none}35%{transform:translateX(6px)}70%{transform:none}}`);
  over.push(`<clipPath id="a"><path d="M390 102h20v20h-20z"/></clipPath><g clip-path="url(#a)">${road}</g>`);

  // ---- the Pottimea hero, loose on the top shelf
  const SX = 55, SY = 61, sh = (sword, extra) => { const q = new Buf(48, 24); q.sprite(hero, HERO, 2, 9, { outline: '#2a1510' }); if (sword === 0) q.rect(15, 9, 1, 9, '#e8f4ff').rect(16, 10, 1, 8, '#8fb0cc').rect(14, 18, 4, 1, '#f2c14e'); if (sword === 1) { q.rect(14, 18, 9, 1, '#e8f4ff').rect(14, 19, 9, 1, '#8fb0cc'); for (let a = -1.2; a < 0.4; a += 0.05) for (const r of [12, 13, 14]) q.set(11 + Math.cos(a) * r, 18 + Math.sin(a) * r, '#fff0b8'); } if (extra) extra(q); return q; };
  const pot = (q) => q.sprite(POT, POTP, 25, 13), chips = (d) => (q) => { for (let i = 0; i < 12; i++) { const a = -0.2 - i * 0.25; q.rect(Math.round(30 + Math.cos(a) * d * (1 + (i % 3) * 0.3)), Math.min(22, Math.round(21 + Math.sin(a) * d * 0.7 + (d > 6 ? (d - 6) * 1.4 : 0))), 1 + (i % 2), 1, [POTP.n, POTP.l, POTP.m][i % 3]); } }, gem = (y) => (q) => q.sprite(GEM, GEMP, 28, y);
  const H1 = [sh(0, pot), sh(0, pot), sh(0, pot), sh(1, chips(4)), sh(1, (q) => { chips(7)(q); gem(12)(q); }), sh(0, gem(7)), sh(0, gem(9)), sh(0, gem(7)), sh(0), sh(0), sh(0, pot), sh(0, pot)].map((q) => layer(quantize(tint(q, 74, 62), 60)));
  const hf = flip('h', H1, 4); css.push(hf.css); over.push(at(SX - 1, SY - 9 + 1, hf.svg));

  // ---- taxis on the rug, and the cat who has noticed them
  const cab = (Y, D, L) => { const q = new Buf(20, 9); q.rect(5, 0, 9, 3, Y).rect(5, 0, 9, 1, L).rect(6, 1, 3, 2, '#26364a').rect(10, 1, 3, 2, '#26364a').rect(1, 3, 18, 4, Y).rect(1, 6, 18, 1, D).rect(3, 6, 4, 3, '#17141c').rect(13, 6, 4, 3, '#17141c').rect(4, 7, 2, 1, '#8e887c').rect(14, 7, 2, 1, '#8e887c'); for (let i = 0; i < 5; i++) q.set(6 + i * 2, 4, '#17141c'); return q; };
  const lamps = (q, r) => q.rect(r ? 18 : 1, 3, 1, 2, '#fff8d2').rect(r ? 1 : 18, 3, 1, 2, '#ff4a3a'), cars = [['#ffc928', '#d9970f', '#ffe27a'], ['#ffc928', '#d9970f', '#ffe27a'], ['#ffc928', '#d9970f', '#ffe27a']];
  css.push('.x{animation:x 9s infinite}@keyframes x{0%{transform:translate(98px,194px);animation-timing-function:steps(54)}40%{transform:translate(272px,194px);animation-timing-function:steps(3)}42.2222%{transform:translate(276px,186px);animation-timing-function:steps(3)}44.4444%{transform:translate(272px,181px);animation-timing-function:steps(60)}88.8889%{transform:translate(98px,181px);animation-timing-function:steps(7)}94.0741%{transform:translate(92px,187px);animation-timing-function:steps(8)}100%{transform:translate(98px,194px)}}.r{animation:r 9s steps(1) infinite}.l{opacity:0;animation:l 9s steps(1) infinite}@keyframes r{0%{opacity:1}42.2222%{opacity:0}94.0741%{opacity:1}}@keyframes l{0%{opacity:0}42.2222%{opacity:1}94.0741%{opacity:0}}');
  cars.forEach((c, i) => { const w = `animation-delay:-${(i * 3 + 1.6).toFixed(1)}s`, d = `style="${w}"`, e = (on) => `style="${w};opacity:${+on}"`, L = (r) => { const q = R.lit(cab(...c), (x, y, v) => fn(230, 192, v)); return layer(lamps(q, r)); }; over.push(`<g class="x" ${d} transform="translate(${[110, 210, 160][i]} ${[194, 194, 181][i]})"><g class="r" ${e(i < 2)}>${L(1)}</g><g class="l" ${e(i > 1)}>${L(0)}</g></g>`); });
  // the taxis arrive every 3s; the paw goes up just before and comes down on time
  const up = layer(diff(pose(0, 1, 0))), down = layer(diff(pose(0, 2, 0))); css.push('.u,.w{opacity:0;animation:u 3s steps(1) -1.6s infinite}.w{animation-name:w}@keyframes u{0%{opacity:0}11.1111%{opacity:1}22.2222%{opacity:0}28.8889%{opacity:1}40%{opacity:0}}@keyframes w{0%{opacity:0}22.2222%{opacity:1}28.8889%{opacity:0}}'); over.push(`<g class="u">${up}</g><g class="w">${down}</g>`);
  const tl = flip('v', ['', layer(diff(pose(0, 0, 1))), '', layer(diff(pose(0, 0, 2)))], 3.2); css.push(tl.css); over.push(tl.svg);
  // me, typing
  const ty = flip('g', ['', layer(diff(pose(1, 0, 0)))], 10 / 15); css.push(ty.css); over.push(ty.svg);

  // ---- the ship from Physics in Space, in orbit around the lamp
  const SHIP = ['.K..........', 'KKp...sh....', 'KKKKKKKppK..', 'pKKgppKKKKKp', '.kkkkkkkkkk.', '...gggk.....'], SP = { K: '#6a6088', k: '#3f3858', g: '#8a80a8', p: '#e06bff', s: '#f2c09a', h: '#c9b6ff' }, mk = (fl) => { const q = new Buf(16, 8); q.sprite(SHIP, SP, 2, 1, { flip: fl, outline: '#1a1428' }); return q.set(fl ? 14 : 1, 4, '#ffffff').set(fl ? 15 : 0, 4, '#f08cff').rect(fl ? 1 : 14, 1, 1, 6, '#efe4ff'); };
  const K = 45, orb = [...Array(K + 1)].map((_, i) => { const a = (i / K) * 6.2832, x = Math.cos(a) * 36, y = Math.sin(a) * 11 - x * 0.24; return `${+((i / K) * 100).toFixed(2)}%{transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)}`; }).join('');
  css.push(`.o{animation:o 9s steps(3) infinite}@keyframes o{${orb}}.i{animation:i 9s steps(1) infinite}.j{opacity:0;animation:j 9s steps(1) infinite}@keyframes i{0%{opacity:1}50%{opacity:0}}@keyframes j{0%{opacity:0}50%{opacity:1}}`);
  // the far half of the orbit passes behind the lamp, the near half in front
  const ship = (c, fl) => at(358, 38, `<g class="o" transform="translate(-20 14)"><g class="${c}">${layer(mk(fl))}</g></g>`), lamp = new Buf(56, 30); R.planet(lamp, 28, 15); over.push(ship('j', false), at(338, 27, still(quantize(day ? R.lit(lamp, (x, y, c) => fn(x + 338, y + 27, c)) : lamp))), ship('i', true));

  // ---- the companion, keeping an eye on the build
  const wisp = (u) => { const q = new Buf(24, 14), A = u ? ['.##.', '####', '###.', '.#..'] : ['....', '.##.', '####', '.##.']; A.forEach((row, j) => [...row].forEach((c, i) => c === '#' && q.set(16 + i, 2 + j + (u ? 0 : 3), '#c9fff0').set(7 - i, 2 + j + (u ? 0 : 3), '#c9fff0'))); q.disc(12, 7, 4.2, (x, y) => (x + y < -2 ? '#ffffff' : x + y > 3 ? '#5cc9b0' : '#9af2dc')).rect(10, 7, 1, 2, '#0a3a3c').rect(13, 7, 1, 2, '#0a3a3c'); return layer(q); }, wf = flip('b', [wisp(1), wisp(0)], 8 / 15);
  css.push(wf.css + '.y{animation:y 3s steps(5) infinite alternate}@keyframes y{to{transform:translate(3px,-5px)}}'); over.push(at(232, 74, `<g class="y">${wf.svg}</g>`));

  // ---- small life: a chess move, music, steam, fairy lights
  css.push('.q{animation:q 8s steps(1) infinite}@keyframes q{0%{transform:none}30%{transform:translate(3px,-3px)}32%{transform:translate(7px,0)}80%{transform:translate(3px,-3px)}82%{transform:none}}.z{transform:translate(-14px,-18px);animation:z 4s infinite}.z1{opacity:0;animation-delay:-2s}@keyframes z{0%{opacity:1;transform:none;animation-timing-function:steps(8)}40%{opacity:1;transform:translate(-14px,-6px);animation-timing-function:steps(9)}100%{opacity:0;transform:translate(-14px,-38px)}}.m{animation:m 5s steps(15) infinite}@keyframes m{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(3px,-14px)}}.s{animation:s 4s steps(1) infinite}@keyframes s{0%{opacity:1}55%{opacity:.35}80%{opacity:1}}.c{animation:c 9s steps(1) infinite}@keyframes c{0%{opacity:1}61%{opacity:.6}62%{opacity:1}64%{opacity:.7}65%{opacity:1}}');
  const pawn = new Buf(4, 6); ['.##.', '.##.', '####', '.##.', '.##.', '####'].forEach((row, j) => [...row].forEach((c, i) => c === '#' && pawn.set(i, j, i ? '#e5d3b0' : '#fffaf0'))); over.push(at(33, 124, `<g class="q">${layer(tint(pawn, 35, 120))}</g>`));
  const note = `d="M2 0h4v1h-4zM2 1h1v4h-1zM5 1h1v3h-1zM0 5h3v2h-3zM3 4h3v2h-3z"`, nc = day ? '#3a4a6a' : '#ffd9a0'; over.push(at(339, 108, `<path class="z" fill="${nc}" ${note}/><path class="z z1" fill="${nc}" ${note}/>`));
  over.push(at(280, 110, `<path class="m" fill="${day ? '#ffffff' : '#c9d6ee'}" d="M0 0h1v2h-1zM1 2h1v2h-1z"/>`));
  const BC = ['#ffe08a', '#ff9a6a', '#8ff0d4', '#ffd0e0']; BC.forEach((c, k) => over.push(`<path class="s" style="animation-delay:-${T(k * 18)}" fill="${c}" d="${bulbs.filter((_, i) => i % 4 === k).map(([x, y]) => `M${x} ${y}h2v2h-2z`).join('')}"/>`));

  const w = (b) => still(quantize(b));
  return { css: css.join(''), body: `<clipPath id="w"><rect width="200" height="62"/></clipPath><g transform="translate(${vx} ${vy})" clip-path="url(#w)">${sky}</g>${w(base)}${code.svg}${over.join('')}<g class="c">${still(R.sign(day))}</g>`, still: base };
}
