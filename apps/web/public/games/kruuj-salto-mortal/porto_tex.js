// Texturas e céu do Porto, tudo feito por código: ferrugem, sujeira, ondas, concreto gasto e um céu HDR.
import * as THREE from './vendor/three.module.min.js';

let seed = 9;
export const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ruído fractal que se repete sem emendas
export function fbm(cells = 4, octaves = 5) {
  const layers = Array.from({ length: octaves }, (_, o) => { const n = cells << o; return [n, Float32Array.from({ length: n * n }, random)]; });
  return (u, v) => {
    let sum = 0, amp = .5, total = 0;
    for (const [n, l] of layers) {
      const x = (((u % 1) + 1) % 1) * n, y = (((v % 1) + 1) % 1) * n, ix = x | 0, iy = y | 0;
      let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      const at = (i, j) => l[(j % n) * n + (i % n)];
      const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx, b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
      sum += (a + (b - a) * fy) * amp; total += amp; amp *= .55;
    }
    return sum / total;
  };
}
export function canvasTexture(w, h, draw, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const gray = v => `rgb(${v},${v},${v})`;
function blot(g, x, y, r, rgb, a) {
  const grd = g.createRadialGradient(x, y, 0, x, y, r); grd.addColorStop(0, `rgba(${rgb},${a})`); grd.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
}

/* ---------- contêineres ---------- */
const BRANDS = ['KRUUJ CARGO', 'CORUJA LINES', 'SALTO LOG', 'PARKOUR CO', 'MORTAL SHIP', 'NOTURNA SUL'];
// uma face pintada: base, sujeira, ferrugem, arranhões; devolve também o mapa de rugosidade
function paintFace(color, w, h, extra) {
  const rough = document.createElement('canvas'); rough.width = w; rough.height = h;
  const r = rough.getContext('2d'); r.fillStyle = 'rgb(0,125,0)'; r.fillRect(0, 0, w, h);
  const map = canvasTexture(w, h, g => {
    g.fillStyle = '#' + new THREE.Color(color).getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) blot(g, random() * w, random() * h, 20 + random() * 70, random() < .6 ? '20,14,30' : '255,255,255', .1); // desbotado
    extra(g, w, h);
    for (let i = 0; i < 70; i++) { // sujeira escorrida
      const x = random() * w, y = random() < .6 ? 0 : random() * h * .5, len = 14 + random() * h * .55;
      const grd = g.createLinearGradient(0, y, 0, y + len); grd.addColorStop(0, `rgba(40,24,18,${.12 + random() * .2})`); grd.addColorStop(1, 'rgba(40,24,18,0)');
      g.fillStyle = grd; g.fillRect(x, y, 1 + random() * 3, len);
    }
    for (let i = 0; i < 34; i++) { // ferrugem: mais nas bordas de baixo e de cima
      const x = random() * w, y = random() < .65 ? h - random() * h * .14 : random() < .6 ? random() * h * .1 : random() * h;
      const size = 3 + random() * random() * 20;
      for (let k = 0; k < 14; k++) {
        const px = x + (random() - .5) * size * 2, py = y + (random() - .5) * size, s = 1 + random() * size * .35;
        g.fillStyle = `rgba(${random() < .65 ? '168,82,28' : '104,48,22'},${.45 + random() * .5})`; g.beginPath(); g.arc(px, py, s, 0, 7); g.fill();
        r.fillStyle = 'rgb(0,235,0)'; r.beginPath(); r.arc(px, py, s, 0, 7); r.fill();
      }
    }
    g.lineCap = 'round';
    for (let i = 0; i < 40; i++) { // arranhões
      const x = random() * w, y = random() * h; g.strokeStyle = `rgba(255,255,255,${.1 + random() * .25})`; g.lineWidth = .6 + random();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (random() - .5) * 46, y + (random() - .5) * 12); g.stroke();
    }
    const grd = g.createLinearGradient(0, h * .6, 0, h); grd.addColorStop(0, 'rgba(30,20,20,0)'); grd.addColorStop(1, 'rgba(30,20,20,.42)');
    g.fillStyle = grd; g.fillRect(0, h * .6, w, h * .4);
  });
  return { map, roughnessMap: canvasTexture(w, h, g => g.drawImage(rough, 0, 0), false) };
}
export function containerMaterials(color, index, normals) {
  const make = (face, normal, strength) => new THREE.MeshStandardMaterial({ ...face, normalMap: normal, normalScale: new THREE.Vector2(strength, strength), roughness: 1, metalness: .28 });
  const side = paintFace(color, 512, 192, (g, w, h) => {
    g.fillStyle = 'rgba(255,255,255,.88)'; g.font = "900 46px 'Kruuj Parkour', system-ui"; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(BRANDS[index % BRANDS.length], 34, h * .42, w * .66);
    g.font = '700 17px system-ui'; g.fillText(`KRJU ${100000 + Math.floor(random() * 899999)} ${index}`, w - 170, 24);
    g.fillText('MAX 30.480 KG', w - 170, h - 40); g.fillRect(34, h * .42 + 30, 190, 5);
  });
  const door = paintFace(color, 256, 192, (g, w, h) => {
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(w / 2 - 2, 8, 4, h - 16);
    for (const x of [.14, .34, .66, .86]) {
      g.fillStyle = '#cfd5e4'; g.fillRect(w * x - 3, 6, 6, h - 12);
      g.fillStyle = '#596078'; for (const y of [18, h / 2, h - 30]) g.fillRect(w * x - 9, y, 18, 9);
      g.fillRect(w * x - 3, h * .62, 22, 5);
    }
    g.fillStyle = '#fff'; g.fillRect(w * .53, 20, 44, 26); g.fillStyle = '#222'; g.font = '700 12px system-ui'; g.fillText('22G1', w * .55, 37);
  });
  const top = paintFace(color, 512, 256, () => {});
  return [make(door, normals.door, 1), make(top, normals.top, .8), make(side, normals.side, 1)]; // faces x, y, z
}
export function containerNormals(normalMap) {
  const ribs = (count, vertical) => normalMap(256, 3.4, g => {
    for (let i = 0; i < 256; i++) {
      const v = Math.round(128 + 105 * Math.max(-.55, Math.min(.55, Math.sin(i / 256 * Math.PI * 2 * count) * 1.7)));
      g.fillStyle = gray(v); g.fillRect(vertical ? i : 0, vertical ? 0 : i, vertical ? 1 : 256, vertical ? 256 : 1);
    }
    for (let i = 0; i < 26; i++) blot(g, random() * 256, random() * 256, 6 + random() * 20, random() < .6 ? '40,40,40' : '210,210,210', .5); // amassados
    g.strokeStyle = gray(210); g.lineWidth = 14; g.strokeRect(0, 0, 256, 256);
  });
  const door = normalMap(256, 3, g => {
    g.fillStyle = gray(128); g.fillRect(0, 0, 256, 256);
    for (const x of [.07, .54]) for (const y of [.06, .53]) { g.fillStyle = gray(165); g.fillRect(x * 256, y * 256, 100, 106); g.fillStyle = gray(105); g.fillRect(x * 256 + 10, y * 256 + 10, 80, 86); }
    g.fillStyle = gray(40); g.fillRect(126, 0, 4, 256);
    g.fillStyle = gray(245); for (const x of [.14, .34, .66, .86]) g.fillRect(x * 256 - 4, 0, 8, 256);
  });
  return { side: ribs(17, true), top: ribs(14, true), door };
}

