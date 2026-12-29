import { TAU, sides } from './emeiGeometry.js';

const { sin, cos, exp, sqrt, abs } = Math;

// Feet on y=0, trunk towards +Z. The procession uses a simpler, freestanding
// version of the four elephants whose hindquarters meet beneath the lotus.
export function elephant(g, m, processional = false) {
  const { at, tube, oval, pillar, box, sheet } = g;
  const skin = processional ? m.ivory : m.gold;
  const lining = processional ? m.base : m.shaded;
  const accent = processional ? m.brass : m.bright;
  const ball = (mat, x, y, z, a, b, c, roll = 0) =>
    oval(mat, x, y, z, a, b, c, roll, processional ? 8 : 14, processional ? 5 : 9);
  const seg = processional ? 7 : 11;
  ball(skin, 0, 5.58, 3.03, 2.41, 2.97, 3.98);
  ball(skin, 0, 5.83, 6.91, 2.01, 2.34, 2.03);
  for (const s of sides) {
    ball(skin, s * 0.7, 6.78, 7.72, 1.05, 1.27, 1.18);
    // The ears hang behind the cheeks with a thick rolled edge.
    ball(lining, 2.03 * s, 5.41, 6.45, 0.86, 1.98, 0.69, -s * 0.26);
    ball(skin, 2.13 * s, 5.53, 6.62, 0.8, 1.86, 0.63, -s * 0.26);
    if (!processional) {
      tube(
        accent,
        [
          [1.62 * s, 6.75, 7.13],
          [2.58 * s, 6.47, 7.09],
          [2.39 * s, 4.87, 7.11],
          [1.99 * s, 3.89, 6.94],
        ],
        [0.16, 0.21, 0.13, 0.04],
        7,
        3,
      );
    }
    ball(lining, 1.25 * s, 5.98, 8.29, 0.31, 0.18, 0.18, -s * 0.16);
    ball(m.dark, 1.26 * s, 5.94, 8.39, 0.16, 0.1, 0.105);
    for (let k = 0; k < (processional ? 1 : 3); k++) {
      const drop = 0.32 * k;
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
        processional ? 2 : 4,
      );
    }
    for (const z of processional ? [0.99, 5.28] : [5.34]) {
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
        processional ? 1 : 2,
      );
      pillar(skin, 1.52 * s + dx, 0.18, z + dx, 0.81, 0.71, 0.36, seg);
      pillar(accent, 1.48 * s + dx, 0.85, z + dx, 0.64, 0.63, 0.15, seg);
    }
    if (processional) {
      // The saddle cloth follows the flank, with a raised gilt border.
      const cloth = (u, v, extra) => {
        const z = 2.92 + 1.74 * s * (1 - 2 * u);
        const y = 3.96 + v * 4.13 + 0.33 * (2 * u - 1) ** 2;
        const x = 2.47 - 0.19 * Math.max(0, y - 5.97) ** 2 - 0.035 * (z - 3) ** 2;
        return [s * (x + extra), y, z];
      };
      sheet(m.brass, 5, 6, (u, v) => cloth(u, v, 0));
      sheet(m.red, 5, 6, (u, v) => cloth(0.072 + 0.856 * u, 0.06 + 0.88 * v, 0.038));
      oval(m.brass, s * 2.51, 5.67, 2.92, 0.12, 0.76, 0.76, 0, 8, 6);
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
    processional ? 1 : 3,
  );
  if (!processional) {
    for (let k = 0; k < 9; k++) {
      const h = 3.31 + k * 0.26,
        r = 0.61 + k * 0.048;
      const z = 9.62 - 0.017 * (k - 2) ** 2;
      tube(
        accent,
        [
          [-r * 0.72, h, z - 0.27],
          [0, h - 0.13, z],
          [r * 0.72, h, z - 0.27],
        ],
        0.031,
        4,
        2,
      );
    }
    tube(
      m.shaded,
      [
        [-1.76, 6.41, 8.15],
        [0, 6.95, 8.86],
        [1.76, 6.41, 8.15],
      ],
      0.088,
      6,
      4,
    );
    ball(m.bright, 0, 6.93, 8.91, 0.22, 0.35, 0.12);
  } else {
    at(0, 8.23, 2.97, 0, () => {
      box(m.brass, 0, 0.04, 0, 3.8, 0.32, 3.5);
      pillar(m.brass, 0, 0.46, 0, 1.18, 0.8, 0.57, 8);
      pillar(m.brass, 0, 1.02, 0, 0.77, 1.44, 0.62, 8);
    });
  }
}

