import * as T from 'three';

// Relief is drawn from geometric motifs into a height field. A shallow baked
// shadow and a bump texture preserve fine chased details at walking distance.
export function embossed(name, motif, gold) {
  if (typeof document === 'undefined') return gold;
  const w = motif === 'frieze' ? 1024 : 512,
    h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.fillStyle = '#707070';
  c.fillRect(0, 0, w, h);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const path = (str, weight = 3, fill = false) => {
    const seg = str.split(' ');
    c.beginPath();
    while (seg.length) {
      const cmd = seg.shift(),
        n = () => Number(seg.shift());
      if (cmd === 'M') c.moveTo(n(), n());
      if (cmd === 'L') c.lineTo(n(), n());
      if (cmd === 'Q') c.quadraticCurveTo(n(), n(), n(), n());
      if (cmd === 'C') c.bezierCurveTo(n(), n(), n(), n(), n(), n());
      if (cmd === 'Z') c.closePath();
    }
    c.strokeStyle = '#474747';
    c.lineWidth = weight + 3;
    c.stroke();
    if (fill) {
      c.fillStyle = '#aeaeae';
      c.fill();
    }
    c.strokeStyle = '#e5e5e5';
    c.lineWidth = weight;
    c.stroke();
  };
  function curl(x, y, scale, theta) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(theta);
    path('M -52 37 Q -7 35 -25 10 C -59 -31 22 -49 24 -9 C 26 11 -9 15 -8 0 Q -7 -8 2 -6', 3);
    path('M -61 46 Q -3 47 -13 15 Q 3 30 26 10 Q 42 -2 29 -20', 2);
    c.restore();
  }
  function window(x, y, size = 1) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    path('M -50 134 Q -68 -73 0 -139 Q 68 -73 50 134', 2.3);
    path('M -46 134 Q -57 -69 0 -122 Q 57 -69 46 134', 1.6);
    c.restore();
  }
  function disciple(x, y, size, direction) {
    c.save();
    c.translate(x, y);
    c.scale(direction * size, size);
    path(
      'M -18 -49 Q -4 -67 13 -49 Q 35 -41 24 -2 L 29 46 L 44 104 Q 2 123 -45 106 L -21 63 Q -43 56 -32 1 Q -38 -39 -18 -49 Z',
      3,
      true,
    );
    path(
      'M -16 -43 Q -41 -8 -12 17 L 17 1 Q 2 36 -27 35 M 10 -42 L 2 -2 L 21 42 Q -10 55 -28 43 M -18 104 Q 5 51 13 45 M 10 93 Q -2 87 16 54',
      2,
    );
    path('M -14 -84 C -8 -98 18 -98 19 -77 L 17 -60 Q 7 -43 -7 -57 Q -17 -69 -14 -84 Z', 2.3, true);
    path('M -6 -72 L 0 -71 M 8 -72 L 13 -74 M 5 -63 L 9 -64 M -15 -83 Q 0 -88 17 -83', 1.5);
    c.restore();
  }
  if (motif === 'clouds') {
    for (let j = -1; j < 6; j++)
      for (let i = -1; i < 5; i++) {
        curl(i * 128 + (j % 2) * 64, 102 * j, 1.75, 0.083);
      }
  } else if (motif === 'frieze') {
    for (let j = 0; j < 5; j++) for (const y of [74, 453]) curl(j * 208 + 76, y, 1.14, 0.17);
    for (let k = 0; k < 9; k++) {
      const a = (k - 4) * 0.04;
      const x = 111 + k * 100,
        size = k === 4 ? 1.63 : 1.03 + 0.14 * Math.sin(k * 4);
      const y = 268 + 51 * Math.sin(k * 2.3);
      if (k === 4) window(x, y, 1.44);
      disciple(x, y, size, a > 0 ? -1 : 1);
    }
    path('M 19 449 Q 218 389 423 418 Q 788 453 1001 410', 3);
    for (let j = 0; j < 8; j++) curl(j * 121 + 89, 141 + 31 * Math.sin(j), 0.68, -0.42);
  } else {
    for (let k = 0; k < 12; k++) {
      c.save();
      c.translate(256, 263);
      c.rotate((k * Math.PI) / 6);
      path('M 0 0 Q 2 -34 30 -76 Q 12 -126 0 -129 Q -19 -91 -30 -76 Q 0 -25 0 0', 3, true);
      curl(0, -151, 0.587, 0);
      c.restore();
    }
    for (const x of [37, 475])
      for (let j = 0; j < 15; j++) {
        c.save();
        c.translate(x, 16 + 32 * j);
        path('M -14 -16 L -14 13 L 11 13 L 11 -8 L -4 -8 L -4 4 L 2 4', 2);
        c.restore();
      }
    for (let j = 0; j < 6; j++) for (const y of [49, 467]) curl(j * 72 + 76, y, 0.61, 0);
  }
  const rgba = c.getImageData(0, 0, w, h).data;
  const pixel = (x, y) => rgba[4 * (((x + w) % w) + ((y + h) % h) * w)];
  const color = new Uint8Array(rgba.length),
    height = new Uint8Array(rgba.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = 4 * (x + (h - y - 1) * w);
      const p = pixel(x, y);
      const lit = 174 + 0.58 * (p - 112) + 0.51 * (pixel(x + 2, y + 2) - pixel(x - 3, y - 3));
      color[i] = color[i + 1] = color[i + 2] = Math.round(Math.min(255, Math.max(0, lit)));
      height[i] = height[i + 1] = height[i + 2] = p;
      height[i + 3] = color[i + 3] = 255;
    }
  function texture(data) {
    const tex = new T.DataTexture(data, w, h);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.magFilter = T.LinearFilter;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.anisotropy = 8;
    tex.generateMipmaps = tex.needsUpdate = true;
    return tex;
  }
  return new T.MeshStandardMaterial({
    name,
    map: texture(color),
    bumpMap: texture(height),
    bumpScale: 0.112,
    color: 0xffcb67,
    metalness: 0.69,
    roughness: 0.348,
  });
}
