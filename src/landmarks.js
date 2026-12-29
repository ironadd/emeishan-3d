import { workshop, finishes, TAU, sides } from './emeiGeometry.js';
import { statue, elephant } from './emeiSamantabhadra.js';
import { temples } from './emeiTemples.js';

const { abs, sin, cos, floor, max, min } = Math;

// Floor surfaces double as the walking mesh. Survey-independent estimates:
// heights of the landings, proportions of the courtyard and cliff balconies.
const balconies = [-29, 13];
function walkwayHeight(x, z) {
  if (abs(x) <= 24 && z >= -82 && z <= -39) return 2.4;
  if (abs(x) <= 13 && z > -39 && z <= -31.8) {
    return 0.15 * (16 - floor((z + 39) / 0.45 + 1e-7));
  }
  if (x >= -60 && x <= 42 && z >= -123 && z <= 36) return 0;
  if (x > 42 && x <= 47 && balconies.some((c) => abs(z - c) <= 9 - (x - 42))) return 0;
  if (abs(x) <= 11 && z >= 36 && z <= 144) {
    const d = z - 36,
      n = min(9, floor(d / 10.8));
    const k = min(12, max(0, floor((d - n * 10.8 - 5.4) / 0.45 + 1e-7) + 1));
    return -1.8 * n - 0.15 * k;
  }
  return null;
}

function balustrades(g, m, random) {
  const { at, box, oval, tube, pillar } = g;
  function railing(start, end, type = 'stone', interval = 2.74, omitLast = false) {
    const [x, y, z] = start,
      dx = end[0] - x,
      dy = end[1] - y,
      dz = end[2] - z;
    const run = Math.hypot(dx, dz),
      count = Math.ceil(run / interval),
      length = run / count;
    const slope = Math.atan2(dy, run),
      width = Math.hypot(run, dy) / count;
    const bronze = type === 'cliff';
    const main = bronze ? m.patina : m.ivory;
    at(x, y, z, Math.atan2(-dz, dx), () => {
      for (let i = 0; i <= count; i++) {
        const left = length * i,
          py = (dy * i) / count;
        if (i < count || !omitLast) {
          box(m.base, left, py + 0.08, 0, 0.45, 0.31, 0.45);
          box(main, left, py + 0.68, 0, 0.245, 1.1, 0.245);
          box(main, left, py + 1.25, 0, 0.34, 0.13, 0.34);
          pillar(main, left, py + 1.36, 0, 0.14, 0.19, 0.13, 7);
          oval(bronze ? m.brass : main, left, py + 1.49, 0, 0.169, 0.205, 0.169, 0, 7, 5);
        }
        if (i === count) break;
        const mid = left + length / 2,
          h = py + dy / (2 * count);
        box(main, mid, h + 1.02, 0, width, 0.13, 0.175, slope);
        box(main, mid, h + 0.25, 0, width, 0.119, 0.163, slope);
        if (bronze) {
          box(m.brass, mid, h + 1.103, 0, width, 0.045, 0.14, slope);
          box(m.patina, mid, h + 0.73, 0, width, 0.084, 0.12, slope);
          for (let j = 1; j < 8; j++) {
            box(main, left + (length * j) / 8, h + 0.61, 0, 0.05, 0.76, 0.05);
          }
          // Red knotted ribbons vary in length, position and angle along the rail.
          for (let j = 0; j < 3; j++) {
            if (random() > 0.69) continue;
            const u = left + 0.19 + random() * (length - 0.38);
            const tail = 0.13 + 0.36 * random(),
              drift = random() * 0.21;
            box(m.red, u, h + 1.056, 0, 0.061, 0.189, 0.196);
            tube(
              m.red,
              [
                [u, h + 1.06, 0.1],
                [u + 0.04, h + 0.97, 0.13],
                [u + drift, h + 0.97 - tail, 0.19],
              ],
              [0.035, 0.028, 0.015],
              4,
            );
          }
        } else {
          box(main, mid, h + 0.77, 0, width, 0.08, 0.11, slope);
          for (const j of [-0.31, 0, 0.31]) {
            const base = h + 0.62 + (dy * j) / count;
            box(main, mid + length * j, base, 0, 0.111, 0.715, 0.121);
            box(main, mid + length * j, base - 0.08, 0, 0.25, 0.25, 0.134, 0.785);
          }
        }
      }
    });
  }
  return railing;
}