function face(g, m) {
  const { sheet, oval, tube, turn, at } = g;
  // The cheeks, nose bridge, lips, eyelids and chin are sculpted in one surface.
  function profile(phi, t) {
    const y = t * 3.08 - 1.6;
    const broad = sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
    const x = 1.27 * sin(phi) * broad * (0.88 + 0.2 * t);
    const f = (x0, y0, a, b) => exp(-(((abs(x) - x0) / a) ** 2 + ((y - y0) / b) ** 2));
    const relief =
      0.145 * f(0, -0.02, 0.16, 0.53) +
      0.22 * f(0, -0.4, 0.18, 0.145) +
      0.091 * f(0.16, -0.42, 0.11, 0.115) -
      0.078 * f(0.46, -0.02, 0.31, 0.17) +
      0.12 * f(0.58, -0.41, 0.37, 0.32) +
      0.13 * f(0.08, -0.78, 0.27, 0.13) +
      0.12 * f(0, -1.12, 0.51, 0.28);
    return [x, y, 1.21 * cos(phi) * broad + Math.max(0, cos(phi)) * relief - 0.14 * y];
  }
  sheet(m.gold, 48, 36, (u, v) => profile((u - 0.5) * TAU, v));
  function line(mat, points, r) {
    tube(
      mat,
      points.map(([x, y]) => {
        const t = (y + 1.6) / 3.08;
        const phi = Math.asin(x / (1.27 * sqrt(1 - (t * 2 - 1) ** 2) * (0.88 + 0.2 * t)));
        return profile(phi, t);
      }),
      r,
      5,
      2,
    );
  }
  for (const s of sides) {
    line(
      m.shaded,
      [
        [0.18 * s, 0.19],
        [0.45 * s, 0.34],
        [0.68 * s, 0.37],
        [0.9 * s, 0.27],
      ],
      [0.02, 0.042, 0.033, 0.008],
    );
    line(
      m.dark,
      [
        [0.21 * s, -0.045],
        [0.45 * s, -0.082],
        [0.65 * s, -0.06],
        [0.82 * s, 0.01],
      ],
      [0.012, 0.027, 0.022, 0.006],
    );
    line(
      m.gold,
      [
        [0.23 * s, -0.025],
        [0.5 * s, 0.001],
        [0.79 * s, 0.026],
      ],
      [0.01, 0.038, 0.006],
    );
    oval(m.gold, s * 1.11, -0.28, 0.02, 0.24, 0.72, 0.27, -s * 0.13, 8, 6);
    oval(m.bright, s * 1.13, -0.91, 0.11, 0.155, 0.23, 0.16, 0, 6, 4);
  }
  line(
    m.shaded,
    [
      [-0.34, -0.765],
      [-0.15, -0.8],
      [0, -0.79],
      [0.15, -0.8],
      [0.34, -0.765],
    ],
    [0.012, 0.026, 0.036, 0.026, 0.012],
  );
  oval(m.bright, 0, 0.38, 1.17, 0.082, 0.101, 0.07, 0, 6, 4);
  turn(
    m.shaded,
    [
      [1.2, 0.57],
      [1.32, 0.75],
      [1.51, 1.69],
      [0.88, 1.94],
      [0.12, 2.15],
    ],
    18,
  );
  turn(
    m.bright,
    [
      [1.17, 0.52],
      [1.31, 0.58],
      [1.34, 0.68],
      [1.29, 0.77],
    ],
    20,
  );
  for (let k = -3; k <= 3; k++) {
    const angle = k * 0.425;
    at(0, 0, 0, angle, () => {
      const lift = k === 0 ? 0.25 : k % 2 ? 0.05 : 0.15;
      tube(
        m.gold,
        [
          [0, 0.7, 1.22],
          [0, 1.19, 1.42],
          [0, 1.63, 1.53],
          [0, 1.88 + lift, 1.73],
        ],
        [0.14, 0.33, 0.24, 0.01],
        7,
      );
      oval(m.bright, 0, 1.22, 1.72, 0.11, 0.23, 0.088, 0, 6, 4);
    });
  }
}

