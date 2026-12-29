import { TAU, sides } from './emeiGeometry.js';
import { arch, beadChain, curve, jewel, loft, scallop, spline } from './emeiCarving.js';

const { sin, cos, abs, exp, sqrt, max, min } = Math;
const cheek = [
  [-1.55, 0.03, 0.09, 0.34],
  [-1.46, 0.42, 0.48, 0.28],
  [-1.26, 0.74, 0.75, 0.18],
  [-1.0, 0.94, 0.93, 0.1],
  [-0.68, 1.085, 1.05, 0.03],
  [-0.33, 1.16, 1.12, 0],
  [0.03, 1.18, 1.14, 0],
  [0.38, 1.18, 1.15, 0],
  [0.73, 1.17, 1.12, 0],
  [1.02, 1.05, 0.98, 0],
  [1.32, 0.67, 0.68, 0],
  [1.43, 0.09, 0.09, 0],
];
function facialSurface(y, rx, rz, z, x, c) {
  const w = abs(x);
  const gauss = (x0, y0, a, b) => exp(-(((w - x0) / a) ** 2 + ((y - y0) / b) ** 2));
  const eye = -0.013 + 0.22 * (w - 0.52);
  const lips = -0.831 + 0.39 * w * w;
  const relief =
    0.113 * gauss(0.58, -0.35, 0.37, 0.33) +
    0.048 * gauss(0.61, -0.72, 0.25, 0.3) +
    0.096 * gauss(0.48, 0.28, 0.37, 0.14) -
    0.113 * gauss(0.53, 0.06, 0.36, 0.19) +
    0.082 * gauss(0.5, eye + 0.046, 0.31, 0.086) -
    0.066 * gauss(0.52, eye - 0.018, 0.29, 0.032) +
    0.159 * gauss(0, -0.071, 0.13, 0.44) +
    0.142 * gauss(0, -0.398, 0.154, 0.24) +
    0.139 * gauss(0, -0.498, 0.151, 0.098) +
    0.104 * gauss(0.169, -0.517, 0.098, 0.096) -
    0.067 * gauss(0.126, -0.56, 0.056, 0.05) +
    0.041 * gauss(0.053, -0.664, 0.039, 0.129) +
    0.116 * gauss(0.102, lips + 0.056, 0.174, 0.065) +
    0.119 * gauss(0, lips - 0.066, 0.232, 0.079) -
    0.061 * gauss(0.32, lips, 0.054, 0.055) +
    0.086 * gauss(0, -1.238, 0.39, 0.2);
  return [x, y, z + rz * c + 0.18 * y + max(0, c) * relief];
}
function face(g, m, hero, top) {
  const { sheet, oval, tube } = g;
  const steps = hero ? 86 : 54;
  const rows = curve(steps, (t) => spline(cheek, t));
  // Sample densely over the front of the face and less densely behind the ears.
  sheet(m.gold, hero ? 76 : 52, steps, (u, v, i, j) => {
    const q = u * 2 - 1,
      phi = q * (1.76 + 1.38 * q ** 6);
    const [y, rx, rz, z] = rows[j];
    return facialSurface(y, rx, rz, z, rx * sin(phi), cos(phi));
  });
  function skin(x, y, d = 0) {
    let i = 0;
    while (i < steps - 1 && rows[i + 1][0] < y) i++;
    const t = (y - rows[i][0]) / (rows[i + 1][0] - rows[i][0]);
    const [, rx, rz, z] = spline(cheek, (i + t) / steps);
    return facialSurface(y, rx, rz, z + d, x, sqrt(max(0, 1 - (x / rx) ** 2)));
  }
  for (const s of sides) {
    const eyelid = curve(12, (t) =>
      skin(s * (0.195 + 0.651 * t), -0.062 + 0.106 * t - 0.05 * sin(Math.PI * t), 0.009),
    );
    tube(
      m.shaded,
      eyelid,
      curve(12, (t) => 0.005 + 0.016 * sin(Math.PI * t)),
      5,
    );
    tube(
      m.gold,
      curve(12, (t) =>
        skin(s * (0.19 + 0.636 * t), -0.011 + 0.112 * t + 0.042 * sin(Math.PI * t), 0.012),
      ),
      curve(12, (t) => 0.003 + 0.034 * sin(Math.PI * t)),
      5,
    );
    tube(
      m.shaded,
      curve(12, (t) =>
        skin(s * (0.134 + t * 0.806), 0.176 + 0.055 * t + 0.115 * sin(Math.PI * t), 0.012),
      ),
      curve(12, (t) => 0.005 + 0.021 * sin(Math.PI * t)),
      5,
    );
    oval(m.shaded, ...skin(0.157 * s, -0.56), 0.054, 0.015, 0.02, 0, 6, 4);
    oval(m.gold, 1.123 * s, -0.32, 0.064, 0.224, 0.757, 0.17, -s * 0.16, 10, 8);
    tube(
      m.gold,
      [
        [s * 1.06, 0.2, 0.21],
        [s * 1.22, 0.19, 0.25],
        [s * 1.19, -0.21, 0.23],
        [s * 1.086, -0.62, 0.16],
        [s * 1.01, -1.13, 0.05],
      ],
      [0.06, 0.082, 0.064, 0.079, 0.051],
      6,
      3,
    );
    const ex = 1.053 * s;
    oval(m.bright, ex, -1.029, 0.15, 0.095, 0.105, 0.106, 0, 8, 5);
    arch(g, m.bright, ex, -1.331, 0.15, 0.214, 0.04);
    jewel(g, m.gold, ex, -1.331, 0.166, 0.178);
    if (!top) oval(m.bright, ex, -1.574, 0.15, 0.053, 0.091, 0.054, 0, 6, 4);
  }
  const mouth = curve(14, (t) => {
    const x = (t - 0.5) * 0.664;
    return skin(x, -0.83 + 0.38 * x * x + 0.012 * cos(x * 21.2), 0.023);
  });
  tube(
    m.shaded,
    mouth,
    curve(14, (t) => 0.004 + 0.012 * sin(t * Math.PI)),
    5,
  );
  oval(m.ink, ...skin(0, 0.435, 0.01), 0.059, 0.059, 0.042, 0, 9, 6);
}