function plaza(g, m, railing, height) {
  const { box, sheet, at, flush, turn } = g;
  function paving(x, y, z, w, d, thickness) {
    box(m.base, x, y - thickness / 2 - 0.02, z, w, thickness, d);
    sheet(m.paving, 1, 1, (u, v) => [x + w * (u - 0.5), y, z + d * (0.5 - v)], w / 8, d / 8);
  }
  paving(-9, 0, -43.5, 102, 159, 2);
  // Narrow contrasting stone bands and concentric courses around the shrine.
  for (const s of sides) {
    for (const offset of [7.65, 8.3]) {
      box(m.slate, s * offset, 0, 27.5, 0.245, 0.033, 17);
      box(m.slate, s * offset, 0, -25.45, 0.245, 0.033, 13.1);
    }
  }
  for (const r of [18.3, 18.9, 21.65, 22.27]) {
    turn(
      m.slate,
      [
        [r + 0.26, 0.018],
        [r, 0.018],
      ],
      96,
    );
  }
  for (let k = 0; k < 64; k++) {
    at(0, 0, 0, (k * TAU) / 64, () => {
      box(m.base, 0, 0.011, 20.45, 0.11, 0.02, 2.42);
      box(m.ivory, 0.98, 0.012, 20.49, 0.44, 0.022, 0.78);
    });
  }
  for (let i = 0; i < 5; i++) box(m.slate, 32.5 + i * 1.61, 0, -26, 0.082, 0.035, 123);
  // Main raised terrace and its 16 risers.
  paving(0, 2.4, -60.5, 48, 43, 2.42);
  for (const h of [0.19, 0.52, 2.05, 2.25]) {
    box(h < 1 ? m.slate : m.ivory, 0, h, -60.5, 48.32, 0.17, 43.28);
  }
  for (let k = 0; k < 16; k++) {
    const y = 2.4 - 0.15 * k,
      z = -39 + (k + 0.5) * 0.45;
    box(m.base, 0, y / 2, z, 26, y - 0.02, 0.45);
    box(m.ivory, 0, y - 0.042, z, 26.02, 0.084, 0.466);
  }
  for (const s of sides) {
    railing([s * 12.8, 2.4, -39], [s * 12.8, 0, -31.8]);
    railing([s * 12.8, 2.4, -39.3], [s * 23.73, 2.4, -39.3], 'stone', 2.8, true);
    railing([s * 23.73, 2.4, -39.3], [s * 23.73, 2.4, -81.72], 'stone', 2.85, true);
  }
  railing([-23.73, 2.4, -81.72], [23.73, 2.4, -81.72]);
  railing([-59.6, 0, -122.6], [41.7, 0, -122.6], 'stone', 3.26, true);
  railing([-59.6, 0, 35.6], [-59.6, 0, -122.6], 'stone', 3.26, true);
  railing([-59.6, 0, 35.6], [-10.88, 0, 35.6], 'stone', 3.26);
  railing([10.88, 0, 35.6], [41.7, 0, 35.6], 'stone', 3.26);
  flush('金顶广场');
  // Cantilevered overlooks have a tapered deck, retaining piers down to the
  // terrain and railings following the outer edge, with no railing at entry.
  const edge = [[41.7, 0, -122.6]];
  for (const c of balconies) {
    sheet(m.paving, 1, 1, (u, v) => [42 + 5 * u, 0, c + (9 - 5 * u) * (1 - 2 * v)], 0.625, 1.63);
    sheet(m.slate, 1, 1, (u, v) => [42 + 5 * u, -0.71, c + (9 - 5 * u) * (2 * v - 1)]);
    for (const s of sides) {
      sheet(m.base, 1, 1, (u, v) => {
        const d = s > 0 ? u : 1 - u;
        return [42 + 5 * d, (v - 1) * 0.71, c + (9 - 5 * d) * s];
      });
      const foot = min(-1, height(45, c + 3 * s) - 1.7);
      box(m.slate, 45, foot / 2 - 0.24, c + 3 * s, 0.79, -foot - 0.48, 0.79);
      box(m.base, 43.6, -1.77, c + 3 * s, 5.79, 0.58, 0.78, 0.495);
    }
    box(m.base, 46.95, -0.373, c, 0.12, 0.703, 8);
    edge.push([41.7, 0, c - 9], [46.7, 0, c - 3.93], [46.7, 0, c + 3.93], [41.7, 0, c + 9]);
  }
  edge.push([41.7, 0, 35.6]);
  for (let i = 1; i < edge.length; i++)
    railing(edge[i - 1], edge[i], 'cliff', 2.48, i < edge.length - 1);
  flush('摄身崖观景台');
}

