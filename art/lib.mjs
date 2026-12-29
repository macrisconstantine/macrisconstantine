// Small pixel-art toolkit: a colour buffer, drawing helpers, and exporters that
// turn pixels into SVG paths (for things that move) or a tiny PNG (for things
// that don't, so browsers aren't redrawing thousands of shapes every frame).
import zlib from 'node:zlib';

export const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function noise2(seed) {
  const r = rng(seed), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const P = [...p, ...p], G = [...Array(256)].map(() => { const a = r() * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, i = X & 255, j = Y & 255;
    const d = (a, b) => { const g = G[P[P[(i + a) & 255] + ((j + b) & 255)]]; return g[0] * (u - a) + g[1] * (v - b); };
    const U = f(u), V = f(v);
    return ((d(0, 0) * (1 - U) + d(1, 0) * U) * (1 - V) + (d(0, 1) * (1 - U) + d(1, 1) * U) * V) * 1.45;
  };
}

export class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  clear(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = null; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  fill(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = fn(x, y); if (c) this.d[y * this.w + x] = c; } return this; }
  disc(cx, cy, r, c) { for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r) this.set(cx + x, cy + y, typeof c === 'function' ? c(x, y) : c); return this; }
  line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c); return this; }
  // art: array of strings, pal: char -> colour
  sprite(art, pal, x, y, { flip = false, outline = null } = {}) {
    const W = art[0].length, H = art.length, at = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? null : pal[art[j][flip ? W - 1 - i : i]] || null);
    if (outline) for (let j = -1; j <= H; j++) for (let i = -1; i <= W; i++) if (!at(i, j) && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) this.set(x + i, y + j, outline);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const c = at(i, j); if (c) this.set(x + i, y + j, c); }
    return this;
  }
  blit(b, x = 0, y = 0) { for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (b.d[j * b.w + i]) this.set(x + i, y + j, b.d[j * b.w + i]); return this; }
}

// Pixels -> one <path> per colour. Colours are painted most-common first, and a
// rectangle may run underneath any colour painted after it, which keeps
// dithered areas down to a fraction of the shapes they would otherwise need.
export function paths(buf) {
  const { w, h, d } = buf, count = new Map(); for (const c of d) if (c) count.set(c, (count.get(c) || 0) + 1);
  const order = [...count].sort((a, b) => b[1] - a[1]).map((e) => e[0]), rank = new Map(order.map((c, i) => [c, i]));
  const R = Int16Array.from(d, (c) => (c ? rank.get(c) : -1)), done = new Uint8Array(w * h); let out = '';
  order.forEach((c, k) => {
    let p = '', px = 0, py = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (R[i] !== k || done[i]) continue;
      let end = x; for (let q = x + 1; q < w && R[y * w + q] >= k; q++) if (R[y * w + q] === k && !done[y * w + q]) end = q;
      const rw = end - x + 1; let rh = 1, last = 1;
      for (let yy = y + 1; yy < h; yy++) { let need = 0, ok = true; for (let q = x; q <= end; q++) { const v = R[yy * w + q]; if (v < k) { ok = false; break; } if (v === k && !done[yy * w + q]) need++; } if (!ok) break; rh++; if (need) last = rh; if (rh - last > 3) break; }
      rh = last; for (let b = 0; b < rh; b++) for (let a = 0; a < rw; a++) if (R[(y + b) * w + x + a] === k) done[(y + b) * w + x + a] = 1;
      const dx = x - px, dy = y - py; p += `${p ? 'm' : 'M'}${dx}${dy < 0 ? '' : ' '}${dy}h${rw}v${rh}h-${rw}z`; px = x; py = y; paths.count = (paths.count || 0) + 1;
    }
    out += `<path fill="${c}" d="${p}"/>`;
  });
  return out;
}

const crcT = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(buf, s = 1, bg = null) {
  const W = buf.w * s, H = buf.h * s, raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = buf.d[((y / s) | 0) * buf.w + ((x / s) | 0)] || bg; if (c) { const o = y * (W * 4 + 1) + 1 + x * 4, [r, g, b] = hex(c); raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = 255; } }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