function seatedFigure(g, m) {
  const { at, beadRing, oval, sheet, tube, turn } = g;
  // Robe draped over two figures back to back on the same lotus.
  const profile = [
    [3.1, 23.55, 3.57],
    [3.4, 25.5, 2.85],
    [2.8, 26.97, 2.53],
    [2.59, 29.43, 2.41],
    [2.68, 30.69, 2.15],
    [2.31, 31.29, 1.74],
    [1.22, 31.73, 1.47],
    [1.07, 32.38, 1.07],
  ];
  sheet(m.gold, 108, 72, (u, v) => {
    const k = v * (profile.length - 1),
      i = Math.min(5, Math.floor(k));
    const [w, y, d] = profile[i].map((n, j) => n + (k - i) * (profile[i + 1][j] - n));
    const x = w * sin(u * TAU);
    const t = y - 0.36 * x * x;
    const gather = exp(-(((t - 27.8) / 1.53) ** 4));
    const pleat = gather * (0.093 * sin(t * 10.1) + 0.023 * sin(t * 20.2));
    return [x, y, (d + pleat) * cos(TAU * u)];
  });
  // Seated legs form a single wide mantle. The wavy hem spills over the lotus.
  sheet(m.gold, 96, 32, (u, v) => {
    const phi = u * TAU;
    const spread = sin(Math.PI * (0.13 + 0.84 * v)) ** 0.51;
    const x = 5.91 * spread * sin(phi);
    const y = 23.45 + v * 2.64 - 0.28 * sin(phi) ** 2;
    const depth = 4.87 * spread + 0.56 * abs(sin(phi));
    const folds = 0.11 * cos(v * 32 - 0.63 * (abs(x) - 2.9) ** 2);
    return [x, y, (depth + folds) * cos(phi)];
  });
  for (const angle of [0, Math.PI]) {
    at(0, 0, 0, angle, () => {
      for (const s of sides) {
        tube(
          m.gold,
          [
            [1.48 * s, 30.4, 0.63],
            [2.53 * s, 30.08, 0.89],
            [2.83 * s, 27.49, 1.13],
            [2.58 * s, 26.43, 1.93],
            [1.27 * s, 26.13, 2.83],
          ],
          [1.09, 1.03, 0.95, 1.15, 0.6],
          13,
          4,
        );
        for (let i = 0; i < 4; i++) {
          tube(
            m.gold,
            [
              [(1.4 + 0.26 * i) * s, 31.02, 1.36],
              [(1.9 + 0.28 * i) * s, 29.8, 1.72],
              [(2.2 + 0.28 * i) * s, 27.68, 1.94],
              [(2.1 + 0.31 * i) * s, 26.59, 2.68],
              [(1.18 + 0.17 * i) * s, 25.9 - i * 0.13, 3.02],
            ],
            [0.026, 0.14, 0.13, 0.152, 0.085],
            6,
            3,
          );
        }
        oval(m.gold, s * 0.87, 26.04, 3.08, 0.85, 0.33, 0.5, 0, 12, 8);
        for (let k = 0; k < 4; k++) {
          tube(
            m.bright,
            [
              [s * 1.14, 26.16 - k * 0.084, 3.38],
              [s * 0.68, 26.16 - k * 0.106, 3.51],
              [s * 0.19, 26.18 - k * 0.085, 3.42],
            ],
            0.078,
            5,
            2,
          );
        }
      }
      // Hanging hem extends below the knees and overlaps the upper lotus.
      sheet(m.gold, 48, 24, (u, v) => {
        const x = 2 * u - 1,
          k = (1 - x * x) * (1 - v);
        return [
          x * 3.11,
          23.67 + v * 1.44 - 2.39 * k,
          5.22 -
            x * x * 0.67 +
            1.16 * sin(k * 2.32) +
            0.115 * cos(k * 24 - v * 9) -
            1.05 * v ** 7 -
            0.55 * x ** 8,
        ];
      });
      if (!angle) {
        tube(
          m.bright,
          [
            [0.82, 25.89, 3.28],
            [0.04, 26.19, 3.47],
            [-1.13, 27.22, 3.04],
            [-1.31, 28.25, 2.76],
          ],
          0.139,
          7,
          3,
        );
        for (const k of [-1, 0, 1]) {
          oval(m.bright, -1.36 + k * 0.33, 28.4 - abs(k) * 0.12, 2.78, 0.3, 0.29, 0.17);
        }
      }
    });
  }
  // Four faces, four faces, two faces. The central column carries the spire.
  turn(
    m.gold,
    [
      [1.5, 31.73],
      [1.96, 33.95],
      [1.59, 35.36],
      [1.14, 36.27],
      [1.17, 37.65],
      [1.48, 39.55],
      [0.89, 40.62],
      [0.87, 42.27],
      [0.67, 43.87],
      [0.44, 44.24],
    ],
    22,
  );
  for (const [y, count, radius, scale] of [
    [33.42, 4, 1.14, 1.1],
    [38.19, 4, 0.95, 0.95],
    [42.12, 2, 0.48, 0.84],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count;
      at(radius * sin(a), y, radius * cos(a), a, () => face(g, m), scale);
    }
  }
  turn(
    m.gold,
    [
      [0.72, 43.43],
      [0.5, 44.04],
      [0.24, 44.42],
      [0.038, 48],
    ],
    12,
  );
  for (let i = 0; i < 8; i++) {
    const r = 0.42 - 0.043 * i;
    oval(m.bright, 0, 44.2 + 0.411 * i, 0, r, r * 0.86, r, 0, 9, 6);
  }
  beadRing(m.bright, 1.31, 36.45, 0.11, 14);
}