function avenue(g, m, railing, obstacles, random) {
  const { at, box, sheet, flush } = g;
  // The 108 m approach is divided into ten flights. Each has a level section
  // and twelve 15 cm risers. The 18 m clear stair is flanked by two plinths.
  for (let i = 0; i < 10; i++) {
    const z = 36 + 10.8 * i,
      y = -1.8 * i;
    box(m.base, 0, y - 0.876, z + 2.7, 22, 1.71, 5.4);
    sheet(m.paving, 1, 1, (u, v) => [(u - 0.5) * 22, y, z + 5.4 * (1 - v)], 2.75, 0.675);
    for (let j = 0; j < 12; j++) {
      const stepZ = z + 5.4 + (j + 0.5) * 0.45,
        h = y - 0.15 * (j + 1);
      box(m.base, 0, h - 0.67, stepZ, 22, 1.32, 0.451);
      box(m.ivory, 0, h - 0.044, stepZ, 18, 0.088, 0.461);
      for (const s of sides) box(m.slate, s * 7.74, h - 0.038, stepZ, 0.245, 0.087, 0.449);
    }
    for (const s of sides) {
      railing([s * 10.74, y, z], [s * 10.74, y, z + 5.4], 'stone', 2.85, true);
      railing([s * 10.74, y, z + 5.4], [s * 10.74, y - 1.8, z + 10.8], 'stone', 2.85, i < 9);
    }
  }
  // Six pairs of marble elephants, each carrying an eight-spoke wheel.
  for (const s of sides) {
    const x = s * 9.52;
    let previous;
    for (let i = 0; i < 6; i++) {
      const z = 39.6 + 19.5 * i,
        y = walkwayHeight(x, z - 1.39);
      const foot = walkwayHeight(x, z + 1.38) - 0.1;
      box(m.slate, x, (foot + y + 0.45) / 2, z, 2.96, y + 0.45 - foot, 2.68);
      box(m.base, x, y + 0.57, z, 2.71, 0.32, 2.37);
      box(m.ivory, x, y + 0.79, z, 2.92, 0.18, 2.65);
      at(s * 10.25, y + 0.88, z, (-s * TAU) / 4, () => elephant(g, m), 0.289);
      obstacles.push([x - 1.53, z - 1.35, x + 1.53, z + 1.35, y + 4.74]);
      const knot = y + 4.12;
      if (previous) {
        const rope = (t) => [
          s * 9.394,
          previous + (knot - previous) * t - 0.97 * sin(Math.PI * t),
          z - 19.5 + 19.5 * t,
        ];
        g.tube(
          m.brass,
          Array.from({ length: 23 }, (_, k) => rope(k / 22)),
          0.024,
          5,
        );
        for (let j = 0; j < 68; j++) {
          if (random() < 0.23) continue;
          const [rx, h, d] = rope((j + 0.5) / 68),
            drop = 0.26 + random() * 0.39,
            lean = random() * 0.31 - 0.155;
          const cloth = [m.ivory, m.brass, m.red, m.base][Math.floor(random() * 4)];
          sheet(cloth, 1, 3, (u, v) => [
            rx + s * 0.079 * sin(v * 5.18),
            h - drop * (1 - v),
            d + 0.242 * (0.5 - u) * s + lean * v,
          ]);
          sheet(cloth, 1, 3, (u, v) => [
            rx + s * 0.079 * sin(v * 5.18),
            h - drop * (1 - v),
            d + 0.242 * (u - 0.5) * s + lean * v,
          ]);
        }
      }
      previous = knot;
    }
  }
  flush('朝拜大道');
}

