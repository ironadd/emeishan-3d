import { TAU, sides } from './emeiGeometry.js';

import { elephants } from './emeiElephant.js';
import { heads } from './emeiFaces.js';
import { robes } from './emeiRobes.js';
import { lotus, arch, jewel } from './emeiCarving.js';

const { sin, cos } = Math;

// Feet on y=0, trunk towards +Z. The procession uses a simpler, freestanding
// version of the four elephants whose hindquarters meet beneath the lotus.
export function elephant(g, m) {
  const { at, tube, oval, pillar, box, sheet } = g;
  const skin = m.ivory;
  const lining = m.base;
  const accent = m.gold;
  const ball = (mat, x, y, z, a, b, c, roll = 0) => oval(mat, x, y, z, a, b, c, roll, 12, 8);
  const seg = 9;
  ball(skin, 0, 5.58, 3.03, 2.41, 2.97, 3.98);
  ball(skin, 0, 5.83, 6.91, 2.01, 2.34, 2.03);
  for (const s of sides) {
    ball(skin, s * 0.7, 6.78, 7.72, 1.05, 1.27, 1.18);
    // The ears hang behind the cheeks with a thick rolled edge.
    ball(lining, 2.03 * s, 5.41, 6.45, 0.86, 1.98, 0.69, -s * 0.26);
    ball(skin, 2.13 * s, 5.53, 6.62, 0.8, 1.86, 0.63, -s * 0.26);
    ball(lining, 1.25 * s, 5.98, 8.29, 0.31, 0.18, 0.18, -s * 0.16);
    ball(m.dark, 1.26 * s, 5.94, 8.39, 0.16, 0.1, 0.105);
    for (let k = 0; k < 3; k++) {
      const drop = 0.249 * k;
      tube(
        accent,
        [
          [0.8 * s, 5.13 - drop, 8],
          [1.12 * s, 4.41 - drop, 8.88],
          [1.45 * s, 3.97 - drop, 10.25 - drop],
          [1.55 * s, 4.39 - drop, 11.53 - drop],
        ],
        [0.31, 0.23, 0.13, 0.006],
        seg,
        2,
      );
    }
    for (const z of [0.99, 5.28]) {
      const dx = z > 4 ? 0.52 * s : 0.08;
      tube(
        skin,
        [
          [1.52 * s + dx, 0.18, z + dx],
          [1.48 * s + dx, 0.82, z + dx],
          [1.46 * s + dx / 2, 2.23, z + 0.06],
          [1.43 * s, 3.25, z - 0.19],
          [1.31 * s, 5.19, z - 0.48],
        ],
        [0.74, 0.57, 0.68, 0.87, 1.1],
        seg,
        2,
      );
      pillar(skin, 1.52 * s + dx, 0.18, z + dx, 0.81, 0.71, 0.36, seg);
      pillar(accent, 1.48 * s + dx, 0.85, z + dx, 0.64, 0.63, 0.15, seg);
    }
    {
      // The saddle cloth follows the flank, with a raised gilt border.
      const cloth = (u, v, extra) => {
        const z = 2.92 + 1.74 * s * (1 - 2 * u);
        const y = 3.96 + v * 4.13 + 0.33 * (2 * u - 1) ** 2;
        const x = 2.47 - 0.19 * Math.max(0, y - 5.97) ** 2 - 0.035 * (z - 3) ** 2;
        return [s * (x + extra), y, z];
      };
      sheet(m.brass, 5, 6, (u, v) => cloth(u, v, 0));
      sheet(m.brocade, 7, 8, (u, v) => cloth(0.072 + 0.856 * u, 0.06 + 0.88 * v, 0.038));
      oval(m.brass, s * 2.51, 5.67, 2.92, 0.12, 0.35, 0.35, 0, 8, 6);
      for (const j of [-1, 0, 1]) {
        oval(m.brass, s * 2.43, 3.83 + 0.13 * j * j, 2.92 + j * 0.96, 0.098, 0.24, 0.11, 0, 5, 3);
      }
    }
  }
  tube(
    skin,
    [
      [0, 6.6, 7.67],
      [0, 5.32, 8.36],
      [0, 3.82, 8.93],
      [0.15, 1.58, 8.74],
      [-0.29, 0.64, 8.19],
      [-0.47, 0.51, 7.36],
      [-0.56, 0.86, 7.15],
    ],
    [1.22, 0.91, 0.66, 0.41, 0.34, 0.32, 0.23],
    seg,
    3,
  );
  at(0, 8.23, 2.97, TAU / 4, () => {
    box(m.gold, 0, 0.04, 0, 3.8, 0.32, 3.5);
    pillar(m.brass, 0, 0.46, 0, 1.18, 0.8, 0.57, 8);
    pillar(m.gold, 0, 1.02, 0, 0.77, 1.44, 0.62, 8);
    const y = 2.97,
      r = 1.69;
    arch(g, m.gold, 0, y, 0, r, 0.171, 28);
    arch(g, m.bright, 0, y, 0, r - 0.228, 0.092, 26);
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      box(m.gold, 0.89 * cos(a), y + 0.89 * sin(a), 0, 2.02, 0.172, 0.19, a);
      oval(m.bright, 1.97 * cos(a), y + 1.97 * sin(a), 0, 0.193, 0.118, 0.113, a, 6, 4);
    }
    oval(m.brass, 0, y, 0, 0.48, 0.48, 0.24, 0, 10, 6);
    jewel(g, m.bright, 0, y, 0.192, 0.438);
  });
}

