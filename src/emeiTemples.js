import { TAU, sides } from './emeiGeometry.js';

// Each face is modelled in its own frame. Width and depth below are half spans.
function faces(at, w, d, callback) {
  for (let i = 0; i < 4; i++) {
    at(0, 0, 0, (i * TAU) / 4, () => callback(i % 2 ? d : w, i % 2 ? w : d, i));
  }
}

function roof(g, m, style, width, depth, y, rise, run, lift, top, detailed) {
  const { at, box, oval, sheet, tube, turn } = g;
  const { tile, trim, metal } = style;
  const endRun = top ? run * 0.49 : run;
  faces(at, width, depth, (w, d, side) => {
    const across = side % 2 ? run : endRun,
      inward = side % 2 ? endRun : run;
    // The eaves kick up at the ends. Opposite corner profiles agree exactly.
    const point = (s, t, bias = 0) => [
      s * (w - across * t),
      y + rise * (0.36 * t + 0.64 * t * t) + lift * s ** 6 * (1 - t) ** 2 + bias,
      d - inward * t,
    ];
    const path = (fn, n) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
    const n = Math.round((w * 2) / (detailed ? 0.41 : 0.65));
    const courses = top ? 9 : 5;
    sheet(tile, 36, courses, (u, t) => point(2 * u - 1, t), n / 8, inward / 2.5);
    sheet(m.dark, 20, 5, (u, t) => point(1 - 2 * u, t, -0.42));
    sheet(metal, 24, 1, (u, t) => point(2 * u - 1, 0, (t - 1) * 0.42));
    for (const dy of [-0.4, -0.24, -0.06]) {
      tube(
        dy === -0.24 ? metal : trim,
        path((u) => point(u * 2 - 1, 0, dy), 24),
        0.088,
      );
    }
    // Raised ribs on the exposed roof. Tile ends project past the fascia.
    for (let j = 0; j < n; j++) {
      const s = (2 * j + 1) / n - 1;
      const [x, h, z] = point(s, 0);
      if (detailed && side !== 2) {
        tube(
          metal,
          path((t) => point(s, t, 0.028), top ? 6 : 4),
          0.082,
          5,
        );
        if (!(j % 2)) oval(trim, x, h, z + 0.014, 0.121, 0.118, 0.07, 0, 6, 4);
      } else if (j % 2) {
        box(metal, x, h - 0.026, z, 0.17, 0.16, 0.32);
      }
    }
    const hip = path((t) => point(1, t, 0.19), 14);
    tube(metal, hip, 0.28, 8);
    tube(
      trim,
      path((t) => point(1, t, 0.47), 14),
      0.11,
      6,
    );
    const [x, h, z] = hip[0];
    tube(
      metal,
      [
        [x - 0.35, h, z - 0.35],
        [x, h + 0.2, z],
        [x + 0.42, h + 0.91, z + 0.42],
        [x + 0.46, h + 1.58, z + 0.46],
      ],
      [0.32, 0.29, 0.16, 0.01],
      8,
      3,
    );
    // The small finials and bells are visible in silhouette from the courtyard.
    for (let i = 1; i <= (detailed ? (top ? 6 : 3) : 2); i++) {
      const [fx, fy, fz] = point(1, (i * 0.49) / inward, 0.57);
      oval(metal, fx, fy, fz, 0.17, 0.22, 0.17, 0, 6, 4);
      oval(trim, fx + 0.07, fy + 0.22, fz + 0.07, 0.126, 0.14, 0.126, 0, 6, 4);
    }
    at(x, h - 0.62, z, 0, () => {
      turn(
        m.brass,
        [
          [0.02, -0.9],
          [0.24, -0.82],
          [0.15, -0.69],
          [0.12, -0.5],
          [0.04, -0.42],
          [0.034, 0.1],
        ],
        10,
      );
      box(m.dark, 0, -1.02, 0, 0.09, 0.32, 0.09);
    });
  });
  if (top) {
    const half = width - endRun,
      peak = y + rise;
    box(metal, 0, peak + 0.25, 0, 2 * half + 0.46, 0.94, 0.88);
    box(trim, 0, peak + 0.75, 0, 2 * half + 0.61, 0.18, 1.08);
    for (const s of sides) {
      tube(
        metal,
        [
          [s * (half - 1.3), peak + 0.6, 0],
          [s * half, peak + 1.25, 0],
          [s * (half + 0.19), peak + 2.27, 0],
          [s * (half - 0.29), peak + 2.79, 0],
        ],
        [0.38, 0.69, 0.39, 0.08],
        10,
        4,
      );
      oval(trim, s * (half - 0.6), peak + 1.3, 0, 0.59, 0.74, 0.47, 0);
    }
    at(0, peak + 0.78, 0, 0, () => {
      turn(
        trim,
        [
          [0.83, 0],
          [0.7, 0.3],
          [0.25, 0.56],
          [0.64, 1.08],
          [0.57, 1.4],
          [0.24, 1.76],
          [0.51, 2.28],
          [0.34, 2.67],
          [0, 3.42],
        ],
        16,
      );
    });
  }
}