/* ---------- água, espuma e pátio ---------- */
export function waterNormals(normalMap) {
  const a = fbm(5, 5), b = fbm(9, 4);
  return normalMap(256, 5.5, g => {
    const img = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const u = x / 256, v = y / 256, warp = b(u, v) * .18;
      const k = (y * 256 + x) * 4, h = 1 - Math.abs(a(u + warp, v + warp) * 2 - 1); // cristas finas
      img.data[k] = img.data[k + 1] = img.data[k + 2] = h * h * 255; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
}
// espuma em volta de quem está na água: um anel irregular, transparente no meio
export function foamTexture() {
  const n = fbm(8, 4);
  return canvasTexture(256, 160, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const qx = Math.abs(x / w - .5) * 2, qy = Math.abs(y / h - .5) * 2;
      const d = Math.pow(qx ** 6 + qy ** 6, 1 / 6), noise = n(x / w * 2, y / h * 2);
      const ring = Math.max(0, 1 - Math.abs(d - .74 - (noise - .5) * .5) / .2), k = (y * w + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = Math.min(1, ring * (noise * 2.6 - .7)) * 255 * (d < 1 ? 1 : 0);
    }
    g.putImageData(img, 0, 0);
  });
}
// sombra macia de contato, para as pilhas parecerem apoiadas no chão
export function contactTexture() {
  return canvasTexture(128, 128, g => {
    g.shadowColor = 'rgba(0,0,0,1)'; g.shadowBlur = 18; g.shadowOffsetX = 200; g.fillStyle = '#000'; g.fillRect(-200 + 24, 28, 80, 72);
  });
}
export function yardMaps(normalMap) {
  const S = 512, grain = fbm(8, 6), big = fbm(3, 5);
  const cracks = Array.from({ length: 5 }, () => { let x = random() * S, y = random() * S, a = random() * 7; const p = [[x, y]]; for (let i = 0; i < 16; i++) { a += (random() - .5) * 1.4; x += Math.cos(a) * 9; y += Math.sin(a) * 9; p.push([x, y]); } return p; });
  const puddles = Array.from({ length: 2 }, () => [70 + random() * 370, 70 + random() * 370, 16 + random() * 24]);
  const oils = Array.from({ length: 5 }, () => [random() * S, random() * S, 6 + random() * 16]);
  const line = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const edge = fbm(6, 4);
  const pool = (g, x, y, r) => { g.beginPath(); for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI * 2, k = r * Math.max(.25, 1 + (edge(.5 + Math.cos(t) * .22 + x / S, .5 + Math.sin(t) * .22 + y / S) - .5) * 3.4); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * k * 1.35, y + Math.sin(t) * k * .85); } g.fill(); };
  const noiseFill = (g, fn) => { const img = g.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4, c = fn(x / S, y / S); img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; } g.putImageData(img, 0, 0); };
  const map = canvasTexture(S, S, g => {
    noiseFill(g, (u, v) => { const t = (big(u, v) - .5) * 70 + (grain(u * 3, v * 3) - .5) * 60; return [142 + t, 146 + t, 162 + t]; });
    for (let i = 0; i < 2200; i++) { g.fillStyle = random() < .5 ? 'rgba(60,60,80,.5)' : 'rgba(225,225,240,.45)'; g.fillRect(random() * S, random() * S, 2, 2); }
    for (const [x, y, r] of oils) { blot(g, x, y, r, '40,30,40', .45); blot(g, x + r * .4, y, r * .5, '40,30,40', .3); }
    g.strokeStyle = 'rgba(28,26,36,.2)'; g.lineWidth = 8; for (const y of [150, 196]) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y - 26, 340, y + 30, S, y); g.stroke(); } // pneus
    g.strokeStyle = 'rgba(55,52,70,.55)'; g.lineWidth = 1.2; cracks.forEach(p => line(g, p));
    // poça: beirada molhada escura e o miolo com a cor do céu refletido
    g.fillStyle = 'rgba(55,62,84,.3)'; puddles.forEach(([x, y, r]) => pool(g, x, y, r * 1.18));
    g.fillStyle = 'rgba(108,150,205,.34)'; puddles.forEach(p => pool(g, ...p));
    g.fillStyle = '#5f6478'; g.fillRect(0, 0, S, 5); g.fillRect(0, 0, 5, S);
  });
  const roughnessMap = canvasTexture(S, S, g => {
    g.fillStyle = 'rgb(0,232,0)'; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(0,110,0,.8)'; for (const [x, y, r] of oils) { g.beginPath(); g.arc(x, y, r * .7, 0, 7); g.fill(); }
    g.fillStyle = 'rgb(0,14,0)'; puddles.forEach(p => pool(g, ...p)); // poças espelham o céu
  }, false);
  const normal = normalMap(S, 2.4, g => {
    noiseFill(g, (u, v) => { const t = 128 + (grain(u * 4, v * 4) - .5) * 130 + (big(u * 2, v * 2) - .5) * 40; return [t, t, t]; });
    g.strokeStyle = gray(30); g.lineWidth = 2.2; cracks.forEach(p => line(g, p));
    g.fillStyle = gray(30); g.fillRect(0, 0, S, 6); g.fillRect(0, 0, 6, S);
    g.fillStyle = gray(104); puddles.forEach(p => pool(g, ...p));
  });
  return { map, roughnessMap, normalMap: normal };
}

