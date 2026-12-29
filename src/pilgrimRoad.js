import { levelAt } from './terrain.js';
import * as T from 'three';
import { trailStation, stationAt, offset, onCourt } from './mountainPath.js';
import { TAU, sides } from './emeiGeometry.js';
import { noise } from './height.js';

export function weathered(m, rng) {
  // Independent stone colour and heights, including wet cracks and lichen.
  const n = 512,
    color = new Uint8Array(4 * n * n),
    bump = new Uint8Array(color.length);
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++, k += 4) {
      const u = i / n,
        v = j / n;
      const field = (scale, seed) => noise(scale * u + seed, scale * v);
      const broad = field(4, 82) * 0.57 + field(9, 18) * 0.25 + field(21, 93) * 0.18;
      const grain = field(52, 17) * 0.61 + field(104, 21) * 0.27 + rng() * 0.23;
      const damp = field(7, 41) + grain * 0.38;
      const crack = Math.max(0, 1 - Math.abs(field(3, 51) + field(14, 74) * 0.23 + 0.068 * grain) * 32);
      const lichen = Math.max(0, damp - 0.38);
      const value = 172 + 35 * broad + 32 * grain - 70 * crack - 29 * lichen;
      color[k] = value - 34 * lichen;
      color[k + 1] = value + 18 * lichen;
      color[k + 2] = value - 52 * lichen;
      color[k + 3] = 255;
      bump[k] = bump[k + 1] = bump[k + 2] = Math.max(0, 128 + 36 * broad + 30 * grain - 62 * crack);
      bump[k + 3] = 255;
    }
  const tex = (data) => {
    const map = new T.DataTexture(data, n, n);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.generateMipmaps = map.needsUpdate = true;
    map.anisotropy = 4;
    return map;
  };
  const map = tex(color),
    bumpMap = tex(bump);
  const stone = (name, color, r = 0.11) =>
    new T.MeshStandardMaterial({
      name,
      color,
      roughness: 0.91,
      map,
      bumpMap,
      bumpScale: r,
      side: T.DoubleSide,
    });
  m.scree = stone('黑灰岩 · 风化面', 0x706358);
  m.rock = stone('层理 · 断口', 0x918273, 0.17);
  m.mossrock = stone('苔痕 · 背阴面', 0x566044, 0.19);
  m.basalt = stone('石径 · 旧踏面', 0x89857a, 0.056);
  m.quartz = stone('石径 · 磨光边', 0xb3ac98, 0.038);
  m.bark = stone('杉木 · 树皮', 0x513827, 0.13);
  m.leaves = stone('林下 · 杜鹃叶', 0x45552d, 0.053);
  m.fern = stone('崖松 · 苔丛', 0x384a2c, 0.06);
}

// A kilometre of connected masonry. Tread edges come from the same
// perpendicular frames as the walking polyline instead of independent boxes.
export function pilgrimRoad(g, m, rng) {
  const { sheet, tube, pillar, box, flush } = g;
  const walk = [];
  const ranges = [
    [319, 330],
    [330, 601],
    [601, 646],
    [646, 948],
    [948, 998],
  ];
  for (const [a, b] of ranges) {
    const p = trailStation(a),
      q = trailStation(b);
    const steps = Math.ceil(Math.abs(p.y - q.y) / 0.162);
    const n = steps || Math.ceil((q.run - p.run) / 0.81);
    const width = steps ? 2.4 : 2.91;
    let last = p;
    for (let i = 1; i <= n; i++) {
      const end = stationAt(p.run + ((q.run - p.run) * i) / n);
      const y = (end.y + last.y) / 2;
      const riser = Math.abs(last.y - end.y);
      const point = (pos, d, h = y) => {
        const r = offset(pos, d);
        return [r[0], h, r[2]];
      };
      const material = rng() > 0.92 ? m.quartz : m.basalt;
      sheet(
        material,
        2,
        1,
        (u, v) => point(v ? last : end, width * (u * 2 - 1)),
        1.67,
        (end.run - last.run) / 2.8,
      );
      sheet(
        m.scree,
        2,
        1,
        (u, v) => point(end, width * (u * 2 - 1), y - (1 - v) * (riser + 0.047)),
        1.5,
        0.17,
      );
      for (const s of sides) {
        sheet(
          m.rock,
          1,
          1,
          (u, v) => point((s > 0 ? u : 1 - u) ? last : end, width * s, y - 2.21 * (1 - v)),
          0.35,
          0.94,
        );
      }
      if (steps) {
        const joint = ((i % 3) - 1) * 0.79;
        sheet(m.scree, 1, 1, (u, v) => point(v ? last : end, joint + 0.016 * u, y + 0.009));
        if (i % 4 === 0)
          sheet(m.quartz, 1, 1, (u, v) => {
            const x = width * (u * 2 - 1);
            return point(v ? end : last, x, y + 0.011).map((c, k) =>
              k === 1 ? c : c * 0.064 + 0.936 * point(last, x)[k],
            );
          });
      }
      if (i % 3 === 0 || i === n || i === 1) walk.push(offset(end));
      last = end;
    }
    if (steps || a === 319) {
      const count = Math.ceil((q.run - p.run) / 3.35);
      for (const s of sides) {
        for (let j = 0; j <= count; j++) {
          const d = p.run + ((q.run - p.run) * j) / count;
          const t = stationAt(d),
            [x, y, z] = offset(t, s * (width - 0.16));
          pillar(m.basalt, x, y + 0.425, z, 0.126, 0.11, 1.29, 6);
          pillar(m.quartz, x, y + 1.098, z, 0.153, 0.111, 0.13, 6);
          if (j === count) continue;
          const rail = (h) =>
            Array.from({ length: 4 }, (_, k) =>
              offset(stationAt(d + (((q.run - p.run) / count) * k) / 3), s * (width - 0.16), h),
            );
          tube(m.bark, rail(1.007), 0.071, 6);
          tube(m.dark, rail(0.482), 0.039, 5);
          if (j % 24 === 6) {
            tube(
              m.red,
              [
                [x, y + 1.096, z],
                [x + s * 0.13, y + 0.82, z + 0.12],
                [x + s * 0.07, y + 0.51, z + 0.27],
              ],
              [0.044, 0.038, 0.014],
              5,
            );
          }
        }
      }
    }
    flush('山路 ' + a + ' · 石阶与扶手');
  }
  return walk.reverse();
}