// Median cut, for layers whose lighting produces more colours than a palette holds.
export function quantize(buf, max = 255) {
  const count = new Map(); for (const c of buf.d) if (c) count.set(c, (count.get(c) || 0) + 1); if (count.size <= max) return buf;
  let boxes = [[...count].map(([c, n]) => [...hex(c), n, c])]; const span = (b) => { let best = [0, 0]; for (let k = 0; k < 3; k++) { let lo = 255, hi = 0; for (const p of b) { if (p[k] < lo) lo = p[k]; if (p[k] > hi) hi = p[k]; } if (hi - lo > best[0]) best = [hi - lo, k]; } return best; };
  while (boxes.length < max) { let bi = -1, bs = 0, bk = 0; boxes.forEach((b, i) => { if (b.length < 2) return; const [s, k] = span(b), w = s * Math.log2(2 + b.reduce((n, p) => n + p[3], 0)); if (w > bs) { bs = w; bi = i; bk = k; } }); if (bi < 0) break; const b = boxes[bi].sort((p, q) => p[bk] - q[bk]), tot = b.reduce((n, p) => n + p[3], 0); let acc = 0, cut = 1; for (let i = 0; i < b.length - 1; i++) { acc += b[i][3]; cut = i + 1; if (acc >= tot / 2) break; } boxes.splice(bi, 1, b.slice(0, cut), b.slice(cut)); }
  // then a few rounds of k-means, so no colour is averaged with a distant one
  const all = boxes.flat(), mean = (b) => { const n = b.reduce((s, p) => s + p[3], 0); return [0, 1, 2].map((k) => b.reduce((s, p) => s + p[k] * p[3], 0) / n); }; let mid = boxes.map(mean), near;
  for (let round = 0; round < 6; round++) { near = all.map((p) => { let best = 0, bd = Infinity; mid.forEach((m, i) => { const d = 2 * (p[0] - m[0]) ** 2 + 4 * (p[1] - m[1]) ** 2 + 3 * (p[2] - m[2]) ** 2; if (d < bd) { bd = d; best = i; } }); return best; }); const groups = mid.map(() => []); near.forEach((g, i) => groups[g].push(all[i])); mid = mid.map((m, i) => (groups[i].length ? mean(groups[i]) : m)); }
  const to = new Map(all.map((p, i) => [p[4], toHex(...mid[near[i]])]));
  buf.d = buf.d.map((c) => (c ? to.get(c) : c)); return buf;
}
export function indexedPng(buf) {
  const pal = [...new Set(buf.d.filter(Boolean))], at = new Map(pal.map((c, i) => [c, i + 1])); if (pal.length > 255) throw Error('too many colours');
  const bits = pal.length < 16 ? 4 : 8, row = Math.ceil((buf.w * bits) / 8), raw = Buffer.alloc((row + 1) * buf.h);
  for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) { const v = at.get(buf.d[y * buf.w + x]) || 0, o = y * (row + 1) + 1; if (bits === 8) raw[o + x] = v; else raw[o + (x >> 1)] |= x & 1 ? v : v << 4; }
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(buf.w, 0); ih.writeUInt32BE(buf.h, 4); ih[8] = bits; ih[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('PLTE', Buffer.from([0, 0, 0, ...pal.flatMap(hex)])), chunk('tRNS', Buffer.from([0])), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
export function readPng(b) {
  let o = 8, W, H, ct, pal, trns; const id = [];
  while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { W = d.readUInt32BE(0); H = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8) throw Error('depth ' + d[8]); } if (t === 'PLTE') pal = d; if (t === 'tRNS') trns = d; if (t === 'IDAT') id.push(d); o += n + 12; }
  const bpp = { 6: 4, 2: 3, 3: 1 }[ct], raw = zlib.inflateSync(Buffer.concat(id)), st = W * bpp, px = Buffer.alloc(st * H), out = new Buf(W, H);
  for (let y = 0; y < H; y++) { const f = raw[y * (st + 1)]; for (let i = 0; i < st; i++) { const a = i >= bpp ? px[y * st + i - bpp] : 0, u = y ? px[(y - 1) * st + i] : 0, c = i >= bpp && y ? px[(y - 1) * st + i - bpp] : 0, p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); px[y * st + i] = raw[y * (st + 1) + 1 + i] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]; } }
  for (let i = 0; i < W * H; i++) { let r, g, bl, al = 255; if (ct === 3) { const k = px[i]; [r, g, bl] = [pal[k * 3], pal[k * 3 + 1], pal[k * 3 + 2]]; al = trns && k < trns.length ? trns[k] : 255; } else { r = px[i * bpp]; g = px[i * bpp + 1]; bl = px[i * bpp + 2]; if (bpp === 4) al = px[i * 4 + 3]; } if (al > 127) out.d[i] = toHex(r, g, bl); }
  return out;
}
