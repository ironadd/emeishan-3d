import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { createHeight, seedRandom } from '../src/height.js';
import { buildLandmarks } from '../src/landmarks.js';
import { buildTerrain } from '../src/terrain.js';
import { navigation } from '../src/navigation.js';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const isEmei = JSON.parse(read('package.json')).name === 'emeishan-3d';
const dem = read('public/terrain.bin');
const data = dem.buffer.slice(dem.byteOffset, dem.byteOffset + dem.length);
const { height, raw } = createHeight(data);
const scene = new T.Scene(),
  season = { value: 0 };
const site = buildLandmarks({
  scene,
  height,
  random: seedRandom(isEmei ? 3077 : 2189),
  sunDir: new T.Vector3(0, 1, 0),
  skyColor: new T.Color(),
  season,
});
const nav = navigation({ ...site, height, isEmei });
test('Terrain dimensions, vertical datum and truncated file handling', () => {
  assert.equal(dem.length, 1537 * 1537 * 2);
  assert.throws(() => createHeight(data.slice(2)));
  assert.ok(Math.abs(raw(0, 0)) < 60);
  assert.ok(isEmei ? height(0, 0) < 0.01 : height(0, 0) < -1);
});

test('Each of the six stops has a distinct view and can be reached from all other stops', () => {
  assert.equal(new Set(site.views.map((v) => v.id)).size, 6);
  const p = new T.Vector3(),
    prev = p.clone();
  let maxStep = 0;
  for (const aspect of [16 / 9, 9 / 20]) {
    const points = site.views.map((v) => {
      const camera = new T.Vector3(...v.eye),
        aim = new T.Vector3(...v.target);
      assert.ok(camera.distanceTo(aim) > 2);
      if (aspect < 0.95 && !['terrace', 'waterfall', 'lakeside'].includes(v.id)) {
        camera
          .sub(aim)
          .multiplyScalar(Math.min(1.65, (0.95 / aspect) ** 0.73))
          .add(aim);
      }
      if (aspect > 1)
        assert.ok(camera.y + 0.03 >= nav.clearance(camera.x, camera.z), v.name + ' is obstructed');
      return nav.raise(camera);
    });
    for (const from of points)
      for (const to of points) {
        if (from === to) continue;
        const glide = nav.fly(from, to);
        assert.ok(glide(0, p).distanceTo(from) < 0.001);
        for (let k = 0; k <= 500; k++) {
          prev.copy(p);
          glide(k / 500, p);
          assert.ok(p.y >= nav.clearance(p.x, p.z));
          maxStep = Math.max(maxStep, p.distanceTo(prev) / Math.max(25, from.distanceTo(to)));
        }
        assert.ok(p.distanceTo(to) < 0.001);
      }
  }
  console.info('60 routes, peak relative step', maxStep.toFixed(5));
  assert.ok(maxStep < 0.05);
});

test('Walking route clears the ground and all known obstacles at 5 cm intervals', () => {
  let minimum = Infinity;
  assert.ok(nav.length > 100);
  for (let n = 0; n <= Math.ceil(nav.length * 20); n++) {
    const { x, y, z } = nav.footing(n / 20);
    minimum = Math.min(minimum, y + 1.68 - nav.clearance(x, z));
    assert.ok(y + 1.68 > height(x, z) + 0.68, 'eye below ground');
  }
  console.info('Walk', nav.length.toFixed(2), 'm. Margin', minimum.toFixed(3), 'm');
  assert.ok(minimum >= -0.001);
});

test('All mesh attributes and triangle indices are valid', () => {
  const stats = buildTerrain({
    scene,
    height,
    raw,
    isEmei,
    stone: new T.Texture(),
    season,
    shade: new T.Texture(),
    lightMask: { value: new T.Vector3(1, 0, 0) },
  });
  assert.ok(stats.triangles >= 500000);
  let total = 0;
  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const { attributes, index } = obj.geometry;
    for (const item of Object.values(attributes)) {
      if (!item.array.every(Number.isFinite)) assert.fail(obj.name + ' has non-finite geometry');
    }
    if (index) {
      const len = attributes.position.count;
      if (!index.array.every((k) => k < len)) assert.fail(obj.name + ' index out of bounds');
    }
    const n = index?.count ?? attributes.position.count;
    assert.equal(n % 3, 0);
    total += (n / 3) * (obj.isInstancedMesh ? obj.count : 1);
  });
  console.info('Terrain and landmarks', total, 'triangles');
  assert.ok(total > stats.triangles);
});
