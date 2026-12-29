import { nearestPath, onCourt, trailStation } from './mountainPath.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { levelAt } from './terrain.js';
import { seedRandom, smooth, noise } from './height.js';

// Branches are drawn once onto transparent cards. No photographic cutouts.
function needles(pine, random) {
  const image = document.createElement('canvas');
  image.width = 512;
  image.height = 768;
  const ctx = image.getContext('2d');
  ctx.translate(256, 768);
  ctx.scale(pine ? 0.85 : 0.57, pine ? 0.97 : 0.92);
  ctx.translate(-256, -768);
  function line(x, y, X, Y, width, c) {
    ctx.strokeStyle = c;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  }
  function tuft(x, y, r, light) {
    ctx.fillStyle = light ? '#f0f2c7' : '#aaaf98';
    ctx.beginPath();
    for (let q = 0; q < 13; q++) {
      const a = (6.283 * q) / 13,
        v = (0.55 + 0.65 * random()) * r;
      ctx.lineTo(x + v * Math.cos(a), y + v * 0.76 * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
  }
  line(256, 768, 256, 60, 8, '#595349');
  if (pine) {
    for (let j = 0; j < 83; j++) {
      const sign = j % 2 ? 1 : -1,
        y = 640 - 7.42 * j,
        width = (0.42 + 0.56 * random()) * (18 + y * 0.356);
      const end = y + width * (random() * 0.23 - 0.075);
      line(256, y, 256 + sign * width, end, 3, '#635c4f');
      for (let b = 0; b < 26; b++) {
        const p = b / 26,
          x = 256 + p * width * sign,
          Y = y + p * (end - y);
        const run = sign * (0.9 - p * 0.38) * width * 0.35 * random();
        const rise = (random() - 0.73) * width * 0.32 - 8;
        line(x, Y, x + run, Y + rise, 2, '#989884');
        for (let k = 0; k < 7; k++)
          tuft(x + (run * k) / 7, Y + (rise * k) / 7, (3 + random() * 8) * (0.48 + y / 960), b > 14);
      }
    }
  } else {
    function branch(x, y, angle, len, r) {
      const X = x + Math.sin(angle) * len,
        Y = y - Math.cos(angle) * len;
      line(x, y, X, Y, r * 1.18, '#605749');
      if (r <= 1) {
        for (let q = 0; q < 13; q++)
          tuft(
            X + (random() - 0.5) * 54,
            Y + (random() - 0.5) * 40,
            5 + random() * 10,
            Y < 410 && q > 9,
          );
        return;
      }
      for (let k = -1; k < 2; k++)
        branch(X, Y, angle + k * 0.53 + random() * 0.48 - 0.24, len * (0.55 + 0.26 * random()), r - 1);
    }
    for (let i = 0; i < 7; i++)
      branch(256, 630 - i * 31, (random() - 0.5) * 1.75, 101 + random() * 26, 5);
  }
  const tex = new T.CanvasTexture(image);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function prototype(pine) {
  const planes = [];
  for (let i = 0; i < 3; i++) {
    const geo = new T.PlaneGeometry(pine ? 0.82 : 1.25, 1)
      .translate(0, 0.5, 0)
      .rotateY((i * 2 * Math.PI) / 3);
    for (let j = 0; j < 4; j++) geo.attributes.normal.setXYZ(j, 0, 0.98, 0.16);
    planes.push(geo);
  }
  return mergeGeometries(planes);
}
export function addFlora(scene, height, emei) {
  const random = seedRandom(248132),
    matrix = new T.Matrix4(),
    v = new T.Vector3();
  const pine = new T.MeshLambertMaterial({
    map: needles(true, random),
    side: T.DoubleSide,
    alphaTest: 0.42,
  });
  const fir = new T.MeshLambertMaterial({
    map: needles(false, random),
    side: T.DoubleSide,
    alphaTest: 0.43,
  });
  // Two-sided foliage is lit by the canopy normal on both faces.
  for (const material of [pine, fir])
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n normal=normalize(mat3(viewMatrix)*vec3(.12,1.,.16));',
      );
    };
  const shapes = [
    prototype(true),
    prototype(false),
    new T.IcosahedronGeometry(1, 1),
    new T.IcosahedronGeometry(1, 0),
  ];
  const rock = new T.MeshStandardMaterial({ roughness: 0.93, flatShading: true });
  const materials = [pine, fir, rock, rock];
  const piles = new Map();
  const add = (type, x, y, z, w, h, d, color) => {
    const key = [type, Math.floor(x / 600), Math.floor(z / 600)].join('.');
    if (!piles.has(key)) piles.set(key, { type, items: [] });
    matrix.makeRotationY(6.283 * random());
    if (type > 1) matrix.multiply(new T.Matrix4().makeRotationX((random() - 0.5) * 0.4));
    matrix.scale(v.set(w, h, d));
    matrix.setPosition(x, y, z);
    piles.get(key).items.push([matrix.clone(), color]);
  };
  const mask = (x, z) =>
    emei
      ? (z > 305 && (onCourt(x, z, 7) || nearestPath(x, z, 9))) ||
        (x > -96 && x < -51 && z > -86 && z < 41) ||
        (x > -67 && x < 49 && z > -133 && z < 47) ||
        (Math.abs(x) < 15 && z > 35 && z < 209) ||
        (z >= 205 && z < 333 && Math.abs(x + 14 * smooth(214, 264, z) - 28 * smooth(264, 321, z)) < 14)
      : (x > 710 && x < 889 && z > -2245 && z < -2170) ||
        (x > -740 && x < 100 && z < -1900 && z > -3630);
  // Mountain forests give way to gravelly alpine tundra above the local tree line.
  for (let i = 0; i < (emei ? 44000 : 10800); i++) {
    const a = random() * Math.PI * 2,
      r = (emei ? 55 : 2700) + Math.pow(random(), emei ? 1.62 : 1) * 3400;
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (mask(x, z)) continue;
    const y = height(x, z);
    if (!emei && y > -405 + noise(x / 250, z / 250) * 55) continue;
    if (emei && y < -1200) continue;
    const slope = Math.hypot(height(x + 3, z) - y, height(x, z + 3) - y);
    if (slope > 3.5 || noise(x / 74, z / 74) < -0.65) continue;
    const cone = random() < (emei ? 0.69 : 0.88);
    const size = (emei ? 7 : 10) * (1 + random() * 0.97) * (r < 130 ? 0.72 : 1);
    const c = new T.Color().setHSL(
      0.212 + random() * 0.069,
      0.18 + random() * 0.17,
      0.22 + random() * 0.12,
      T.SRGBColorSpace,
    );
    add(+!cone, x, levelAt(x, z, height, emei) - size * 0.16, z, size, size, size, c);
  }
  for (let i = 0; i < (emei ? 8300 : 17500); i++) {
    const rad = random(),
      a = random() * 6.283;
    let x, z;
    if (emei) {
      x = Math.cos(a) * rad * 295;
      z = Math.sin(a) * rad * 295;
    } else if (i % 4 === 0) {
      x = 755 + Math.cos(a) * rad * 230;
      z = -2220 + Math.sin(a) * rad * 230;
    } else {
      x = Math.cos(a) * (1390 + rad * 1440);
      z = Math.sin(a) * (1810 + rad * 1280);
    }
    if (mask(x, z)) continue;
    const y = height(x, z);
    if (
      !emei &&
      (y < 2 || z < -1970 || Math.abs(height(x + 6, z) - y) + Math.abs(height(x, z + 6) - y) > 3.8)
    )
      continue;
    const stone = emei ? x > 41 || random() > 0.66 : y > 195 || random() > 0.17;
    if (!stone && emei && (x > 42 || z > 135)) continue;
    const scale = (0.36 + random() ** 3 * 2.7) * (emei ? 1 : 1.27);
    const c = stone
      ? new T.Color().setHSL(
          0.06 + random() * 0.055,
          0.07 + random() * 0.087,
          0.27 + random() * 0.22,
          T.SRGBColorSpace,
        )
      : new T.Color().setHSL(0.16 + random() * 0.09, 0.34, 0.12 + random() * 0.18, T.SRGBColorSpace);
    if (!stone && emei) add(1, x, y - scale * 0.63, z, scale * 1.8, scale * 1.86, scale * 1.8, c);
    else
      add(
        stone ? 2 : 3,
        x,
        levelAt(x, z, height, emei) - scale * 0.31,
        z,
        scale,
        scale * (0.45 + random() * 0.81),
        scale * 0.81,
        c,
      );
  }
  // Close fir belt. Keep roots on the same triangles as the flight camera.
  if (emei)
    for (let i = 0; i < 4200; i++) {
      const z = 316 + random() * 684,
        p = trailStation(z);
      const x = p.x + (i % 2 ? -1 : 1) * (8.5 + random() ** 0.75 * 116);
      if (mask(x, z)) continue;
      const h = levelAt(x, z, height, true),
        slope = Math.abs(height(x + 2, z) - height(x - 2, z));
      if (slope > 11) continue;
      const size = (5.1 + 10.7 * random()) * (z < 470 ? 0.85 : 1);
      const tint = new T.Color().setHSL(
        0.216 + 0.084 * random(),
        0.244 + 0.19 * random(),
        0.229 + 0.19 * random(),
        T.SRGBColorSpace,
      );
      add(0, x, h - 1.24, z, size * 0.91, size, size * 0.87, tint);
    }
  if (emei) {
    // Continuous evergreen canopy behind the two forest courtyards.
    for (const [cx, cz] of [
      [-202, 620],
      [-56, 966],
    ]) {
      for (let i = 0; i < 2350; i++) {
        const x = cx + random() * 224 - 112,
          z = cz + random() * 192 - 116;
        if (mask(x, z)) continue;
        const y = levelAt(x, z, height, true),
          size = 6.7 + random() * 12.6;
        const tint = new T.Color().setHSL(
          0.206 + 0.072 * random(),
          0.246 + 0.25 * random(),
          0.213 + 0.226 * random(),
          T.SRGBColorSpace,
        );
        add(i % 9 === 0 ? 1 : 0, x, y - size * 0.162, z, size * 0.86, size, size * 0.86, tint);
      }
    }
  }
  for (const [key, { type, items }] of piles) {
    const mesh = new T.InstancedMesh(shapes[type], materials[type], items.length);
    mesh.name = '坡地 ' + key;
    mesh.userData.flora = true;
    items.forEach(([mat, c], i) => {
      mesh.setMatrixAt(i, mat);
      mesh.setColorAt(i, c);
    });
    mesh.computeBoundingSphere();
    mesh.receiveShadow = true;
    mesh.castShadow = type > 1 || emei;
    scene.add(mesh);
  }
  return (winter) => {
    const tone = winter ? 0.64 : 0;
    for (const m of materials) m.color.setScalar(1 + tone);
  };
}
