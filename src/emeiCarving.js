import { Vector3 } from 'three';
import { TAU } from './emeiGeometry.js';

const { sin, cos, floor, min, max, sqrt, abs } = Math;
export const curve = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (t) => min(1, max(0, t));
export function spline(rows, t) {
  const a = clamp(t) * (rows.length - 1),
    i = min(rows.length - 2, floor(a)),
    u = a - i;
  const p = rows[max(i - 1, 0)],
    q = rows[i],
    r = rows[i + 1],
    s = rows[min(i + 2, rows.length - 1)];
  return q.map(
    (v, k) =>
      v +
      0.5 *
        u *
        (r[k] - p[k] + u * (2 * p[k] - 5 * v + 4 * r[k] - s[k] + u * (-p[k] + 3 * v - 3 * r[k] + s[k]))),
  );
}

// Elliptical sections, each [y, lateral radius, depth radius, centre Z, centre X].
// The optional displacement follows the surface, so folds survive raking light.
export function loft(g, mat, rows, n = 28, res = 3, deform) {
  const steps = (rows.length - 1) * res;
  const sections = curve(steps, (t) => spline(rows, t));
  g.sheet(mat, n, steps, (u, v, i, j) => {
    const [y, rx, rz, z = 0, x = 0] = sections[j];
    const phi = (u - 0.5) * TAU;
    const p = [x + rx * sin(phi), y, z + rz * cos(phi)];
    return deform ? deform(p, phi, v) : p;
  });
}

// An oval brush carried along a spatial spline. Keep a parallel frame to avoid
// twisting the hems at the elbows and the raised hand near the ruyi.
export function sweep(g, mat, knots, axis = [1, 0, 0], n = 16, res = 4, ripple) {
  const count = (knots.length - 1) * res;
  const keys = curve(count, (t) => spline(knots, t));
  const pts = keys.map((k) => new Vector3(...k));
  const tangent = new Vector3(),
    normal = new Vector3(...axis).normalize();
  const frames = pts.map((p, j) => {
    tangent.subVectors(pts[min(j + 1, count)], pts[max(0, j - 1)]).normalize();
    const side = new Vector3().crossVectors(tangent, normal).normalize();
    normal.crossVectors(side, tangent).normalize();
    return [normal.clone().multiplyScalar(keys[j][3]), side.multiplyScalar(keys[j][4])];
  });
  g.sheet(mat, n, count, (u, v, i, j) => {
    const angle = TAU * u,
      r = ripple ? ripple(angle, v) : 1;
    return pts[j]
      .clone()
      .addScaledVector(frames[j][0], r * cos(angle))
      .addScaledVector(frames[j][1], r * sin(angle))
      .toArray();
  });
}

export function jewel(g, mat, x, y, z, r, petals = 8) {
  const n = petals * 3;
  g.sheet(mat, n, 4, (u, v) => {
    const a = u * TAU,
      rad = r * (1 - 0.84 * v) * (0.85 + 0.15 * cos(a * petals));
    return [
      x + rad * cos(a),
      y + rad * sin(a),
      z + r * (0.44 * sin(v * 3.8) + 0.12 * v * cos(a * petals)),
    ];
  });
  g.oval(mat, x, y, z + 0.28 * r, 0.25 * r, 0.25 * r, 0.19 * r, 0, 6, 4);
}
export function scallop(g, mat, path, r, count = 12) {
  g.tube(mat, curve(count, path), r, 5);
}

export function arch(g, mat, x, y, z, r, thickness, n = 18) {
  scallop(g, mat, (t) => [x + r * cos(t * TAU), y + r * sin(t * TAU), z], thickness, n);
}
export function beadChain(g, m, fn, count, r) {
  const pts = curve(count, fn);
  g.tube(m.shaded, pts, 0.43 * r, 4);
  for (const [x, y, z] of pts) g.oval(m.bright, x, y, z, r, r, r, 0, 6, 4);
}

// Two differently proportioned lotus mouldings, broader than they are tall.
// Paired creases inside each overlapping petal trace the central vein.
export function lotus(g, m, bottom, radius, rise, count, lower = false) {
  const { turn, at, sheet } = g;
  const section = lower
    ? [
        [1, 0],
        [0.99, 0.18],
        [0.96, 0.36],
        [0.87, 0.66],
        [0.75, 0.93],
        [0.69, 1],
      ]
    : [
        [0.59, 0],
        [0.72, 0.08],
        [0.87, 0.31],
        [0.96, 0.57],
        [1, 0.87],
        [1, 1],
      ];
  turn(
    m.gold,
    [...section.map(([r, y]) => [r * radius, bottom + rise * y]), [0.02, bottom + rise]],
    count * 4,
  );
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < count; i++) {
      at(0, bottom, 0, (TAU * (i + row * 0.5)) / count, () => {
        sheet(m.gold, 14, 9, (u, v) => {
          const s = 2 * u - 1,
            lobe = 1 - abs(s) ** 2.3;
          const y = lower
            ? (0.25 - row * 0.17) * (1 - lobe) + 0.053 + 0.086 * row + (0.58 + 0.117 * row) * v
            : 0.086 + 0.22 * row + v * (0.198 + 0.216 * lobe + row * 0.14);
          const phi = (s * (1.08 - 0.27 * (lower ? 1 - v : v)) * Math.PI) / count;
          const k = section.findIndex(([r, dy]) => dy >= y);
          const a = section[max(0, k - 1)] || section[0],
            b = section[k] || section.at(-1);
          const rr = k <= 0 ? section.at(-1)[0] : mix(a[0], b[0], (y - a[1]) / (b[1] - a[1]));
          const fold = 0.17 + 0.12 * sin(v * 3.14) + 0.058 * cos(s * 8.1) + 0.121 * row;
          const r = radius * rr + fold * lobe * (lower ? 1 - v : v) + 0.03;
          return [r * sin(phi), rise * y, r * cos(phi)];
        });
      });
    }
}
