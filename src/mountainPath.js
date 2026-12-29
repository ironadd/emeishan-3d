// One centreline drives the terrain cut, switchbacks, stair masonry, rails,
// camera stops and tree exclusions. Distances belong to this compressed model.
export const upperY = -18 - 17 * 0.365 - 19 * 0.343 - 37 * 0.331 - 40 * 0.266;
const turns = [
  [319, 13.901],
  [330, 13.901],
  [384, -131],
  [419, -103],
  [481, -219],
  [548, -115],
  [601, -206],
  [646, -206],
  [706, -105],
  [769, -238],
  [830, -85],
  [898, -212],
  [948, -68],
  [998, -68],
];
const { abs, min, max, hypot, floor } = Math;
function fade(u) {
  u = max(0, min(1, u));
  return u * u * (3 - 2 * u);
}
const samples = [];
let run = 0;
for (let z = 319, i = 0; z <= 998; z += 0.25) {
  if (z > turns[i + 1][0]) i++;
  const [a, x0] = turns[i],
    [b, x1] = turns[i + 1];
  // Cubic Hermite tangents soften the turns on the stair landings.
  const x = x0 + (x1 - x0) * fade((z - a) / (b - a));
  if (samples.length) run += hypot(x - samples.at(-1).x, 0.25);
  samples.push({ x, z, run, y: 0, dx: 0, dz: 1 });
}
const byZ = (z) => samples[max(0, min(samples.length - 1, Math.round((z - 319) * 4)))];
const levels = [
  [319, upperY],
  [330, upperY],
  [601, -219],
  [646, -219],
  [948, -537],
  [998, -537],
];
for (let i = 0, k = 0; i < samples.length; i++) {
  const p = samples[i];
  if (p.z > levels[k + 1][0]) k++;
  const [a, h1] = levels[k],
    [b, h2] = levels[k + 1];
  const f = (p.run - byZ(a).run) / (byZ(b).run - byZ(a).run);
  p.y = h1 + (h2 - h1) * f;
  const lo = samples[max(0, i - 1)],
    hi = samples[min(i + 1, samples.length - 1)];
  const l = hypot(hi.x - lo.x, hi.z - lo.z);
  p.dx = (hi.x - lo.x) / l;
  p.dz = (hi.z - lo.z) / l;
}
export function trailStation(z) {
  return { ...byZ(z) };
}
export function stationAt(d) {
  let lo = 0,
    hi = samples.length - 1;
  while (hi - lo > 1) {
    const i = (lo + hi) >> 1;
    if (samples[i].run < d) lo = i;
    else hi = i;
  }
  const a = samples[lo],
    b = samples[hi],
    t = (d - a.run) / (b.run - a.run);
  return {
    x: a.x + t * (b.x - a.x),
    y: a.y + t * (b.y - a.y),
    z: a.z + t * (b.z - a.z),
    dx: a.dx + t * (b.dx - a.dx),
    dz: a.dz + t * (b.dz - a.dz),
    run: d,
  };
}
export function offset(p, side = 0, lift = 0) {
  return [p.x + side * p.dz, p.y + lift, p.z - side * p.dx];
}
export const courts = [
  { x: -206, z: 623, y: -219, left: 27, right: 31, halfDepth: 19 },
  { x: -68, z: 973, y: -537, left: 32, right: 58, halfDepth: 22 },
];
export function onCourt(x, z, extra = 0) {
  for (const c of courts) {
    if (abs(z - c.z) <= c.halfDepth + extra && x >= c.x - c.left - extra && x <= c.x + c.right + extra)
      return c;
  }
  return null;
}
export function nearestPath(x, z, reach = 7) {
  if (z < 319 - reach || z > 998 + reach || x < -238 - reach || x > 14 + reach) return null;
  const j = floor(4 * (z - 319));
  if (abs(byZ(z).x - x) > reach * 5.8 + 1) return null;
  let best = reach * reach,
    chosen = null;
  for (let i = max(0, j - 4 * reach); i < min(samples.length - 1, j + 4 * reach + 2); i++) {
    const a = samples[i],
      b = samples[i + 1];
    const A = x - a.x,
      B = z - a.z,
      vx = b.x - a.x;
    const f = min(1, max(0, (A * vx + B * 0.25) / (vx * vx + 0.0625)));
    const dist = (A - vx * f) ** 2 + (B - 0.25 * f) ** 2;
    if (dist < best) {
      best = dist;
      chosen = { y: a.y + (b.y - a.y) * f, distance: Math.sqrt(best), z: a.z + f * 0.25 };
    }
  }
  return chosen;
}
export function trailBase(x, z, raw, detail) {
  if (z < 204 || z > 1140 || x < -548 || x > 302) return raw;
  const c = byZ(z);
  const away = abs(x - c.x);
  const end = fade((z - 204) / 126) * (1 - fade((z - 999) / 137));
  const protect = 1 - (1 - fade((abs(x) - 30) / 40)) * (1 - fade((z - 319) / 15));
  const weight = protect * end * (1 - fade((away - 42) / 230));
  // Average the bearing of adjacent traverses to suppress abrupt banks
  // near a hairpin. Tread and retaining-wall heights are kept independent.
  const xAxis = (2 * c.x + byZ(z - 20).x + byZ(z + 20).x + byZ(z - 39).x + byZ(z + 39).x) / 6;
  const ridge =
    c.y - 0.91 - (x - xAxis) * 0.23 + 1.35 * detail - 0.23 * Math.max(0, abs(x - xAxis) - 48);
  let y = raw + (ridge - raw) * weight;
  for (const court of courts) {
    const dist = hypot(
      max(0, abs(z - court.z) - court.halfDepth),
      max(0, x - court.x - court.right, court.x - court.left - x),
    );
    y += (court.y - 0.48 - y) * (1 - fade((dist - 2) / 34));
  }
  if (z >= 314 && z <= 1006) {
    const near = nearestPath(x, z, 18);
    if (near) {
      const d = near.distance;
      // The tread deck sits above the triangulated ground even on tile seams.
      const bed = near.y - 0.71 - 0.55 * fade((d - 1) / 3);
      y += (bed - y) * (1 - fade((d - 5) / 12)) * fade((z - 314) / 5);
    }
  }
  return y;
}