// Rough-faced split stones, with caps displaced independently of the walls.
export function outcrop(g, m, rng, x, y, z, rx, h, rz, mat = m.rock, angle = 0) {
  const sides = 7;
  g.at(x, y, z, angle, () => {
    const ring = Array.from({ length: sides }, (_, i) => {
      const a = (i * TAU) / sides + 0.14 * rng();
      const r = 0.81 + 0.24 * rng();
      return [Math.sin(a) * rx * r, h * (0.78 + 0.26 * rng()), Math.cos(a) * rz * r];
    });
    g.sheet(
      mat,
      sides,
      4,
      (u, v, i, j) => {
        const [dx, dy, dz] = ring[i % sides];
        const r = [0.87, 1, 0.957, 0.76, 0.003][j];
        return [r * dx + rx * 0.085 * v, dy * [-0.22, 0.29, 0.75, 0.93, 1][j], r * dz - rz * 0.14 * v];
      },
      Math.min(7, rx * 0.94),
      Math.min(5, h * 0.32),
    );
  });
}

function foliage(g, m, rng, x, y, z, s) {
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8 + rng() * 0.49,
      r = s * (0.55 + 0.58 * rng()),
      h = s * (0.61 + 0.81 * rng());
    const dx = Math.sin(a),
      dz = Math.cos(a);
    g.sheet(i % 3 ? m.fern : m.leaves, 2, 3, (u, v) => {
      const w = 0.17 * s * (u * 2 - 1) * Math.sin(v * 3.09);
      return [
        x + dx * r * v + dz * w,
        y + h * v * (1.66 - v) - Math.abs(w) * 0.31,
        z + dz * r * v - dx * w,
      ];
    });
  }
}

export function trailPlanting(g, m, rng, height) {
  // Small groves, asymmetric boulders, rhododendron and leaf fans.
  for (let i = 0; i < 810; i++) {
    const t = stationAt(6 + rng() * 1363);
    const sign = i % 2 === 0 ? 1 : -1;
    const [x, , z] = offset(t, sign * (4.74 + 10 * rng() ** 2));
    if (onCourt(x, z, 5) || z < 326) continue;
    const y = levelAt(x, z, height, true);
    const scale = 0.46 + 1.91 * rng();
    if (i % 4 === 0)
      outcrop(
        g,
        m,
        rng,
        x,
        y - 0.4,
        z,
        scale,
        scale * 1.35,
        scale * 0.69,
        rng() < 0.5 ? m.mossrock : m.scree,
      );
    else if (i % 3 === 0) foliage(g, m, rng, x, y - 0.11, z, scale * 0.72);
    else {
      const h = 6.4 + 8.9 * rng();
      g.pillar(m.bark, x, y + h * 0.4 - 0.3, z, 0.14 + h * 0.009, 0.058, h * 0.91, 7);
      for (let j = 0; j < 5; j++) {
        const d = h * (0.28 + 0.127 * j),
          w = h * (0.174 - 0.019 * j),
          a = TAU * rng();
        g.at(x, y + d, z, a, () => {
          g.sheet(j % 2 ? m.fern : m.leaves, 9, 2, (u, v, k) => {
            const t = TAU * u,
              r = w * (1 - v) * (0.71 + 0.34 * Math.sin(t * 4 + 3));
            return [Math.sin(t) * r, v * h * 0.216 + 0.34 * Math.cos(5 * t), Math.cos(t) * r];
          });
        });
      }
    }
    if (i % 204 === 0) g.flush('七里坡 · 杉林石径');
  }
  g.flush('七里坡 · 林下植被');
}