/* ---------- céu HDR: o sol vale bem mais que branco, como numa foto HDRI ---------- */
export function skyEnvironment(renderer, sunDir, o = {}) {
  const W = 512, Hh = 256, data = new Float32Array(W * Hh * 4), cloud = fbm(5, 5), sun = new THREE.Vector3(...sunDir).normalize(), dir = new THREE.Vector3();
  const zenith = new THREE.Color(o.zenith ?? 0x2a6fd0), horizon = new THREE.Color(o.horizon ?? 0xcfe6fb), sea = new THREE.Color(o.ground ?? 0x14586e), c = new THREE.Color();
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const u = (i + .5) / W, el = ((j + .5) / Hh - .5) * Math.PI, phi = (u - .5) * Math.PI * 2;
    dir.set(Math.cos(el) * Math.cos(phi), Math.sin(el), Math.cos(el) * Math.sin(phi));
    if (dir.y >= 0) {
      c.copy(horizon).lerp(zenith, Math.pow(dir.y, .55));
      const puff = Math.max(0, cloud(u * 2, dir.y * 1.6) - .5) * 4 * Math.min(1, dir.y * 6);
      c.r += puff * .9; c.g += puff * .9; c.b += puff * .95;
    } else c.copy(horizon).lerp(sea, Math.min(1, -dir.y * 5));
    const d = Math.max(0, dir.dot(sun)), glow = Math.pow(d, 900) * 40 + Math.pow(d, 24) * .7, k = (j * W + i) * 4;
    data[k] = c.r + glow; data[k + 1] = c.g + glow * .92; data[k + 2] = c.b + glow * .75; data[k + 3] = 1;
  }
  const t = new THREE.DataTexture(data, W, Hh, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const gen = new THREE.PMREMGenerator(renderer), env = gen.fromEquirectangular(t).texture; gen.dispose(); t.dispose();
  return env;
}