function bays(g, m, style, label, w, d, y, h, frontCount, sideCount, detailed, upper) {
  const { at, box, oval, pillar, panel } = g;
  const { column, trim, metal, wall } = style;
  const inset = 1.3;
  box(wall, 0, y + h / 2, 0, (w - inset) * 2, h, (d - inset) * 2);
  box(m.dark, 0, y + h - 0.28, 0, w * 2 + 1, 0.56, d * 2 + 1);
  faces(at, w, d, (a, b, side) => {
    const count = side % 2 ? sideCount : frontCount,
      step = (2 * a) / count;
    const lintel = y + h - 1.82;
    box(column, 0, lintel, b, a * 2 + 0.6, 0.55, 0.62);
    box(trim, 0, lintel - 0.28, b, a * 2 + 0.68, 0.088, 0.74);
    box(metal, 0, lintel + 0.84, b + 0.31, a * 2 + 0.6, 0.24, 0.49);
    for (let i = 0; i < count; i++) {
      const x = -a + i * step,
        mid = x + step / 2;
      pillar(column, x, y + (h - 1.7) / 2, b, 0.42, 0.34, h - 1.7, detailed ? 16 : 8);
      pillar(m.brass, x, y + 0.19, b, 0.53, 0.48, 0.38, 10);
      pillar(trim, x, y + 0.52, b, 0.442, 0.442, 0.13, 10);
      if (detailed) pillar(trim, x, lintel - 0.55, b, 0.38, 0.38, 0.13, 10);

      // Bracket blocks, interlocking arms and angled braces beneath each bay.
      for (let k = 0; k < (detailed ? 2 : 1); k++) {
        const bx = x + (k * step) / 2;
        box(trim, bx, lintel + 0.35, b, 0.62, 0.37, 0.68);
        for (let n = 0; n < 3; n++) {
          const bh = lintel + 0.56 + n * 0.31;
          box(n === 1 ? trim : metal, bx, bh, b + n * 0.24, 1.15 + n * 0.35, 0.19, 0.32);
          box(column, bx, bh + 0.16, b + n * 0.23, 0.3, 0.24, 1.18 + n * 0.49);
        }
        for (const s of sides) {
          box(trim, bx + s * 0.56, lintel + 0.85, b + 0.2, 0.84, 0.22, 0.34, s * 0.78);
          if (detailed) box(metal, bx + s * 0.62, lintel - 0.66, b, 1.43, 0.21, 0.27, s * 0.57);
        }
      }
      const z = b - inset + 0.046,
        top = lintel - 0.14;
      const bottom = y + (upper ? 0.8 : 0.12);
      const frontDoor = !upper && side === 0 && Math.abs(mid) < 1.6 * step;
      const ww = step - 0.59,
        wh = top - bottom;
      box(m.ink, mid, bottom + wh / 2, z, ww, wh, 0.12);
      for (const sign of sides) {
        box(metal, mid + (sign * ww) / 2, bottom + wh / 2, z + 0.11, 0.14, wh, 0.16);
        const py = bottom + wh * 0.16;
        box(column, mid + (sign * ww) / 4, py, z + 0.1, ww * 0.48, wh * 0.29, 0.12);
        box(metal, mid + (sign * ww) / 4, py, z + 0.18, ww * 0.4, wh * 0.21, 0.045);
        if (detailed) {
          panel(m.brocade, mid + (sign * ww) / 4, py, z + 0.209, ww * 0.35, wh * 0.178);
          if (side === 0 && frontDoor) {
            box(m.shaded, mid + sign * 0.38, bottom + 1.59, z + 0.22, 0.186, 0.51, 0.087);
            const circle = Array.from({ length: 14 }, (_, j) => [
              mid + sign * 0.378 + 0.126 * Math.cos((TAU * j) / 13),
              bottom + 1.538 + 0.154 * Math.sin((TAU * j) / 13),
              z + 0.317,
            ]);
            g.tube(m.bright, circle, 0.034, 6);
          }
        }
        if (frontDoor) oval(trim, mid + sign * 0.16, bottom + 1.65, z + 0.2, 0.092, 0.11, 0.08);
      }
      if (detailed && side !== 2) {
        for (const f of [0.52, 0.805])
          for (let k = 0; k < 5; k++) {
            const cx = mid + (ww * (k - 2)) / 5,
              span = ww / 5,
              dy = wh * 0.197;
            const pts = [
              [cx - span * 0.5, bottom + f * wh, z + 0.139],
              [cx, bottom + f * wh + dy * 0.5, z + 0.139],
              [cx + span * 0.5, bottom + f * wh, z + 0.139],
              [cx, bottom + f * wh - dy * 0.5, z + 0.139],
              [cx - span * 0.5, bottom + f * wh, z + 0.139],
            ];
            g.tube(m.brass, pts, 0.035, 4);
          }
      }
      const bars = detailed ? 10 : 4;
      for (let j = 1; j < bars; j++) {
        box(
          j * 2 === bars ? trim : metal,
          mid + ww * (j / bars - 0.5),
          bottom + wh * 0.65,
          z + 0.13,
          j * 2 === bars ? 0.13 : 0.054,
          wh * 0.7,
          0.07,
        );
      }
      for (const f of [0.31, 0.4, 0.69, 0.9, 0.99]) {
        box(metal, mid, bottom + wh * f, z + 0.135, ww, 0.066, 0.09);
      }
    }
    if (!side && label) {
      const h = upper ? 2.63 : 1.85,
        w = h * label.length * 0.84;
      const cy = lintel + 0.21;
      box(trim, 0, cy, b + 0.92, w + 0.25, h + 0.25, 0.43);
      panel(m.plaque(label), 0, cy, b + 1.15, w, h);
    }
  });
}

