import { trailBase } from './mountainPath.js';
export const extent = 18432;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seedRandom(17177),
  table = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    i1 = (i + 1) & 255,
    i0 = i & 255,
    j0 = (j & 255) << 8,
    j1 = ((j + 1) & 255) << 8;
  let a = x - i,
    b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (
    ((1 - a) * table[j0 + i0] + a * table[j0 + i1]) * (1 - b) +
    ((1 - a) * table[j1 + i0] + a * table[j1 + i1]) * b
  );
}
export function createHeight(buffer) {
  const data = new Int16Array(buffer),
    size = 1537;
  if (data.length !== size * size) throw Error('高程文件不完整');
  function raw(x, z) {
    const a = clamp(x / 24 + 768, 0, 1535.99999),
      b = clamp(z / 24 + 768, 0, 1535.99999);
    const i = a | 0,
      j = b | 0,
      p = j * size + i,
      u = a - i,
      v = b - j;
    return (
      0.25 *
      ((data[p] * (1 - u) + data[p + 1] * u) * (1 - v) +
        (data[p + size] * (1 - u) + data[p + size + 1] * u) * v)
    );
  }
  function height(x, z) {
    let h = raw(x, z);
    if (Math.abs(x) > 5800 || Math.abs(z) > 5800) return h;
    const close = Math.abs(x) < 1250 && Math.abs(z) < 3600;
    const micro = close ? noise(x * 0.156, z * 0.165) * 0.9 + noise(x * 0.41, z * 0.42) * 0.32 : 0;
    const detail = noise(x * 0.032, z * 0.034) * 4.6 + noise(x * 0.065, z * 0.069) * 1.9 + micro;
    h += detail;
    const outside = Math.hypot(Math.max(-60 - x, x - 42, 0), Math.max(-123 - z, z - 36, 0));
    const apron = Math.max(0, z - 36);
    const pathDist = Math.hypot(Math.max(0, Math.abs(x) - 11), Math.max(0, apron - 108));
    const cliff = Math.min(x - 42, 27) * 4.5;
    if (x > 42 && x < 175 && z > -210 && z < 140) {
      const rock = -cliff + detail * 1.8 - 3.0;
      const weight = smooth(-210, -83, z) * (1 - smooth(36, 140, z)) * (1 - smooth(75, 175, x));
      h += (Math.min(rock, h) - h) * weight;
    }
    if (outside < 80) h += (-0.08 - h) * (1 - smooth(0, x > 42 ? 11 : 75, outside));
    if (z >= 36 && pathDist < 42)
      h += (-0.2 - Math.min(apron, 108) / 6 - h) * (1 - smooth(0, 42, pathDist));
    if (z > 144 && z < 390) {
      const bend = -14 * smooth(214, 264, z) + 28 * smooth(264, 321, z);
      const y =
        -18 -
        Math.min(17, Math.max(0, z - 156)) * 0.365 -
        Math.min(19, Math.max(0, z - 185)) * 0.343 -
        Math.min(37, Math.max(0, z - 218)) * 0.331 -
        Math.min(40, Math.max(0, z - 269)) * 0.266;
      const w = 14 - 4 * smooth(206, 218, z);
      const u = Math.max(0, Math.abs(x - bend) - w);
      h += (y - 0.22 - h) * (1 - smooth(0, 54, u)) * (1 - smooth(320, 390, z));
    }
    // The northeast cliff has a stepped, fractured rim instead of a sheer box.
    if (x > 41 && x < 130 && z > -113 && z < 79) {
      const q = x - 41;
      const w =
        smooth(41.2, 47.4, x) *
        (1 - smooth(77, 130, x)) *
        smooth(-113, -84, z) *
        (1 - smooth(38, 79, z));
      h +=
        w *
        (4.7 * noise(x * 0.061, z * 0.071) +
          2.1 * noise(x * 0.32, z * 0.11) -
          3.1 * Math.abs(Math.sin(0.79 * q + 0.27 * z)));
    }
    if (z >= 204) h = trailBase(x, z, h, detail);
    return h;
  }
  return { height, raw };
}
