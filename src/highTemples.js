import { timberFinishes, mountainCourts } from './woodCourts.js';
import { pilgrimRoad, weathered, outcrop, trailPlanting } from './pilgrimRoad.js';
import { trailStation, offset, nearestPath, onCourt, courts } from './mountainPath.js';

export function extendMountain(site, { height }, g, m, rng) {
  const { box, at, panel, sheet, pillar, tube, flush } = g;
  weathered(m, rng);
  m.silverRoof.side = m.rock.side;
  timberFinishes(m);
  const road = pilgrimRoad(g, m, rng);
  trailPlanting(g, m, rng, height);
  const sign = (text, y, z, h = 1) => {
    const w = text.length * h * 0.92 + 0.4;
    box(m.brass, 0, y, z, w + 0.19, h + 0.19, 0.172);
    panel(m.plaque(text), 0, y, z + 0.094, w, h);
  };
  function eaves(w, d, y, rise, tile = m.silverRoof) {
    for (const side of [-1, 1]) {
      const edge = (u, v) => {
        const x = 2 * u - 1;
        return [
          side * x * (w - v * d * 0.62),
          y + rise * (0.41 * v + 0.59 * v * v) + Math.abs(x) ** 5 * (1 - v) * 1.08,
          d * side * (1 - v),
        ];
      };
      sheet(tile, 20, 7, edge, w * 1.18, d * 0.61);
      sheet(m.red, 20, 1, (u, v) => {
        const p = edge(u, 0);
        p[1] -= 0.27 * (1 - v);
        return p;
      });
      tube(
        m.brass,
        Array.from({ length: 21 }, (_, j) => edge(j / 20, 0)),
        0.074,
        6,
      );
      for (let i = 0; i <= Math.floor(w * 4); i++) {
        const p = edge(i / Math.floor(w * 4), 0);
        tube(
          tile === m.clay ? m.plum : m.slate,
          [
            p,
            edge(i / Math.floor(w * 4), 0.34),
            edge(i / Math.floor(w * 4), 0.66),
            edge(i / Math.floor(w * 4), 1),
          ],
          0.054,
          5,
        );
      }
      for (const s of [-1, 1]) {
        const p = edge((s + 1) / 2, 1),
          q = edge((s + 1) / 2, 0);
        sheet(
          tile,
          1,
          7,
          (u, v) => {
            const a = edge((s + 1) / 2, v);
            return [a[0] + (1 - v) * s * side * 0.29 * u, a[1], a[2] * u];
          },
          d * 0.45,
          d * 0.55,
        );
        tube(
          m.brass,
          [p, edge((s + 1) / 2, 0.44), q, [q[0] * 1.04, q[1] + 0.87, q[2] * 1.05]],
          0.125,
          8,
        );
      }
    }
    box(m.slate, 0, y + rise + 0.09, 0, 2 * (w - d * 0.62) + 0.54, 0.37, 0.46);
    for (const s of [-1, 1])
      pillar(m.gold, s * (w - d * 0.62), y + rise + 0.57, 0, 0.27, 0.073, 0.99, 8);
  }
  function hall(x, y, z, rot, w, d, name, floors = 1) {
    const jieyin = name === '殿引接';
    const a = rot ? d + 1.67 : w + 1.67,
      b = rot ? w + 1.67 : d + 1.67;
    site.obstacles.push([x - a, z - b, x + a, z + b, y + floors * 4.4 + 5.4]);
    at(x, y, z, rot, () => {
      box(m.base, 0, 0.32, 0, w * 2 + 0.89, 0.64, d * 2 + 1.38);
      for (let i = 0; i < 4; i++)
        box(m.ivory, 0, 0.08 * (i + 1), d + 2.1 - i * 0.36, 5, 0.16 * (i + 1), 0.37);
      for (let f = 0; f < floors; f++) {
        const h = 0.64 + 4.4 * f;
        box(jieyin ? m.worn : m.ivory, 0, h + 2.2, -0.45, w * 2, 4.4, d * 2 - 0.94);
        // Gable walls are articulated with exposed posts, upper transoms
        // and stone sills, down to the backs of the wings.
        for (const side of [-1, 1])
          at(side * w, h, -0.45, (side * Math.PI) / 2, () => {
            const half = d - 0.48;
            box(m.worn, 0, 0.578, 0.014, 2 * half, 1.156, 0.071);
            box(m.base, 0, 0.127, 0.069, 2 * half, 0.197, 0.181);
            box(m.bark, 0, 1.137, 0.072, 2 * half, 0.157, 0.161);
            for (let i = -2; i <= 2; i++) {
              const xx = (half * i) / 2;
              box(m.worn, xx, 1.908, 0.121, 0.219, 3.816, 0.22);
              if (i === 2) break;
              const centre = xx + half * 0.25;
              box(m.frame, centre, 2.326, 0.067, half * 0.356, 1.708, 0.137);
              box(m.glass, centre, 2.331, 0.156, half * 0.313, 1.518, 0.066);
              for (let k = -1; k <= 1; k++) {
                box(m.worn, centre + k * half * 0.077, 2.331, 0.201, 0.055, 1.552, 0.064);
                box(m.worn, centre, 2.331 + 0.377 * k, 0.201, half * 0.341, 0.067, 0.079);
              }
            }
          });
        box(m.red, 0, h + 4, 0, w * 2 + 1, 0.6, d * 2 + 0.9);
        box(m.brass, 0, h + 3.73, d + 0.48, w * 2 + 0.86, 0.079, 0.097);
        const bays = 2 * Math.floor(w / 4) + 1;
        const step = (2 * w) / bays;
        for (let j = 0; j <= bays; j++) {
          const px = j * step - w;
          pillar(m.red, px, h + 2, d + 0.32, 0.206, 0.18, 4.1, 10);
          pillar(m.base, px, h + 0.18, d + 0.32, 0.31, 0.25, 0.36, 8);
          for (let k = 0; k < 3; k++)
            box(
              k === 1 ? m.patina : m.red,
              px,
              h + 3.42 + k * 0.146,
              d + 0.41,
              0.74 + k * 0.38,
              0.161,
              0.73,
            );
          if (j === bays) continue;
          const cx = px + 0.5 * step;
          box(m.red, cx, h + 1.81, d - 0.91, step - 0.13, 3.63, 0.21);
          box(m.glass, cx, h + 2.18, d - 0.78, step - 0.46, 2.09, 0.11);
          for (let k = 1; k < 10; k++)
            box(m.bark, cx + (k / 10 - 0.5) * (step - 0.46), h + 2.18, d - 0.7, 0.067, 2.12, 0.066);
          for (let k = 0; k < 4; k++)
            box(m.red, cx, h + 1.22 + 0.6 * k, d - 0.659, step - 0.31, 0.084, 0.085);
          if (jieyin) {
            box(m.plum, cx, h + 0.574, d - 0.791, step - 0.487, 0.795, 0.127);
            for (let i = -3; i <= 3; i++)
              for (let j = 0; j < 3; j++)
                box(
                  m.worn,
                  cx + (i * (step - 0.71)) / 7,
                  h + 1.52 + j * 0.592,
                  d - 0.603,
                  0.311,
                  0.299,
                  0.061,
                  Math.PI / 4,
                );
          }
          if (f) {
            box(m.red, cx, h + 0.89, d + 0.51, step, 0.13, 0.17);
            for (let k = 1; k < 10; k++)
              box(m.red, px + (step * k) / 10, h + 0.44, d + 0.51, 0.073, 0.89, 0.073);
          }
        }
        eaves(
          w + 1.57,
          d + 1.58,
          h + 4.12,
          f === floors - 1 ? 3.25 : 1.34,
          jieyin ? m.clay : m.silverRoof,
        );
        if (!f && !jieyin) sign(name, h + 3.06, d + 0.84, 1.18);
        if (f && name === '院禪雲臥') sign('向迴皆普', h + 3.06, d + 0.84, 1.18);
      }
    });
    flush('殿阁 · ' + name);
  }
  for (const c of courts) {
    const w = c.left + c.right,
      d = c.halfDepth * 2,
      x = c.x + (c.right - c.left) / 2;
    box(m.rock, x, c.y - 1.05, c.z, w, 2.04, d);
    sheet(m.paving, 1, 1, (u, v) => [x + (u - 0.5) * w, c.y - 0.018, c.z + (0.5 - v) * d], w / 6, d / 6);
    for (const s of [-1, 1]) {
      box(m.slate, c.x + 3.23 * s, c.y, c.z, 0.19, 0.032, d);
      for (let z = -c.halfDepth + 4; z <= c.halfDepth - 4; z += 7) {
        if (c.z === 623 || (s === 1 && Math.abs(z) < 12)) continue;
        const xx = c.x + 4.52 * s;
        pillar(m.base, xx, c.y + 0.69, c.z + z, 0.25, 0.17, 1.4, 8);
        pillar(m.brass, xx, c.y + 1.49, c.z + z, 0.5, 0.29, 0.28, 6);
        pillar(m.ivory, xx, c.y + 1.91, c.z + z, 0.31, 0.31, 0.64, 6);
        pillar(m.slate, xx, c.y + 2.39, c.z + z, 0.57, 0.11, 0.42, 6);
      }
    }
  }
  const east = Math.PI / 2;
  hall(-50.38, -535.26, 973, -east, 9.9, 5.5, '殿引接', 2);
  hall(-29, -537, 973, -east, 11, 6, '殿寶雄大');
  hall(-86, -537, 973, east, 12, 6, '道索頂金');
  mountainCourts(g, m, height, site, eaves, sign);
  hall(-189, -219, 623, -east, 10, 5.4, '舍客', 2);
  hall(-27, 0, -111, 0, 10, 6, '院禪雲臥', 2);
  hall(-49, 0, -106, east, 10, 4.4, '堂禪');
  hall(-5, 0, -106, -east, 10, 4.4, '殿音觀', 2);
  for (const [x, y, z, text] of [
    [-68, -537, 991, '門山'],
    [-206, -219, 639, '坪子太'],
  ]) {
    at(x, y, z, 0, () => {
      for (const s of [-1, 1])
        for (const a of [-1, 1]) {
          pillar(m.red, s * 3.62, 2.46, a * 1.19, 0.27, 0.21, 4.92);
          pillar(m.ivory, s * 3.62, 0.31, a * 1.19, 0.49, 0.34, 0.62);
        }
      box(m.red, 0, 4.62, 0, 8.8, 0.67, 3.05);
      eaves(5.6, 2.71, 4.93, 1.81);
      sign(text, 4.02, 1.78);
    });
    for (const s of [-1, 1])
      site.obstacles.push([x + 3.62 * s - 0.52, z - 1.7, x + 3.62 * s + 0.52, z + 1.7, y + 7]);
  }
  for (const [z, text] of [
    [936, '坡里七'],
    [769, '山一第'],
    [659, '坪子太'],
    [511, '頂金'],
    [359, '頂金'],
  ]) {
    const t = trailStation(z),
      [x, y, zz] = offset(t, z === 769 ? -4.65 : 4.65);
    outcrop(g, m, rng, x, y - 1.84, zz, 2.16, 5.66, 2.03, m.mossrock);
    at(x, y, zz, Math.atan2(t.dx, t.dz) + (z === 769 ? 1.16 : -1.06), () => {
      box(m.basalt, 0, 0.67, 1.63, 2.94, 2.9, 1.25);
      sign(text, 1.59, 2.29, 0.81);
    });
  }
  flush('接引殿 · 山门与路碑');
  // Fractured buttresses knit the viewing decks to the steep east face.
  for (let i = 0; i < 122; i++) {
    const z = -124 + 1.34 * i,
      x = 40.2 + 1.4 * rng();
    const reach = 3 + 5 * rng(),
      depth = 45 + 48 * rng();
    const phase = 6.28 * rng();
    sheet(
      i % 4 ? m.rock : m.scree,
      9,
      33,
      (u, v) => {
        const a = 6.283 * u,
          h = v * depth;
        const r =
          Math.min(1, v * 33) *
          (0.38 + 0.62 * Math.min(1, v * 11)) *
          (0.83 + 0.12 * Math.sin(4 * a + phase) + 0.078 * Math.sin(0.82 * h));
        return [
          x + reach * r * Math.cos(a) + 0.18 * h,
          -0.17 - h - 0.41 * Math.sin(a) ** 2,
          z + r * 3.8 * Math.sin(a) + 0.8 * Math.sin(0.16 * h),
        ];
      },
      4,
      depth / 4,
    );
    for (let k = 0; k < 3; k++) {
      const xx = 42 + 13 * rng();
      outcrop(
        g,
        m,
        rng,
        xx,
        height(xx, z) - 1.1,
        z,
        2 + 3 * rng(),
        Math.min(1.1 + Math.min(6, (xx - 42) * 0.7), 1 - height(xx, z) * 0.6),
        2.1 + rng(),
        k === 1 ? m.mossrock : m.scree,
      );
    }
  }
  flush('摄身崖 · 破碎岩脊与苔痕');
  const previous = site.walkwayHeight;
  site.walkwayHeight = (x, z) => {
    if (z >= 319) {
      const near = nearestPath(x, z, 3);
      if (near) return near.y;
      const court = onCourt(x, z);
      if (court) return court.y;
    }
    return previous(x, z);
  };
  const forest = site.walk,
    short = site.trails[1].walk;
  site.walk = road.concat(forest);
  const west = [
    [0, 0, 31],
    [-8, 0, 21],
    [-16, 0, 16],
    [-21, 0, 8],
    [-22.6, 0, 0],
    [-20, 0, -9],
    [-18.9, 0, -20],
    [-27, 0, -31],
    [-27, 0, -84],
    [-27, 0, -96],
    [-21, 0, -96],
    [-16, 0, -90],
    [27, 0, -90],
    [35, 0, -76],
    [35, 0, -29],
    [45.1, 0, -29],
  ];
  const summit = [
    ['朝拜大道', short[0]],
    ['白象法轮', [0, -8, 81]],
    ['普贤金像', [1, 0, 25]],
    ['莲座', [22, 0, 0]],
    ['华藏寺', [0, 2.4, -43]],
  ];
  const top = [['林间登阶', forest[0]], ['华藏世界', [0, -24, 178]], ...summit, ['摄身崖', 1]];
  const lower = [
    ['接引殿', 998],
    ['索道站前', 972],
    ['七里坡', 933],
    ['林间折返', 898],
    ['杉林', 830],
    ['第一山', 769],
    ['山脊', 706],
    ['太子坪', 623],
    ['林间石径', 548],
    ['山腰', 481],
    ['回头弯', 384],
  ];
  site.trails = [
    {
      name: '接引殿至摄身崖',
      walk: site.walk,
      viewId: 'jieyin',
      stops: [...lower.map(([n, z]) => [n, offset(trailStation(z))]), ...top],
    },
    { name: '朝拜大道至金殿', walk: short, viewId: 'pilgrimage', stops: summit },
    {
      name: '绕像经卧云庵至摄身崖',
      walk: west,
      viewId: 'woyun',
      stops: [
        ['金顶广场', 0],
        ['莲座西侧', west[4]],
        ['银殿旁', west[7]],
        ['卧云庵', west[9]],
        ['后院', west[12]],
        ['摄身崖', 1],
      ],
    },
    { name: '林间登阶至摄身崖', walk: forest, viewId: 'forest', stops: top },
  ];
  const v = site.views;
  v.splice(
    1,
    0,
    {
      id: 'jieyin',
      name: '接引殿',
      eye: [-71, -533.51, 985],
      target: [-50.5, -530.6, 973],
      desc: '从索道站前出发，越过接引殿山门，沿七里坡步行登顶。',
    },
    {
      id: 'qilipo',
      name: '七里坡',
      eye: offset(trailStation(778), 0, 2.1),
      target: offset(trailStation(774), 0, 2.04),
      desc: '冷杉间的青石阶随山势折返，循路寻找第一山刻石。',
    },
    {
      id: 'taiziping',
      name: '太子坪',
      eye: [-203.2, -216.35, 625.39],
      target: [-227, -214.9, 622.35],
      desc: '穿过山门，禅院与客舍相对。过了坪地，山路重新变陡。',
    },
  );
  v.splice(-1, 0, {
    id: 'woyun',
    name: '卧云庵',
    eye: [-27, 3.19, -88],
    target: [-27, 5.1, -111],
    desc: '绕行至金殿后方，银灰屋脊下的两层木廊围合出一座小院。',
  });
  return site;
}