function hall(g, m, style, title, full) {
  const { box } = g;
  box(m.base, 0, 0.22, 0, 38, 0.44, 26);
  box(m.ivory, 0, 0.46, 0, 38.2, 0.16, 26.2);
  bays(g, m, style, title, 17.5, 11.5, 0.54, 7.56, 7, 5, full, false);
  box(style.wall, 0, 9.38, 0, 33.6, 3.32, 21.6);
  roof(g, m, style, 21.5, 15.5, 8.16, 3.1, 5, 1.95, false, full);
  bays(g, m, style, full ? '金顶' : '', 15.8, 9.8, 10.4, 5.97, 7, 5, full, true);
  roof(g, m, style, 19.28, 13.28, 16.41, 7.39, 13.27, 2.48, true, full);
}

function bellTower(g, m, style) {
  const { at, box, pillar, turn, oval } = g;
  box(m.base, 0, 0.31, 0, 13.8, 0.62, 13.8);
  box(m.ivory, 0, 0.65, 0, 13.9, 0.14, 13.9);
  box(m.patina, 0, 6.29, 0, 1.14, 0.74, 11.12);
  pillar(m.patina, 0, 5.74, 0, 0.17, 0.19, 1.48, 10);
  turn(
    m.patina,
    [
      [2.02, 1.41],
      [1.94, 1.82],
      [1.69, 2.05],
      [1.55, 4.52],
      [1.47, 4.74],
      [1.06, 5.18],
      [0.08, 5.36],
    ],
    28,
  );
  for (const [r, y] of [
    [2, 1.57],
    [1.73, 2.13],
    [1.625, 3.42],
    [1.59, 4.16],
  ]) {
    turn(
      m.brass,
      [
        [r - 0.09, y - 0.097],
        [r + 0.028, y - 0.041],
        [r + 0.028, y + 0.048],
        [r - 0.09, y + 0.1],
      ],
      28,
    );
  }
  for (let i = 0; i < 14; i++) {
    at(0, 0, 0, (i * TAU) / 14, () => {
      oval(m.brass, 0, 2.79, 1.67, 0.16, 0.38, 0.072, 0, 7, 5);
    });
  }
  for (let i = 0; i < 4; i++) {
    at(0, 0, 0, (TAU * i) / 4, () => {
      for (const x of [-5.51, -2.16, 2.16]) {
        pillar(m.red, x, 3.53, 5.51, 0.381, 0.297, 5.78, 12);
        pillar(m.base, x, 1, 5.51, 0.51, 0.43, 0.64, 10);
        box(m.brass, x, 5.92, 5.51, 1.99, 0.24, 0.59);
        box(m.dark, x, 6.01, 5.51, 0.36, 0.39, 2.41);
        for (const s of sides) box(m.brass, x + s * 0.71, 5.32, 5.51, 1.62, 0.22, 0.34, s * 0.56);
      }
      for (let k = 0; k < 4; k++) {
        box(m.base, 0, 0.09 * (4 - k), 7.06 + k * 0.34, 4.26, 0.18 * (4 - k), 0.345);
      }
      box(m.red, 0, 5.68, 5.51, 11.84, 0.43, 0.48);
      box(m.dark, 0, 6.36, 5.51, 12.91, 0.42, 0.67);
    });
  }
  box(m.red, 0, 8.66, 0, 10.02, 4.52, 10.02);
  box(m.brass, 0, 9.95, 0, 10.17, 0.28, 10.17);
  roof(g, m, style, 8.16, 8.16, 6.46, 2.41, 3.67, 1.51, false, false);
  roof(g, m, style, 6.77, 6.77, 10.68, 3.92, 6.76, 1.32, true, false);
}

export function temples(g, m) {
  const { at, flush } = g;
  const gold = { tile: m.giltRoof, trim: m.bright, metal: m.gold, wall: m.brass, column: m.shaded };
  const silver = { tile: m.silverRoof, trim: m.brass, metal: m.patina, wall: m.ivory, column: m.red };
  const copper = { tile: m.bronzeRoof, trim: m.brass, metal: m.copper, wall: m.red, column: m.dark };
  at(0, 2.4, -60, 0, () => hall(g, m, gold, '华藏庄严', true));
  flush('华藏寺金殿');
  at(-42, 0, -51, TAU / 4, () => hall(g, m, silver, '大雄宝殿', false), 0.86);
  at(-42, 0, -9, TAU / 4, () => hall(g, m, copper, '弥勒殿', false), 0.79);
  flush('侧殿');
  at(-42, 0, 23, 0, () => bellTower(g, m, silver));
  flush('钟楼');
}