// An openwork plaque is built on a flared circular band. The curls are true
// tubes rather than a transparency mask, including the spaces between them.
function crownPanel(g, m, radius, halfArc, hero, kind) {
  const { tube, oval, sheet } = g;
  const p = (u, v, bias = 0) => {
    const a = halfArc * u;
    const r = radius + 0.461 * v + 0.113 * sin(v * 2.65) + bias;
    return [r * sin(a), 0.828 + 1.58 * v - 0.014 * u * u, r * cos(a)];
  };
  const filigree = (fn, thick = 0.042, n = 18, mat = m.gold) =>
    scallop(g, mat, (t) => p(...fn(t)), thick, n);
  const silhouette = (u) => 0.63 + 0.39 * (1 - u * u) ** 2 + 0.022 * cos(u * 22);
  sheet(m.gold, 30, 4, (u, v) => p(u * 2 - 1, 0.22 * v - 0.064));
  for (const y of [-0.06, 0.05, 0.16]) filigree((t) => [t * 2 - 1, y, 0.025], 0.047, 21, m.bright);
  filigree((t) => [2 * t - 1, silhouette(2 * t - 1)], 0.06, 36, m.bright);
  for (let j = -2; j <= 2; j++) {
    const c = j * 0.4;
    filigree((t) => [c + 0.2 * (2 * t - 1), 0.16 - 0.146 * sin(Math.PI * t), 0.085], 0.028, 9);
    const scale = 1 - abs(c) * 0.36;
    filigree(
      (t) => [
        c + 0.17 * sin(t * TAU) * (1 - 0.44 * cos(t * TAU)),
        0.16 + 0.32 * scale * (1 - cos(t * TAU)),
        0.03,
      ],
      0.064,
      19,
    );
    {
      filigree(
        (t) => [c + 0.097 * sin(TAU * t), 0.24 + 0.197 * scale * (1 - cos(TAU * t)), 0.068],
        0.033,
        14,
        m.bright,
      );
    }
    filigree((t) => [c, 0.11 + 0.276 * t * scale, 0.058], 0.029, 3);
    oval(m.bright, ...p(c, 0.3 * scale + 0.07, 0.082), 0.073, 0.11, 0.063, 0, 6, 4);
    oval(m.gold, ...p(c - 0.19, 0.092, 0.102), 0.06, 0.099, 0.078, 0, 6, 4);
  }
  for (const s of sides) {
    for (let k = 0; k < 4; k++) {
      const c = s * (0.201 + k * 0.218);
      filigree(
        (t) => [c + 0.107 * cos(t * TAU), 0.273 + 0.143 * sin(t * TAU), 0.091],
        0.027,
        12,
        m.bright,
      );
    }
    for (let k = 0; k < 3; k++) {
      const c = 0.152 + k * 0.33,
        v0 = silhouette(c) - 0.17;
      filigree(
        (t) => [
          s * (c + (0.168 - 0.146 * t) * sin(t * TAU * 1.45)),
          v0 + (0.176 - 0.11 * t) * cos(t * TAU * 1.45),
          0.054,
        ],
        0.039,
        15,
      );
    }
    filigree((t) => [s * (0.97 + 0.022 * sin(t * 11)), 0.1 + 0.552 * t], 0.052, 9);
  }
  if (hero) beadChain(g, m, (t) => p(t * 1.97 - 0.985, -0.106, 0.011), 32, 0.045);
  jewel(g, m.bright, ...p(0, 0.79, 0.11), kind === 0 ? 0.25 : 0.2);
}