function lotus(g, m, bottom, radius, rise, count) {
  const { at, turn, sheet } = g;
  turn(
    m.shaded,
    [
      [radius * 0.79, bottom],
      [radius * 0.94, bottom + rise * 0.32],
      [radius * 0.8, bottom + rise],
      [0.03, bottom + rise],
    ],
    48,
  );
  for (let i = 0; i < count; i++) {
    at(0, bottom, 0, (TAU * i) / count, () => {
      sheet(m.gold, 9, 8, (u, t) => {
        const s = u * 2 - 1,
          belly = sin(Math.PI * (0.15 + t * 0.79));
        const width = (radius * Math.PI) / count;
        return [
          width * 1.12 * s * belly,
          rise * t + s * s * 0.13,
          radius * (0.84 + 0.16 * belly) + (0.18 - 0.49 * s * s) * belly,
        ];
      });
    });
  }
}

export function statue(g, m) {
  const { at, flush, oval, pillar, turn, box } = g;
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
      m.copper,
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
          box(m.red, x, 0.2, depth, 0.35, 0.4, 0.36);
          pillar(m.dark, x, 0.47, depth, 0.32, 0.045, 0.17, 5);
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
  for (let i = 0; i < 32; i++) {
    at(0, 6.84, 0, (TAU * i) / 32, () => {
      box(m.shaded, 0, 0, 10.41, 1.87, 2.38, 0.086);
      oval(m.gold, 0, 0.06, 10.48, 0.72, 1, 0.112, 0, 8, 6);
      oval(m.bright, 0, 0.11, 10.58, 0.32, 0.53, 0.095, 0, 6, 4);
    });
  }
  flush('须弥座');
  lotus(g, m, 8.49, 10.2, 2.94, 22);
  turn(
    m.shaded,
    [
      [5.7, 11.28],
      [4.21, 13.53],
      [4.7, 17.07],
      [5.3, 19.72],
    ],
    26,
  );
  for (let i = 0; i < 4; i++) at(0, 11.34, 0, (TAU * i) / 4, () => elephant(g, m));
  lotus(g, m, 19.71, 5.98, 4.2, 16);
  seatedFigure(g, m);
  flush('十方普贤');
}