/* ---------- desgaste que vale para tudo ---------- */
export function grime() {
  return canvasTexture(256, 256, g => {
    g.fillStyle = '#fbfbfb'; g.fillRect(0, 0, 256, 256);
    const n = fbm(4, 5), img = g.getImageData(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 4, v = 255 - Math.max(0, n(x / 256, y / 256) - .42) * 330 - random() * 22; img.data[k] = v; img.data[k + 1] = v * .97; img.data[k + 2] = v * .95; }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 60; i++) blot(g, random() * 256, random() * 256, 2 + random() * 7, '120,64,30', .6);
    g.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = random() * 256, y = random() * 256; g.strokeStyle = random() < .5 ? 'rgba(40,30,40,.4)' : 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + random() * 30 - 15, y + random() * 10 - 5); g.stroke(); }
  });
}
export function dentNormals(normalMap) {
  const n = fbm(8, 4);
  return normalMap(256, 2.6, g => {
    const img = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 128 + (n(x / 256, y / 256) - .5) * 190; img.data[k + 3] = 255; }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 16; i++) blot(g, random() * 256, random() * 256, 8 + random() * 22, '20,20,20', .55);
  });
}
export const barrelMaterials = color => [paintFace(color, 256, 160, (g, w, h) => { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, h * .42, w, 12); g.fillStyle = '#1a214c'; g.font = '900 20px system-ui'; g.fillText('KRUUJ', 24, h * .68); g.fillText('200 L', 160, h * .3); }),
  paintFace(color, 128, 128, (g, w) => { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, w / 2, w * .4, 0, 7); g.stroke(); g.fillStyle = '#c9d2e6'; g.beginPath(); g.arc(w * .66, w * .38, 9, 0, 7); g.fill(); })]
  .map(face => new THREE.MeshStandardMaterial({ ...face, roughness: 1, metalness: .35 }));

// piso do cais: tinta amarela gasta, juntas, ranhuras, amassados e pneus (mesmas posições no relevo)
export function quayMaps(normalMap) {
  const dents = Array.from({ length: 16 }, () => [random(), .1 + random() * .8, .3 + random() * .7]);
  const worn = Array.from({ length: 22 }, () => [random(), random(), random()]);
  const joints = [.06, .17, .29, .4, .52, .63, .74, .86, .96];
  const grain = fbm(8, 5);
  const map = canvasTexture(1024, 256, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4, n = grain(x / w * 4, y / h), bare = Math.max(0, Math.min(1, (n - .57) * 9)), t = (grain(x / w * 16, y / h * 4) - .5) * 70;
      img.data[k] = 232 + t - bare * 90; img.data[k + 1] = 170 + t - bare * 30; img.data[k + 2] = 38 + t + bare * 95; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    for (const [x, y, s] of worn) blot(g, x * w, y * h, 8 + s * 26, '50,36,30', .4);
    for (const [x, y, s] of dents) { blot(g, x * w, y * h, 6 + s * 14, '40,28,24', .65); }
    g.fillStyle = 'rgba(40,30,30,.75)'; for (const x of joints) g.fillRect(x * w - 2, 0, 4, h);
    g.fillStyle = 'rgba(40,30,30,.5)'; for (const y of [.76, .82, .88]) g.fillRect(0, y * h, w, 3);
    g.strokeStyle = 'rgba(30,24,30,.3)'; g.lineWidth = 9; for (const y of [.34, .52]) { g.beginPath(); g.moveTo(0, y * h); g.bezierCurveTo(w * .3, y * h - 22, w * .7, y * h + 26, w, y * h); g.stroke(); }
  });
  const normal = normalMap(512, 3.2, g => {
    const img = g.createImageData(512, 512);
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const k = (y * 512 + x) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 128 + (grain(x / 512 * 14, y / 512 * 4) - .5) * 100; img.data[k + 3] = 255; }
    g.putImageData(img, 0, 0);
    for (const [x, y, s] of dents) { g.save(); g.translate(x * 512, y * 512); g.scale(.45, 1.7); blot(g, 0, 0, 14 + s * 22, '0,0,0', .9); g.restore(); }
    g.fillStyle = gray(20); for (const x of joints) g.fillRect(x * 512 - 2, 0, 4, 512);
    for (const y of [.76, .82, .88]) g.fillRect(0, y * 512, 512, 7);
  });
  return { map, normalMap: normal };
}