export function heads(g, m) {
  const { at, turn, oval } = g;
  // The second four faces look between the first four. Both upper faces
  // look along the main axis. Neck and hair continue under the open crowns.
  const tiers = [
    [33.36, 4, 1.22, 1.055, 0],
    [38.22, 4, 0.96, 0.896, TAU / 8],
    [42.1, 2, 0.39, 0.805, 0],
  ];
  turn(
    m.gold,
    [
      [1.68, 31.27],
      [1.48, 31.65],
      [1.46, 31.79],
      [1.54, 31.91],
      [1.6, 32.6],
      [1.64, 34.34],
      [1.41, 35.27],
      [1.17, 35.65],
      [1.1, 36.34],
      [1.12, 36.83],
      [1.42, 37.5],
      [1.45, 38.86],
      [1.11, 39.48],
      [0.86, 40.17],
      [0.8, 40.94],
      [0.9, 41.52],
      [0.87, 42.89],
      [0.77, 43.71],
      [0.32, 44.06],
    ],
    40,
  );
  for (const [h, num, r, scale, twist] of tiers) {
    const tier = tiers.findIndex((t) => t[0] === h),
      top = tier === 2;
    for (let j = 0; j < num; j++) {
      const a = twist + (TAU * j) / num,
        hero = tier === 0 && (j === 0 || j === 2);
      at(r * sin(a), h, r * cos(a), a, () => face(g, m, hero, top), scale);
      at(0, h, 0, a, () => crownPanel(g, m, r / scale + 1.35, Math.PI / num, hero, tier), scale);
    }
    at(
      0,
      h,
      0,
      0,
      () => {
        const outer = r / scale + 1.31;
        turn(
          m.gold,
          [
            [outer * 0.74, 0.52],
            [outer * 0.93, 0.64],
            [outer, 0.83],
            [outer * 0.86, 1.25],
            [outer * 0.64, 1.66],
            [0.2, 1.85],
          ],
          44,
        );
      },
      scale,
    );
    if (!top)
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8,
          d = tier ? 0.831 : 1.136;
        at(0, tier ? 40.02 : 35.34, 0, a, () => {
          scallop(
            g,
            m.bright,
            (t) => [0.355 * cos(Math.PI * t), 0.21 + 0.81 * sin(Math.PI * t), d - 0.06],
            0.033,
            12,
          );
        });
      }
  }
  // Tapered beaded finial, ending exactly at +48 m.
  loft(
    g,
    m.gold,
    [
      [43.47, 0.77, 0.77],
      [43.78, 0.71, 0.71],
      [44.07, 0.48, 0.48],
      [44.45, 0.135, 0.135],
      [48, 0, 0],
    ],
    18,
    1,
  );
  let y = 44.05;
  for (let i = 0; i < 11; i++) {
    const r = 0.294 - 0.0245 * i;
    oval(m.bright, 0, y, 0, r, 0.86 * r, r, 0, 11, 7);
    y += r * 1.88;
  }
}
