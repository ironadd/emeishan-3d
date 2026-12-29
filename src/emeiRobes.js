import { TAU, sides } from './emeiGeometry.js';
import {
  arch,
  beadChain,
  clamp,
  curve,
  jewel,
  loft,
  mix,
  scallop,
  spline,
  sweep,
} from './emeiCarving.js';

const { abs, cos, sin, sqrt, exp, min, max, PI } = Math;

const torso = [
  [24.99, 2.42, 2.95],
  [25.56, 2.35, 2.73],
  [26.49, 2.18, 2.52],
  [27.28, 2.26, 2.43],
  [28.34, 2.41, 2.43],
  [29.44, 2.59, 2.56],
  [30.39, 2.79, 2.51],
  [31.08, 2.72, 2.28],
  [31.46, 2.34, 1.87],
  [31.67, 1.57, 1.49],
  [31.73, 1.27, 1.15],
];
function depth(x, y) {
  let i = 0;
  while (i < torso.length - 2 && torso[i + 1][0] < y) i++;
  const a = torso[i],
    b = torso[i + 1],
    t = clamp((y - a[0]) / (b[0] - a[0]));
  return mix(a[2], b[2], t) * sqrt(max(0.04, 1 - (x / mix(a[1], b[1], t)) ** 2));
}

function chest(g, m, rear) {
  const { tube, oval, sheet } = g;
  if (!rear) {
    // Layered pendant chains on the exposed breast.
    const onChest = (x, y, d = 0.057) => [x, y, depth(x, y) + d];
    for (let k = 0; k < 3; k++) {
      const sag = [0.45, 0.96, 1.58][k];
      beadChain(
        g,
        m,
        (t) => {
          const x = 3.47 * (t - 0.5);
          return onChest(x, 31.35 - sag * (1 - (2 * t - 1) ** 2));
        },
        k === 0 ? 23 : 35,
        k === 0 ? 0.061 : 0.046,
      );
    }
    for (const s of sides) {
      for (const x of [0.8, 1.22]) {
        const y = 29.77 + 1.58 * (x / 1.735) ** 2;
        oval(m.bright, ...onChest(s * x, y - 0.114), 0.072, 0.139, 0.064, 0, 7, 5);
      }
    }
    jewel(g, m.bright, ...onChest(0, 30.91, 0.11), 0.236);
    jewel(g, m.bright, ...onChest(0, 29.72, 0.094), 0.333, 10);
    arch(g, m.bright, ...onChest(0, 29.72, 0.107), 0.354, 0.034);
    beadChain(g, m, (t) => onChest(0, 29.44 - t * 0.45, 0.095), 4, 0.061);
    oval(m.bright, ...onChest(0, 28.91, 0.083), 0.104, 0.249, 0.099, 0, 9, 6);
    const belt = (u, v) => {
      const x = 3.8 * (u - 0.5),
        y = 26.05 + 0.29 * v + 0.127 * x * x;
      return [x, y, depth(x, y) + 0.085];
    };
    sheet(m.shaded, 30, 3, belt);
    for (let k = 0; k <= 1; k++) scallop(g, m.bright, (t) => belt(t, k), 0.034, 24);
    jewel(g, m.gold, 0, 26.27, 2.69, 0.227);
    oval(m.shaded, 0, 26.67, 2.564, 0.077, 0.048, 0.049);
  }
  // Draped narrow ribbon, its rim is modelled separately from the main folds.
  function scarf(t, v) {
    const x = (t - 0.5) * 4.3;
    const start = rear ? 26.17 : 26.96;
    const y =
      start + v * (rear ? 2.21 : 1.35) + (rear ? 0.334 * x * x : 0.41 * x + 0.18 * x * x) + 0.24 * v * x;
    const pleat = 0.132 * cos(v * (rear ? 33 : 18) + 0.37 * x);
    return [x, y, depth(x, y) + 0.192 + pleat];
  }
  sheet(m.gold, 46, 37, scarf);
  for (const v of [0, 1]) scallop(g, m.bright, (t) => scarf(t, v), 0.052, 42);
  if (!rear) {
    tube(
      m.gold,
      [
        [-1.13, 27.64, 2.38],
        [-1.42, 27.12, 2.65],
        [-1.58, 26.47, 2.79],
        [-1.51, 26.05, 2.7],
      ],
      [0.095, 0.163, 0.122, 0.198],
      8,
      4,
    );
    oval(m.bright, -1.2, 27.47, 2.68, 0.131, 0.179, 0.094);
  }
}

