import { extendMountain } from './highTemples.js';
// Huazang Shijie gateway and the approach to the processional avenue.
// The site article shows three openings, stone piers and tiered grey eaves.
import * as T from 'three';
import { seedRandom, smooth } from './height.js';
import { workshop, finishes, sides } from './emeiGeometry.js';
import { buildLandmarks as summit } from './landmarks.js';
import { grove } from './pines.js';
export function approachLevel(z) {
  return (
    -18 -
    Math.min(17, Math.max(0, z - 156)) * 0.365 -
    Math.min(19, Math.max(0, z - 185)) * 0.343 -
    Math.min(37, Math.max(0, z - 218)) * 0.331 -
    Math.min(40, Math.max(0, z - 269)) * 0.266
  );
}
export function bend(z) {
  return z > 214 ? -14 * smooth(214, 264, z) + 28 * smooth(264, 321, z) : 0;
}
export function buildLandmarks(args) {
  const site = summit(args),
    rng = seedRandom(2396);
  const W = workshop(args.scene),
    m = finishes(rng);
  const { at, box, turn, oval, pillar, panel, sheet, tube, flush } = W;
  const slate = new T.MeshStandardMaterial({
    name: '青瓦',
    color: 0x505256,
    side: T.DoubleSide,
    roughness: 0.61,
    metalness: 0.2,
  });
  const stone = m.base.clone();
  stone.name = '麻石';
  stone.color.set(0xada9a4);
  const bright = m.ivory.clone();
  bright.name = '浅灰石栏';
  bright.color.set(0xc6c7c6);
  function roof(x, y, z, w, d, lift, h) {
    at(x, y, z, 0, () => {
      for (const s of sides) {
        const f = (a, b) => [
          w * a,
          h * (1 - b) ** 1.82 + lift * (0.23 + 0.77 * b) * Math.abs(a) ** 4,
          s * d * b * (0.92 + 0.08 * a * a),
        ];
        sheet(slate, 24, 10, (u, v) => f(2 * u - 1, v));
        for (let i = 0; i <= Math.round(12 * w); i++) {
          const u = (2 * i) / Math.round(12 * w) - 1;
          tube(
            slate,
            Array.from({ length: 8 }, (_, k) => f(u, k / 7)),
            0.053,
            6,
          );
          const [tx, ty, tz] = f(u, 1);
          oval(i % 3 ? slate : m.brass, tx, ty, tz, 0.065, 0.078, 0.068, 0, 6, 4);
          if (i % 2 === 0)
            tube(
              m.dark,
              Array.from({ length: 5 }, (_, k) => {
                const p = f(u, 0.45 + (0.54 * k) / 4);
                p[1] -= 0.114;
                return p;
              }),
              0.057,
              5,
            );
        }
        for (const side of sides) {
          tube(
            slate,
            Array.from({ length: 9 }, (_, k) => f(side, k / 8)),
            0.123,
            8,
          );
          const [tx, ty, tz] = f(side, 1);
          oval(m.gold, tx, ty + 0.08, tz, 0.119, 0.186, 0.126, 0, 8, 7);
        }
        tube(
          slate,
          Array.from({ length: 20 }, (_, k) => f((2 * k) / 19 - 1, 1)),
          0.085,
          8,
        );
      }
      tube(
        slate,
        [
          [-w, h + lift * 0.42, 0],
          [-w * 0.58, h + 0.14, 0],
          [0, h + 0.1, 0],
          [w * 0.58, h + 0.14, 0],
          [w, h + lift * 0.42, 0],
        ],
        0.16,
        10,
        4,
      );
      for (const side of sides)
        at(side * (w - 0.34), h + 0.17, 0, 0, () => {
          turn(
            m.gold,
            [
              [0.16, 0],
              [0.18, 0.19],
              [0.11, 0.25],
              [0.18, 0.33],
              [0.05, 0.55],
              [0, 0.72],
            ],
            10,
          );
        });
    });
  }
  function post(x, y, z, L) {
    box(stone, x, y + L * 0.5, z, 0.81, L, 0.94);
    for (let i = 0; i < 5; i++)
      box(bright, x, y + 0.13 + i * 0.22, z, 1.34 - i * 0.097, 0.223, 1.52 - i * 0.096);
    for (const s of sides)
      for (let k = 0; k < 4; k++)
        box(stone, x, y + L - 0.29 + k * 0.184, z + s * 0.5, 1 + k * 0.291, 0.175, 0.32 + k * 0.201);
  }
  const archY = approachLevel(178);
  at(0, archY, 178, 0, () => {
    for (const s of sides) {
      post(s * 3.06, 0, 0, 6.56);
      post(s * 6.66, 0, 0, 4.71);
      box(stone, s * 4.86, 4.68, 0, 3.61, 1.91, 1.53);
      box(slate, s * 4.93, 5.59, 0, 4.26, 0.16, 2.8);
      roof(s * 5.29, 5.53, 0, 2.63, 2.12, 0.97, 1.18);
      for (const x of [3.06, 6.66])
        site.obstacles.push([x * s - 0.69, 177.27, x * s + 0.69, 178.74, archY + 8.33]);
    }
    box(stone, 0, 6.49, 0, 6.94, 3.39, 1.85);
    for (const s of sides) {
      box(m.brass, 0, 6.77, 1.005 * s, 4.84, 2.02, 0.22);
      at(0, 6.77, 1.125 * s, s > 0 ? 0 : Math.PI, () =>
        panel(m.plaque('界世藏華'), 0, 0, 0, 4.65, 1.91),
      );
      box(bright, 0, 4.89, s * 0.81, 6.94, 0.18, 0.47);
    }
    box(slate, 0, 8.19, 0, 7.53, 0.3, 2.97);
    roof(0, 8.31, 0, 4.74, 2.38, 1.16, 1.54);
  });
  flush('华藏世界 · 三门牌坊');
  for (const s of sides) {
    const x = s * 9.94,
      y = -18.08,
      z = 150;
    site.obstacles.push([x - 3.13, z - 3.6, x + 3.13, z + 3.6, y + 9.43]);
    at(x, y, z, s * 0.21, () => {
      box(stone, 0, -1.88, 0, 5.97, 4.35, 6.42);
      box(m.dark, 0, 2.53, 0, 4.9, 4.68, 4.75);
      for (const sign of sides) {
        for (let i = -4; i <= 4; i++) box(m.copper, i * 0.514, 2.44, sign * 2.395, 0.071, 3.69, 0.107);
        for (let i = 0; i < 5; i++) box(m.dark, 0, 0.65 + i * 0.86, sign * 2.44, 4.91, 0.124, 0.148);
        for (const side of sides) pillar(m.dark, side * 2.49, 2.55, sign * 2.42, 0.21, 0.183, 5.09);
      }
      box(m.dark, 0, 5.58, 0, 3.98, 2.1, 3.83);
      roof(0, 4.38, 0, 3.66, 3.56, 0.97, 1.25);
      roof(0, 6.6, 0, 3.04, 2.76, 1.17, 1.65);
      panel(m.plaque(s < 0 ? '普賢行願' : '華藏莊嚴'), 0, 5.82, 2.01, 2.62, 0.69);
    });
  }
  flush('朝拜大道 · 双亭');
  const slabs = stone.clone();
  slabs.name = '石阶 · 斑纹';
  slabs.color.set(0x98928d);
  const profile = [
    [144, 156, 5],
    [156, 173, 38],
    [173, 185, 5],
    [185, 204, 43],
    [204, 218, 8],
    [218, 255, 79],
    [255, 269, 7],
    [269, 309, 76],
    [309, 319, 5],
  ];
  const curve = (z, s) => [
    bend(z) + s * (z <= 207 ? 7.76 : 7.76 - 4.84 * smooth(207, 218, z)),
    approachLevel(z),
    z,
  ];
  const walk = [];
  for (const [a, b, n] of profile) {
    for (let i = 0; i < n; i++) {
      const z0 = a + ((b - a) * i) / n,
        z1 = a + ((b - a) * (i + 1)) / n,
        z = (z0 + z1) * 0.5,
        y = approachLevel(z);
      const slab = n < 10 ? m.paving : slabs;
      sheet(
        slab,
        1,
        1,
        (u, v) => {
          const p = curve(v ? z0 : z1, 2 * u - 1);
          p[1] = y;
          return p;
        },
        z > 219 ? 1.5 : 3.65,
        (z1 - z0) / 4,
      );
      sheet(slabs, 1, 1, (u, v) => {
        const p = curve(z1, 2 * u - 1);
        p[1] = y - 0.55 * (1 - v);
        return p;
      });
      if (n >= 10) {
        const a = curve(z0, -1),
          b = curve(z0, 1);
        for (const s of [-1, 1]) {
          const end = curve(z1, s * 0.59),
            start = curve(z0, s * 0.59);
          tube(
            bright,
            [
              [start[0], y + 0.029, z0],
              [end[0], y + 0.012, z1],
            ],
            0.073,
            6,
          );
        }
        tube(
          bright,
          [
            [a[0], y + 0.013, z0],
            [b[0], y + 0.013, z0],
          ],
          0.021,
          5,
        );
      }
      for (const side of sides)
        sheet(stone, 1, 1, (u, v) => {
          const p = curve(u ? z0 : z1, side);
          p[1] = y - 1.12 * (1 - v);
          return p;
        });
      walk.push(curve(z, 0));
    }
    for (const s of sides) {
      const count = Math.ceil((b - a) / 2.51);
      for (let i = 0; i < count; i++) {
        const z = a + ((b - a) * i) / count,
          q = a + ((b - a) * (i + 1)) / count;
        const [x, y] = curve(z, s * 0.966);
        pillar(bright, x, y + 0.49, z, 0.134, 0.127, 1.46, 8);
        oval(bright, x, y + 1.29, z, 0.178, 0.23, 0.177, 0, 8, 6);
        for (const h of [0.29, 1.026]) {
          const A = curve(z, s * 0.966),
            B = curve(q, s * 0.966);
          A[1] += h;
          B[1] += h;
          tube(bright, [A, B], 0.086, 7);
        }
        for (let j = 1; j <= 4; j++) {
          const [xx, yy, zz] = curve(z + ((q - z) * j) / 5, s * 0.966);
          pillar(bright, xx, yy + 0.65, zz, 0.061, 0.055, 0.73, 6);
        }
      }
    }
  }
  flush('林间山道 · 莲柱石栏');
  const pines = [];
  for (let i = 0; i < 34; i++) {
    const z = 161 + i * 4.62,
      x = bend(z) + (i % 2 ? -1 : 1) * (z > 219 ? 11.5 : 13.85);
    pines.push([x, args.height(x, z), z, 0.96 + 0.28 * rng()]);
  }
  grove(W, pines);
  const prev = site.walkwayHeight;
  site.walkwayHeight = (x, z) =>
    z >= 144 && z <= 319.5 && Math.abs(x - bend(z)) < (z > 218 ? 2.86 : 7.71)
      ? approachLevel(z)
      : prev(x, z);
  site.walk = walk.reverse().concat(site.walk);
  site.trails = [
    { name: '林间登阶至摄身崖', walk: site.walk, viewId: 'forest' },
    { name: '朝拜大道至金殿', walk: site.walk.slice(walk.length, -7), viewId: 'pilgrimage' },
  ];
  const v = Object.fromEntries(site.views.map((v) => [v.id, v]));
  site.views = [
    v.jinding,
    {
      id: 'forest',
      name: '林间登阶',
      desc: '从云杉和冷杉间沿石阶上行，穿过牌坊抵达朝拜大道。',
      eye: [bend(299) + 0.52, approachLevel(299) + 2.34, 299],
      target: [bend(284), approachLevel(284) + 2.1, 284],
    },
    {
      id: 'gate',
      name: '华藏世界',
      desc: '穿过石牌坊中门，越过石阶，前方是朝拜大道和普贤金像。',
      eye: [1.46, approachLevel(201) + 3.27, 201],
      target: [0, archY + 4.36, 178],
    },
    v.pilgrimage,
    v.puxian,
    v.lotus,
    v.huazang,
    v.terrace,
  ];
  return extendMountain(site, args, W, m, rng);
}
