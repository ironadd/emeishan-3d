import { seedRandom } from './height.js';
import { levelAt } from './terrain.js';
import { grove } from './pines.js';
import { sides, TAU } from './emeiGeometry.js';
import { outcrop } from './pilgrimRoad.js';

function coating(source, name, color, metalness = 0.02, roughness = 0.78) {
  const m = source.clone();
  m.name = name;
  m.color.setHex(color);
  m.metalness = metalness;
  m.roughness = roughness;
  return m;
}
export function timberFinishes(m) {
  m.worn = coating(m.rock, '丹漆松板', 0xad3e30);
  m.sheetMetal = coating(m.rock, '太子坪 · 氧化铁皮', 0xbc5a4e, 0.35, 0.64);
  m.plum = coating(m.rock, '太子坪 · 深色板缝', 0x6a2823, 0.16);
  m.frame = coating(m.rock, '黑漆门柱', 0x312523);
  m.glass = coating(m.quartz, '木窗 · 山色', 0x53707b, 0.42, 0.23);
  m.seedling = coating(m.rock, '杜鹃嫩叶', 0x94a646);
  m.lantern = coating(m.red, '宫灯 · 绢面', 0xe02d1b);
  m.lantern.emissive.setHex(0x7c0c03);
  m.clay = coating(m.silverRoof, '赭色筒瓦', 0x935447, 0.15, 0.63);
}

function guardian(g, m) {
  const { box, oval, tube, pillar } = g;
  const ball = (x, y, z, a, b, c, mat = m.ivory) => oval(mat, x, y, z, a, b, c, 0, 11, 7);
  box(m.base, 0, 0.16, 0, 1.04, 0.32, 1.18);
  box(m.ivory, 0, 0.375, 0, 1.09, 0.13, 1.22);
  box(m.ivory, 0, 0.64, 0, 0.86, 0.41, 1.02);
  box(m.ivory, 0, 0.9, 0, 1.14, 0.14, 1.27);
  for (let j = -2; j <= 2; j++) box(m.base, j * 0.145, 0.645, 0.512, 0.093, 0.18, 0.03, Math.PI / 4);
  ball(0, 1.37, -0.052, 0.369, 0.51, 0.403);
  for (const s of sides) {
    ball(s * 0.275, 1.2, -0.16, 0.179, 0.264, 0.291);
    tube(
      m.ivory,
      [
        [s * 0.216, 1.553, 0.134],
        [s * 0.221, 1.232, 0.31],
        [s * 0.219, 1.052, 0.35],
      ],
      [0.138, 0.094, 0.112],
      8,
    );
    for (let i = -1; i <= 1; i++) ball(s * 0.219 + i * 0.066, 1.058, 0.448, 0.051, 0.079, 0.101);
  }
  ball(0, 1.837, 0.115, 0.362, 0.32, 0.317);
  ball(0, 1.727, 0.343, 0.25, 0.119, 0.179);
  ball(0, 1.758, 0.445, 0.188, 0.031, 0.079, m.base);
  ball(0, 1.833, 0.399, 0.213, 0.078, 0.141);
  ball(0, 1.878, 0.468, 0.129, 0.063, 0.076);
  for (const s of sides) {
    ball(s * 0.127, 1.952, 0.38, 0.079, 0.048, 0.052, m.slate);
    ball(s * 0.128, 1.947, 0.409, 0.051, 0.041, 0.046);
    tube(
      m.ivory,
      [
        [s * 0.03, 1.973, 0.458],
        [s * 0.141, 2.019, 0.422],
        [s * 0.227, 2.021, 0.355],
      ],
      0.046,
      7,
    );
    ball(s * 0.27, 2.036, 0.073, 0.103, 0.114, 0.12);
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 11; i++) {
      const a = 0.83 + (4.62 * i) / 10 + 0.069 * j;
      ball(Math.sin(a) * 0.337, 1.72 + 0.159 * j, 0.119 + Math.cos(a) * 0.34, 0.098, 0.106, 0.093);
    }
  for (let i = -2; i <= 2; i++) ball(i * 0.106, 2.118 - i * i * 0.012, 0.273, 0.079, 0.082, 0.094);
  pillar(m.ivory, 0, 1.532, 0.411, 0.084, 0.11, 0.129, 8);
}