function sleeves(g, m, rear) {
  const { tube, oval, sheet } = g;
  for (const s of sides) {
    const raised = !rear && s < 0;
    const elbowX = s * (raised ? 3.33 : 3.15);
    loft(
      g,
      m.gold,
      [
        [25.54, 0.67, 0.59, 1.24, elbowX],
        [25.95, 0.98, 0.88, 1.21, elbowX],
        [26.65, 1.04, 1.05, 1.27, elbowX],
        [27.89, 0.93, 1.31, 1.26, 2.93 * s],
        [29.26, 0.95, 1.37, 1.15, 2.77 * s],
        [30.52, 1.01, 1.25, 1, 2.61 * s],
        [31.17, 1.02, 1.03, 0.89, 2.29 * s],
        [31.52, 0.79, 0.64, 0.76, 1.93 * s],
        [31.61, 0.064, 0.068, 0.66, 1.58 * s],
      ],
      44,
      4,
      ([x, y, z], a, t) => {
        const d = 0.101 * sin(a * 10 + 0.41 * y) * Math.sin(t * PI);
        return [x + sin(a) * d, y, z + cos(a) * d];
      },
    );
    // Wide shoulder stole with a relief border.
    const ribbon = (u, v) => {
      const b = 0.681 * u + 0.06 * sin(v * 5 + u);
      const x = s * (1.49 + b + 0.22 * sin(v * PI));
      const y = 25.603 + 5.971 * v;
      const z = 2.82 - 0.36 * u - 0.24 * v - 0.21 * sin(v * 3) - 1.38 * v ** 10;
      return [x, y, z];
    };
    sheet(m.gold, 8, 30, (u, v) => ribbon(s === 1 ? u : 1 - u, v));
    for (const j of [0, 0.88, 1]) scallop(g, m.bright, (t) => ribbon(j, t), 0.041, 23);
    if ((rear && s === -1) || (!rear && s === 1)) {
      for (let i = 0; i < 9; i++) {
        const [x, y, z] = ribbon(0.45, 0.14 + i * 0.092);
        jewel(g, m.bright, x, y, z + 0.012, 0.132, 6);
      }
    }
    // Sewn panels along the upper sleeves cross the forearm wrap.
    for (const k of [0, 1]) {
      scallop(
        g,
        m.bright,
        (t) => {
          const a = t * 3.3 - 0.79;
          return [
            s * (2.987 + 1.045 * sin(a)),
            27.725 + 0.294 * k - 0.301 * sin(a),
            1.24 + 1.33 * cos(a),
          ];
        },
        0.037,
        20,
      );
    }
    if (raised) {
      // Lifted right forearm. A loose cuff hangs below the hand.
      sweep(
        g,
        m.gold,
        [
          [-3.15, 26.11, 1.35, 0.93, 0.92],
          [-3.54, 26.58, 2.13, 0.85, 0.91],
          [-3.74, 27.64, 2.72, 0.71, 0.72],
          [-3.49, 28.6, 3.08, 0.43, 0.48],
          [-3.56, 29.24, 3.36, 0.375, 0.38],
        ],
        [1, 0, 0],
        28,
        6,
        (a, v) => 1 + 0.083 * sin(a * 7 + v * 3.84) * (1 - v),
      );
      loft(
        g,
        m.gold,
        [
          [25.55, 0.44, 0.18, 2.09, -3.59],
          [25.97, 0.82, 0.35, 2.32, -3.61],
          [27.23, 0.91, 0.49, 2.59, -3.53],
          [28.14, 0.89, 0.59, 2.77, -3.47],
          [28.67, 0.53, 0.37, 2.99, -3.47],
        ],
        36,
        4,
        ([x, y, z], a) => [x, y + 0.117 * sin(a * 5), z + 0.09 * cos(a * 8)],
      );
      oval(m.bright, -3.54, 28.92, 3.22, 0.464, 0.134, 0.45, 0.135, 15, 8);
      // Palm turned up with curled fingers and an opposed thumb.
      oval(m.gold, -3.66, 29.29, 3.56, 0.691, 0.313, 0.419, -0.3, 16, 10);
      for (let i = 0; i < 4; i++) {
        const z = 3.339 + i * 0.175,
          x = -4.33 - 0.13 * sin(i * 0.83);
        tube(
          m.gold,
          [
            [-3.83, 29.28, z],
            [x + 0.24, 29.49, z + 0.037],
            [x, 29.72 + i * 0.034, z + 0.128],
            [x + 0.125, 29.87 + i * 0.031, z + 0.18],
          ],
          [0.118, 0.103, 0.093, 0.025],
          8,
          4,
        );
      }
      tube(
        m.gold,
        [
          [-3.25, 29.27, 3.68],
          [-3.36, 29.46, 3.95],
          [-3.52, 29.76, 3.94],
          [-3.71, 29.82, 3.86],
        ],
        [0.18, 0.146, 0.127, 0.027],
        9,
        4,
      );
      continue;
    }
    const wristX = (rear ? 1.12 : 2.12) * s;
    sweep(
      g,
      m.gold,
      [
        [elbowX, 26.75, 1.27, 0.92, 1.07],
        [3.22 * s, 26.42, 2.13, 0.88, 0.93],
        [(rear ? 2.32 : 2.94) * s, 26.22, 2.94, 0.75, 0.83],
        [wristX + 0.37 * s, 26.09, 3.39, 0.62, 0.71],
        [wristX, 26.06, 3.62, 0.39, 0.42],
        [wristX - 0.09 * s, 26.04, 3.77, 0.14, 0.17],
      ],
      [0, 1, 0],
      29,
      7,
      (a, v) => 1 + 0.06 * sin(28 * v + 2.6 * cos(a)),
    );
    oval(m.gold, wristX - 0.39 * s, 26.04, 3.83, 0.676, 0.312, 0.459, 0, 14, 9);
    for (let i = 0; i < 4; i++) {
      const y = 25.89 + i * 0.092;
      tube(
        m.gold,
        [
          [wristX - 0.34 * s, y, 4.14],
          [wristX - 0.78 * s, y - 0.036, 4.27],
          [wristX - 1.063 * s, y + 0.042, 4.137],
          [wristX - 1.111 * s, y + 0.126, 3.998],
        ],
        [0.09, 0.086, 0.073, 0.022],
        7,
        3,
      );
    }
    tube(
      m.gold,
      [
        [wristX - 0.17 * s, 26.17, 4.03],
        [wristX - 0.52 * s, 26.34, 4.087],
        [wristX - 0.83 * s, 26.42, 3.97],
        [wristX - 0.98 * s, 26.38, 3.911],
      ],
      [0.165, 0.12, 0.115, 0.018],
      9,
      3,
    );
  }
}