function votiveLamps(g, m, obstacles) {
  const { at, box, turn, flush, pillar } = g;
  for (const s of sides) {
    for (const [x, y, z] of [
      [13.96, 0, 30],
      [22.57, 0, 16.5],
      [22.57, 0, -16.5],
      [14.32, 0, -30],
      [10, 2.4, -43],
    ]) {
      obstacles.push([s * x - 0.76, z - 0.76, s * x + 0.76, z + 0.76, y + 3.55]);
      at(x * s, y, z, 0, () => {
        box(m.base, 0, 0.12, 0, 1.52, 0.24, 1.52);
        turn(
          m.patina,
          [
            [0.7, 0.24],
            [0.61, 0.36],
            [0.47, 0.52],
            [0.39, 0.74],
            [0.19, 0.91],
            [0.17, 1.68],
            [0.29, 1.79],
            [0.51, 1.96],
            [0.49, 2.02],
          ],
          10,
        );
        pillar(m.brass, 0, 2.37, 0, 0.37, 0.42, 0.7, 6);
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          pillar(m.dark, sin(a) * 0.414, 2.39, cos(a) * 0.414, 0.044, 0.048, 0.79, 6);
        }
        turn(
          m.patina,
          [
            [0.33, 2.69],
            [0.85, 2.75],
            [0.85, 2.82],
            [0.5, 2.89],
            [0.11, 3.21],
            [0.16, 3.36],
            [0.02, 3.6],
          ],
          6,
        );
      });
    }
  }
  flush('供灯');
}

export function buildLandmarks({ scene, height, random }) {
  const g = workshop(scene),
    m = finishes(random);
  const railing = balustrades(g, m, random);
  const obstacles = [
    [-17.6, -7.5, 17.6, 7.5, 48],
    [-14.6, -13.8, 14.6, 13.8, 48],
    [-7.5, -17.6, 7.5, 17.6, 48],
    [-19, -73.1, 19, -46.9, 30.4],
    [-53.3, -67.4, -30.7, -34.6, 24.08],
    [-52.35, -24, -31.65, 6, 22.12],
    [-48.95, 16.05, -35.05, 29.95, 18.8],
  ];
  plaza(g, m, railing, height);
  avenue(g, m, railing, obstacles, random);
  statue(g, m);
  temples(g, m);
  votiveLamps(g, m, obstacles);

  const route = [];
  for (let i = 9; i >= 0; i--) {
    const z = 36 + i * 10.8;
    route.push([0, z + 10.79], [0, z + 5.39]);
  }
  route.push(
    [0, 33],
    [1, 25],
    [8, 21],
    [15.8, 15.8],
    [20.8, 8.5],
    [22.6, 0],
    [20.8, -8.5],
    [15.8, -15.8],
    [8, -21],
    [2, -25],
    [0, -31.8],
    [0, -39],
    [0, -43],
    [6.5, -42],
    [9, -39],
    [9, -31.8],
    [12, -26],
    [23, -24],
    [34, -27],
    [45.1, -29],
  );
  const walk = route.map(([x, z]) => [x, walkwayHeight(x, z), z]);
  const views = [
    {
      id: 'jinding',
      name: '金顶',
      desc: '从东南侧俯看普贤金像、华藏寺和临崖的观景台。',
      eye: [66, 42, 83],
      target: [-4, 13, -18],
    },
    {
      id: 'puxian',
      name: '十方普贤',
      desc: '四尊六牙象托起莲座，十尊头像分为三层。',
      eye: [4, 0.3, 58],
      target: [0, 19, 0],
    },
    {
      id: 'huazang',
      name: '华藏寺金殿',
      desc: '从广场侧面看重檐的起翘、铜瓦和檐下斗拱。',
      eye: [25, 7.3, -19],
      target: [0, 13.9, -60],
    },
    {
      id: 'pilgrimage',
      name: '朝拜大道',
      desc: '沿十段石阶上行，六对白象背负金色法轮。',
      eye: [-3, -14.4, 138],
      target: [0, 13, 14],
    },
    {
      id: 'lotus',
      name: '莲台',
      desc: '从莲座上方看普贤像的冠饰、如意和层叠的衣褶。',
      eye: [-8.5, 29.6, 23.8],
      target: [0, 30.7, 1.9],
    },
    {
      id: 'terrace',
      name: '摄身崖',
      desc: '站在金顶东缘，越过临崖石台远眺群山。',
      eye: [45.1, 2.49, -29],
      target: [393, -36, -174],
    },
  ];
  return { views, walk, obstacles, walkwayHeight };
}
