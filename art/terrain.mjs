// Mountains: a ridged-noise heightfield drawn front to back, one column at a
// time, then lit by a low sun and snapped to a short colour ramp.
import { Buf, noise2, bayer } from './lib.mjs';

function ridged(seed, oct = 6) {
  const ns = [...Array(oct)].map((_, i) => noise2(seed + i * 17));
  return (x, y) => { let a = 0.5, f = 1, w = 1, s = 0; for (const n of ns) { let v = 1 - Math.abs(n(x * f, y * f)); v = v * v * w; w = Math.max(0, Math.min(1, v * 1.9)); s += v * a; f *= 2.07; a *= 0.5; } return s; };
}

// opts: w,h, seed, horizon (screen y), z0,z1 (depth), env(x,z)->0..1, amp, freq, cam, sun, ramp, snow
export function range(o) {
  const b = new Buf(o.w, o.h), n = ridged(o.seed, o.oct || 6), F = o.focal || 260;
  const H = (x, z) => o.env(x, z) * (n(x * o.freq, z * o.freq) * o.amp + (o.base || 0));
  const L = Math.hypot(...o.sun), sun = o.sun.map((v) => v / L), top = new Array(o.w).fill(o.h);
  for (let sx = 0; sx < o.w; sx++) {
    let ymin = o.h;
    for (let z = o.z0; z < o.z1; z *= 1.0022) {
      const x = ((sx - o.w / 2) / F) * z, h = H(x, z), y = o.horizon - ((h - o.cam) / z) * F, yi = Math.max(0, Math.ceil(y));
      if (yi >= ymin) continue;
      const e = (z / F) * 0.9, dx = (H(x + e, z) - H(x - e, z)) / (2 * e), dz = (H(x, z + e) - H(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz);
      const lam = (-dx * sun[0] + sun[1] - dz * sun[2]) / l, e2 = e * 5, conc = (H(x + e2, z) + H(x - e2, z) + H(x, z + e2) + H(x, z - e2)) / 4 - h;
      const slope = 1 / l;
      for (let yy = yi; yy < ymin; yy++) {
        const hh = o.cam + ((o.horizon - yy) / F) * z;
        const c = o.shade({ x: sx, y: yy, h: hh, z, lam, slope, conc: conc / e2, d: bayer(sx, yy) - 0.5 }); if (c) b.d[yy * o.w + sx] = c;
      }
      ymin = yi;
    }
    top[sx] = ymin;
  }
  b.top = top; return b;
}
export const pick = (ramp, t) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];