function ruyi(g, m) {
  const { tube, oval, sheet } = g;
  const cane = [
    [1.81, 26.04, 3.97, 0.133],
    [1.23, 26.39, 4.18, 0.115],
    [0.55, 27.15, 4.22, 0.147],
    [-0.59, 28.04, 4.09, 0.194],
    [-2.04, 28.86, 3.84, 0.251],
    [-3.6, 29.61, 3.61, 0.176],
    [-4.96, 30.19, 3.61, 0.119],
    [-5.44, 30.54, 3.53, 0.124],
    [-5.46, 30.76, 3.56, 0.087],
  ];
  function ribbon(u, v) {
    const [x, y, z, r] = spline(cane, v);
    return [x + (1 - 2 * u) * 0.62 * r, y + (2 * u - 1) * r, z + 0.13 * sin(PI * u)];
  }
  sheet(m.gold, 9, 36, ribbon);
  for (const u of [0, 1]) scallop(g, m.bright, (t) => ribbon(u, t), 0.042, 37);
  tube(
    m.gold,
    cane.map((p) => p.slice(0, 3)),
    0.11,
    9,
    5,
  );
  for (let i = 0; i < 7; i++) jewel(g, m.bright, ...ribbon(0.5, 0.365 + i * 0.033), 0.091, 6);
  // The cloud-shaped head has a pierced scroll centre and three lobes.
  oval(m.gold, -5.19, 30.89, 3.6, 0.63, 0.304, 0.179, -0.3, 14, 8);
  oval(m.gold, -5.315, 31.11, 3.61, 0.311, 0.294, 0.2, 0, 12, 8);
  for (const [x, y, r] of [
    [-5.31, 31.05, 0.26],
    [-5.57, 30.95, 0.19],
    [-4.89, 30.865, 0.223],
  ]) {
    arch(g, m.bright, x, y, 3.766, r, 0.036);
    jewel(g, m.gold, x, y, 3.795, r * 0.71, 6);
  }
  oval(m.bright, 1.87, 26.05, 3.996, 0.198, 0.176, 0.16);
}