export function statue(g, m) {
  const { at, flush, turn, box } = g;
  // Stepped shrine with rows of offerings around the base. Ground radius < 18m.
  turn(
    m.brass,
    [
      [15.6, 0],
      [9.66, 4.3],
      [10.99, 4.57],
      [10.94, 4.94],
      [10.41, 5.1],
      [10.41, 8.42],
      [10.09, 8.75],
      [0, 8.75],
    ],
    64,
  );
  for (let k = 0; k < 7; k++) {
    const r = 17.56 - 0.89 * k,
      y = k * 0.64;
    turn(
      m.brass,
      [
        [r, y - 0.19],
        [r, y + 0.33],
        [r - 0.18, y + 0.46],
        [r - 1.97, y + 0.46],
      ],
      16,
      TAU / 32,
    );
    turn(
      m.bright,
      [
        [r + 0.02, y + 0.27],
        [r + 0.02, y + 0.34],
        [r - 0.09, y + 0.38],
      ],
      16,
      TAU / 32,
    );
    for (let i = 0; i < 16; i++) {
      at(0, y + 0.46, 0, (i * TAU) / 16, () => {
        const depth = r * cos(TAU / 32) - 0.35;
        const lamps = 8 - Math.floor(k / 2);
        for (let j = 0; j < lamps; j++) {
          const x = (j + 0.5 - lamps / 2) * ((2 * r * sin(TAU / 32)) / lamps);
          at(x, 0, depth, 0, () => {
            const height = 0.216 + 0.052 * k;
            turn(
              m.red,
              [
                [0.176, 0],
                [0.209, 0.073],
                [0.196, height],
                [0.174, height + 0.036],
              ],
              7,
            );
            turn(
              m.copper,
              [
                [0.169, height - 0.011],
                [0.274, height + 0.061],
                [0.227, height + 0.085],
                [0.036, height + 0.194],
                [0.018, height + 0.237],
              ],
              7,
            );
            for (const s of sides)
              box(m.brass, s * 0.154, height / 2, 0.141, 0.036, height + 0.067, 0.037);
          });
        }
      });
    }
  }
  for (const y of [5.07, 5.46, 8.13, 8.5]) {
    turn(
      m.gold,
      [
        [10.36, y - 0.13],
        [10.67, y],
        [10.67, y + 0.14],
        [10.39, y + 0.2],
      ],
      64,
    );
  }
  for (let i = 0; i < 12; i++) {
    at(0, 0, 0, (i * TAU) / 12, () => {
      const panel = (u, v, d = 0) => {
        const a = (u - 0.5) * 0.498,
          r = 10.48 + d;
        return [r * sin(a), 5.58 + 2.48 * v, r * cos(a)];
      };
      g.sheet(m.frieze, 18, 3, (u, v) => panel(u, v));
      for (const edge of [0, 1]) {
        g.tube(m.bright, [panel(edge, 0), panel(edge, 1)], 0.04, 6);
        g.tube(
          m.bright,
          Array.from({ length: 12 }, (_, j) => panel(j / 11, edge, 0.01)),
          0.046,
          6,
        );
      }
    });
  }
  flush('须弥座');
  lotus(g, m, 8.49, 10.42, 2.77, 20, true);
  elephants(g, m);
  lotus(g, m, 19.71, 6.27, 3.92, 16);
  flush('六牙吉象');
  robes(g, m);
  heads(g, m);
  flush('十方普贤');
}