export function mountainCourts(g, m, height, site, eaves, sign) {
  const { box, pillar, at, tube, sheet, flush, oval } = g;
  const rng = seedRandom(1970);
  function lamp(x, y, z) {
    pillar(m.frame, x, y + 0.379, z, 0.021, 0.021, 0.79, 5);
    oval(m.lantern, x, y, z, 0.342, 0.29, 0.342, 0, 15, 9);
    for (const s of sides) pillar(m.brass, x, y + s * 0.268, z, 0.133, 0.126, 0.077, 12);
    for (let i = 0; i < 9; i++) {
      const a = (TAU * i) / 9;
      tube(
        m.copper,
        Array.from({ length: 7 }, (_, j) => {
          const t = -1.23 + (2.46 * j) / 6,
            r = 0.342 * Math.cos(t);
          return [x + Math.sin(a) * r, y + 0.288 * Math.sin(t), z + Math.cos(a) * r];
        }),
        0.007,
        4,
      );
    }
    pillar(m.gold, x, y - 0.42, z, 0.046, 0.022, 0.23, 6);
  }
  function shrub(x, y, z, size) {
    const base = [x, y - 0.08, z];
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4 + 0.23 * rng(),
        r = (0.13 + 0.81 * rng()) * size;
      const dx = x + r * Math.cos(a),
        dz = z + r * Math.sin(a),
        dy = y + size * (0.51 + 0.96 * rng());
      tube(
        m.bark,
        [base, [x + (dx - x) * 0.47, dy - 0.34, z + (dz - z) * 0.63], [dx, dy, dz]],
        [0.051, 0.031, 0.018],
        5,
      );
      for (let k = 0; k < 12; k++) {
        const t = 2.4 * k + a,
          L = (0.31 + 0.39 * rng()) * size,
          h = 0.19 + rng() * 0.27;
        sheet(k % 4 === 0 ? m.seedling : k % 4 === 1 ? m.fern : m.leaves, 2, 3, (u, v) => {
          const q = (2 * u - 1) * 0.21 * L * Math.sin(3.13 * v);
          return [
            dx + L * v * Math.sin(t) + q * Math.cos(t),
            dy + L * v * (h - 0.71 * v) - Math.abs(q) * 0.48,
            dz + L * v * Math.cos(t) - q * Math.sin(t),
          ];
        });
      }
    }
  }
  // Roof sheets overlap along raised standing seams. The lean-to wings
  // follow the same ridge height, without the formal temple upturn.
  function ironRoof(w, d, y, rise) {
    const count = Math.ceil((2 * w) / 0.85);
    for (const s of sides) {
      const q = (u, v) => [s * w * (2 * u - 1), y + rise * v + 0.16 * v * (v - 1), s * d * (1 - v)];
      sheet(m.sheetMetal, count, 4, q, w * 0.43, d * 0.24);
      box(m.plum, 0, y - 0.068, d * s, 2 * w, 0.149, 0.11);
      for (let i = 0; i <= count; i++) {
        const u = i / count;
        tube(m.plum, [q(u, 0), q(u, 0.5), q(u, 1)], 0.034, 5);
        if (i < count) {
          const v = 0.32 + 0.28 * rng();
          tube(m.plum, [q(u, v), q((i + 1) / count, v)], 0.011, 4);
        }
      }
    }
    box(m.plum, 0, y + rise, 0, w * 2 + 0.18, 0.14, 0.14);
    for (const s of sides)
      for (const t of sides) {
        sheet(m.worn, 1, 1, (u, v) => [s * (w - 0.86), y + v * rise, (1 - v) * t * (d - 0.8) * u]);
      }
  }
  function casement(x, y, z, w, h) {
    box(m.frame, x, y, z, w + 0.14, h + 0.15, 0.145);
    box(m.glass, x, y, z + 0.086, w, h, 0.055);
    for (let j = 0; j <= 3; j++) {
      box(m.worn, x, y + h * (j / 3 - 0.5), z + 0.14, w + 0.092, 0.068, 0.052);
      box(m.worn, x + w * (j / 3 - 0.5), y, z + 0.15, 0.065, h + 0.055, 0.056);
    }
  }
  // Taiziping. A low, plain red hall on a high flight of steps, a bronze
  // censer and a perpendicular residential wing around a planted court.
  const x = -227.25,
    y = -219,
    z = 623;
  site.obstacles.push([x - 5.3, z - 12.8, x + 5.6, z + 12.8, y + 8.7], [-223, 605, -209, 612, y + 8.8]);
  at(x, y, z, Math.PI / 2, () => {
    box(m.rock, 0, 0.99, 0, 24, 1.98, 10.43);
    box(m.basalt, 0, 1.97, 0, 24.41, 0.17, 10.74);
    box(m.worn, 0, 3.705, -1.2, 23.6, 3.39, 6.52);
    for (let j = 0; j < 13; j++) {
      const h = ((j + 1) * 2.04) / 13;
      box(m.rock, 0, h * 0.5, 9.1 - 0.3 * j, 5.62, h, 0.31);
      box(m.base, 0, h - 0.022, 9.14 - 0.3 * j, 5.67, 0.064, 0.306);
    }
    for (let j = -52; j <= 52; j++) box(m.plum, j * 0.22, 3.65, 2.061, 0.012, 3.21, 0.036);
    for (const s of sides) {
      for (let i = 0; i < 3; i++) casement(s * (4.51 + i * 2.79), 3.81, 2.098, 1.37, 1.39);
      for (let i = 0; i < 2; i++) {
        const xx = s * (0.912 + 1.824 * i);
        box(m.frame, xx, 3.598, 2.171, 0.18, 3.111, 0.21);
        box(m.dark, xx, 3.5, 2.349, 0.226, 2.6, 0.067);
        for (let j = 0; j < 7; j++) {
          box(m.brass, xx, 2.58 + 0.299 * j, 2.399, 0.079, 0.08, 0.013, 0.75);
        }
      }
      for (let i = 0; i < 3; i++)
        pillar(m.frame, s * (3.05 + i * 4.11), 3.73, 3.86, 0.146, 0.13, 3.45, 8);
      lamp(3.37 * s, 4.61, 4.21);
      lamp(8.1 * s, 4.61, 4.21);
    }
    box(m.frame, 0, 3.5, 2.106, 5.51, 2.91, 0.101);
    box(m.plum, 0, 5.217, 3.96, 23.93, 0.31, 0.37);
    for (let k = -18; k <= 18; k++) box(m.bark, k * 0.651, 5.264, 3.97, 0.093, 0.183, 2.28);
    ironRoof(12.44, 5.206, 5.346, 2.414);
    // Cast bronze incense vessel on the upper landing.
    for (const s of sides)
      for (const t of sides)
        pillar(m.patina, s * 0.586, 2.259, t * 0.264 + 4.52, 0.089, 0.113, 0.431, 8);
    box(m.patina, 0, 2.582, 4.52, 1.49, 0.451, 0.851);
    box(m.brass, 0, 2.79, 4.52, 1.633, 0.071, 0.963);
    box(m.scree, 0, 2.831, 4.52, 1.535, 0.031, 0.867);
    for (let j = 0; j < 16; j++)
      pillar(
        m.red,
        0.91 * (rng() - 0.5),
        2.961,
        4.5 + 0.36 * (rng() - 0.5),
        0.009,
        0.009,
        0.289 + 0.23 * rng(),
        4,
      );
    for (const s of sides) {
      at(3.348 * s, 0, 16.71, 0, () => guardian(g, m), 1.06);
      box(m.mossrock, s * 7.49, 0.022, 12.118, 10.633, 0.134, 13.02);
      box(m.slate, s * 2.199, 0.09, 12.11, 0.126, 0.129, 13.05);
      for (let j = 0; j < 9; j++) {
        const a = s * (3.43 + rng() * 6.536),
          b = 6.41 + 10.382 * rng();
        outcrop(g, m, rng, a, 0.102, b, 0.53 + rng() * 0.54, 0.26 + rng() * 0.48, 0.561, m.rock);
        shrub(a, 0.084, b, 1.03 + 0.971 * rng());
      }
    }
    for (let j = 0; j < 15; j++) box(m.base, 0, 0.022, 9.534 + 0.603 * j, 4.139, 0.073, 0.59);
  });
  flush('太子坪 · 石狮与灯笼');
  at(-215.91, y, 608.79, 0, () => {
    box(m.rock, 0, 0.273, 0, 13.88, 0.546, 6.47);
    box(m.worn, 0, 3.24, 0, 13.71, 5.5, 6.21);
    for (let j = -4; j <= 4; j++) {
      const xx = j * 1.49;
      box(m.plum, xx, 1.781, 3.139, 1.306, 2.633, 0.109);
      casement(xx, 2.099, 3.23, 0.996, 1.24);
      casement(xx, 4.734, 3.128, 1.19, 1.68);
      box(m.frame, xx + 0.743, 3.095, 3.256, 0.119, 5.95, 0.205);
    }
    box(m.plum, 0, 5.91, 3.303, 14, 0.253, 0.5);
    panelText('行奉善衆作莫惡諸', 3.534, 3.377);
    ironRoof(7.395, 4.1, 6.029, 1.849);
  });
  function panelText(str, h, d) {
    g.panel(m.plaque(str), 0, h, d, 10.74, 0.733);
  }
  flush('太子坪 · 厢房');
  // Jieyin Hall. A raised platform, paired guardians, granite balusters
  // and a projecting porch with a separate tiled hip roof.
  at(-50.38, -537, 973, -Math.PI / 2, () => {
    box(m.rock, 0, 0.82, 0, 23, 1.64, 16.37);
    box(m.basalt, 0, 1.662, 0, 23.11, 0.154, 16.46);
    for (let j = 0; j < 10; j++) {
      const h = (j + 1) * 0.174;
      box(m.basalt, 0, h * 0.5, 11.572 - j * 0.35, 5.59, h, 0.36);
      box(m.quartz, 0, h - 0.026, 11.581 - j * 0.35, 5.68, 0.066, 0.362);
    }
    for (const s of sides) {
      at(s * 3.326, 1.739, 7.53, 0, () => guardian(g, m), 0.77);
      for (let j = 0; j < 8; j++) {
        const xx = s * (3.93 + j * 1.031);
        box(m.quartz, xx, 2.256, 7.98, 0.185, 1.179, 0.185);
        box(m.quartz, xx, 2.861, 7.98, 0.235, 0.11, 0.235);
        if (j < 7) {
          box(m.quartz, xx + s * 0.514, 2.64, 7.98, 1.022, 0.149, 0.187);
          box(m.quartz, xx + s * 0.514, 1.878, 7.98, 1.022, 0.137, 0.177);
          box(m.basalt, xx + s * 0.514, 2.216, 7.98, 0.131, 0.746, 0.118);
        }
      }
      for (let j = 0; j < 5; j++) {
        box(m.base, 2.703 * s, 0.628 + 0.416 * j, 11.664 - j * 0.864, 0.167, 0.948, 0.187);
      }
      tube(
        m.quartz,
        [
          [s * 2.703, 1.049, 11.715],
          [s * 2.703, 2.734, 8.14],
        ],
        0.136,
        6,
      );
      pillar(m.worn, s * 2.81, 4.206, 7.23, 0.235, 0.208, 5.058, 10);
      pillar(m.base, s * 2.81, 1.982, 7.23, 0.343, 0.292, 0.481, 10);
      for (let j = 0; j < 4; j++)
        box(
          j % 2 ? m.patina : m.worn,
          s * 2.81,
          6.108 + j * 0.157,
          7.254,
          0.746 + j * 0.321,
          0.15,
          0.812,
        );
    }
    box(m.worn, 0, 6.489, 6.94, 7.55, 0.548, 3.1);
    box(m.frame, 0, 4.237, 4.688, 4.094, 4.887, 0.15);
    at(0, 0, 7.04, 0, () => eaves(4.461, 2.397, 6.848, 1.957, m.clay));
    sign('殿引接', 5.622, 8.223, 1.163);
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 22; i++) {
        const xx = -10.79 + i * 1.08 + (k % 2) * 0.44;
        if (Math.abs(xx) < 3.17) continue;
        box(k % 2 === 0 ? m.scree : m.rock, xx, 0.21 + 0.399 * k, 8.201, 1.063, 0.378, 0.113);
      }
    for (const s of sides) shrub(8.511 * s, 0, 9.898, 1.381);
  });
  flush('接引殿 · 石台与抱厦');
  const pines = [];
  for (const [x, z, scale] of [
    [-220, 602, 1.21],
    [-231, 600, 1.51],
    [-211, 600, 1.33],
    [-234, 606, 1.36],
    [-236, 615, 1.41],
    [-237, 629, 1.33],
    [-235, 637, 1.58],
    [-227, 645, 1.236],
    [-216, 644, 1.112],
    [-56, 946, 1.42],
    [-45, 947, 1.75],
    [-31, 944, 1.72],
    [-18, 948, 1.531],
    [-7, 965, 1.55],
    [-4, 985, 1.35],
    [-30, 1001, 1.37],
    [-52, 1000, 1.132],
    [-40, 1003, 1.312],
    [-18, 999, 1.65],
  ])
    pines.push([x, levelAt(x, z, height, true), z, scale]);
  grove(g, pines);
}