function seating(g, m, rear) {
  const { tube, sheet, oval } = g;
  const knees = rear ? [-1, 1] : [-1];
  for (const s of knees) {
    sweep(
      g,
      m.gold,
      [
        [s * 1.05, 24.79, 0.46, 1.26, 1.39],
        [s * 3.63, 24.81, 1.42, 1.34, 1.39],
        [s * 4.6, 24.77, 2.29, 1.16, 1.24],
        [s * 3.85, 24.63, 3.13, 1.01, 1.17],
        [s * 2.02, 24.72, 3.8, 0.962, 1.08],
        [s * (rear ? 0.34 : 0.15), 24.92, 4.46, 0.757, 0.79],
        [s * (rear ? -0.53 : -0.54), 24.92, 4.58, 0.533, 0.61],
      ],
      [0, 1, 0],
      32,
      6,
      (a, t) => 1 + 0.045 * sin(10 * a + 5 * sin(PI * t) + 3 * t),
    );
    // The folds fan out from the tucked ankle, curving over the kneecap.
    const skirt = (u, v) => {
      const x = 0.056 + 5.133 * u;
      const sag = sin(PI * u);
      const y = 24.94 - 0.531 * sag + (v - 0.5) * (1.76 * sag + 0.075);
      const z =
        5.34 -
        0.08 * u -
        1.69 * u * u +
        0.316 * sag -
        1.42 * (v - 0.5) ** 2 +
        0.069 * cos(v * 26.3) -
        0.249 * u ** 8;
      return [s * x, y, z];
    };
    sheet(m.gold, 33, 27, (u, v) => skirt(s === 1 ? u : 1 - u, v));
    for (const v of [0.012, 0.477, 0.955]) {
      tube(
        m.gold,
        curve(28, (t) => skirt(t, v)),
        curve(28, (t) => 0.009 + 0.049 * sin(t * PI)),
        6,
      );
    }
  }
  if (!rear) {
    sweep(
      g,
      m.gold,
      [
        [1.04, 24.67, 0.54, 1.22, 1.33],
        [3.22, 24.56, 1.88, 1.28, 1.42],
        [4.27, 24.52, 3.05, 1.01, 1.23],
        [4.44, 24.11, 3.81, 1.09, 1.1],
        [4.27, 23.32, 4.66, 0.91, 0.86],
        [3.72, 21.14, 5.67, 0.65, 0.64],
      ],
      [0, 1, 0],
      27,
      5,
      (a, v) => 1 + 0.042 * cos(a * 6 + v * 5),
    );
    loft(
      g,
      m.gold,
      [
        [19.9, 0.27, 0.33, 6.13, 3.76],
        [20.4, 0.483, 0.56, 5.93, 3.777],
        [21.66, 0.49, 0.53, 5.541, 3.785],
      ],
      15,
      3,
    );
    // Crossed foot and exposed toes.
    oval(m.gold, 1.05, 24.87, 4.65, 1.21, 0.545, 0.617, -0.07, 18, 10);
    for (let i = 0; i < 5; i++)
      oval(
        m.gold,
        2.03 - 0.094 * i,
        25.21 - i * 0.17,
        4.88,
        0.38 - 0.024 * i,
        0.158 - 0.009 * i,
        0.216,
        0,
        10,
        7,
      );
    oval(m.gold, 3.84, 20.17, 6.14, 0.653, 0.446, 1.016, 0, 17, 9);
    for (let i = 0; i < 5; i++)
      oval(m.gold, 3.43 + i * 0.206, 20.08, 7.01 - 0.059 * i, 0.176, 0.168, 0.315, 0, 8, 6);
    loft(
      g,
      m.gold,
      [
        [18.21, 0.43, 0.47, 5.63, 3.21],
        [18.77, 0.57, 0.67, 5.9, 3.49],
        [19.16, 1.034, 0.923, 6.25, 3.81],
        [19.79, 1.34, 1.28, 6.25, 3.81],
        [19.86, 0.022, 0.022, 6.25, 3.81],
      ],
      35,
      3,
      ([x, y, z], a, t) => [
        x + 0.111 * cos(12 * a) * sin(a),
        y + 0.141 * sin(12 * a) * sin(t * PI),
        z + 0.111 * cos(12 * a) * cos(a),
      ],
    );
  }
  for (const s of sides) {
    const leftHang = !rear && s > 0;
    // Overlapping brocade panels fall in U-shaped folds on either side of
    // the central lotus, the right panel follows the lowered leg.
    function hem(t, v, bias = 0) {
      const u = 2 * t - 1;
      const a = s * (0.744 + 0.59 * u);
      const drop = (leftHang ? 3.73 : 2.42) * (1 - 0.432 * u * u);
      const y = 24.08 + 0.085 * u - (1 - v) * drop + 0.09 * cos(u * 15) * abs(u) ** 3;
      const phase = (v - 0.051 * u * u) * 20.3;
      const r =
        6.546 +
        0.092 * sin(PI * v) +
        0.095 * cos(phase) +
        0.084 * abs(u) ** 3 * cos(24 * u) +
        0.053 * u * u -
        1.671 * v ** 11 +
        bias +
        (leftHang ? 0.704 * (1 - v ** 7) : 0);
      return [r * sin(a), y, r * cos(a)];
    }
    sheet(m.gold, 38, 32, (u, v) => hem(s === 1 ? u : 1 - u, v));
    for (const edge of [0.045, 0.198, 0.716]) {
      scallop(g, m.bright, (t) => hem(t, edge, 0.032), 0.045, 34);
    }
    for (const x of [0.013, 0.087, 0.939, 0.99]) {
      scallop(g, m.bright, (t) => hem(x, t, 0.011), 0.044, 21);
    }
    for (const edge of [0, 1]) {
      const hand = s * (edge === 0 ? 1 : -1);
      sheet(m.gold, 7, 20, (u, v) => {
        const [x, y, z] = hem(edge, v);
        const t = hand > 0 ? u : 1 - u;
        return [x * (0.8 + 0.2 * t), y + 0.161 * (1 - t), z * (0.8 + 0.2 * t)];
      });
    }
    for (let i = 0; i < 16; i++) {
      const [x, y, z] = hem(0.077 + i * 0.056, 0.122, 0.019);
      g.at(x, y, z, s * (0.275 + i * 0.069), () => jewel(g, m.bright, 0, 0, 0, 0.103, 5));
    }
  }
}

export function robes(g, m) {
  loft(g, m.gold, torso, 64, 4, ([x, y, z], a) => {
    const d = 0.075 * exp(-(((y - 29.2) / 0.57) ** 2 + ((abs(x) - 0.953) / 0.793) ** 2));
    return [x, y, z + d * cos(a)];
  });
  loft(
    g,
    m.gold,
    [
      [23.2, 4.82, 4.58],
      [23.5, 5.26, 5.26],
      [24.14, 4.93, 4.74],
      [25.41, 3.63, 3.14],
      [25.87, 2.38, 2.62],
    ],
    44,
    3,
  );
  for (const rear of [false, true]) {
    g.at(0, 0, 0, rear ? PI : 0, () => {
      chest(g, m, rear);
      sleeves(g, m, rear);
      seating(g, m, rear);
      if (!rear) ruyi(g, m);
    });
  }
}
