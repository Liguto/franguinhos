// Materiais PBR do canteiro, tudo pintado por código com ruído: terra, concreto, bloco, tábua, aço e tapume.
import * as THREE from './vendor/three.module.min.js';
import { fbm, random, canvasTexture, grime, dentNormals } from './porto_tex.js';

const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function blot(g, x, y, r, c, a) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); }
// desenha repetindo nas quatro bordas, para a textura não mostrar emenda
const wrap = (S, x, y, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) f(x + dx, y + dy); };
function pixels(g, S, fn) { const img = g.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4, c = fn(x / S, y / S); img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; } g.putImageData(img, 0, 0); }
const gray = v => [v, v, v];

export function siteMaterials(normalMap) {
  const std = o => new THREE.MeshStandardMaterial({ roughness: .85, metalness: 0, ...o });
  const map = (S, draw, color = true) => canvasTexture(S, S, draw, color);
  const scale = (v) => new THREE.Vector2(v, v);

  /* terra batida: torrões, pedrinhas, marcas de esteira e poças de lama */
  const soil = fbm(4, 6), fine = fbm(16, 4), S = 512;
  const stones = Array.from({ length: 620 }, () => [random() * S, random() * S, 1 + random() * random() * 3.6, random()]);
  const puddles = [[130, 390, 30], [385, 120, 20]];
  const tracks = [70, 118, 300, 346];
  const pool = (g, x, y, r) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const t = i / 48 * 6.283, k = r * (1 + (fine(.5 + Math.cos(t) * .12 + x / S, .5 + Math.sin(t) * .12 + y / S) - .5) * 2.2); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * k * 1.4, y + Math.sin(t) * k * .8); } g.fill(); };
  const marks = (g, style) => { g.fillStyle = style; for (const y of tracks) for (let x = 0; x < S; x += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y + 13); g.lineTo(x + 9, y + 20); g.lineTo(x, y + 7); g.fill(); } };
  const earth = std({
    map: map(S, g => {
      pixels(g, S, (u, v) => { const t = (soil(u, v) - .5) * 120 + (fine(u * 2, v * 2) - .5) * 60; return [168 + t, 118 + t * .8, 78 + t * .6]; });
      marks(g, 'rgba(70,42,24,.34)');
      for (const [x, y, r, k] of stones) wrap(S, x, y, (a, b) => { g.fillStyle = 'rgba(50,30,18,.45)'; g.beginPath(); g.arc(a + 1.5, b + 1.5, r, 0, 7); g.fill(); g.fillStyle = k < .5 ? rgb(150 + k * 120, 128 + k * 110, 105 + k * 90) : rgb(122, 92, 66); g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); });
      g.fillStyle = 'rgba(95,62,38,.55)'; puddles.forEach(p => pool(g, p[0], p[1], p[2] * 1.25));
      g.fillStyle = 'rgba(112,104,108,.55)'; puddles.forEach(p => pool(g, ...p));
    }),
    roughnessMap: map(S, g => { g.fillStyle = 'rgb(0,245,0)'; g.fillRect(0, 0, S, S); g.fillStyle = 'rgb(0,120,0)'; puddles.forEach(p => pool(g, p[0], p[1], p[2] * 1.25)); g.fillStyle = 'rgb(0,18,0)'; puddles.forEach(p => pool(g, ...p)); }, false),
    normalMap: normalMap(S, 3.4, g => {
      pixels(g, S, (u, v) => gray(128 + (soil(u * 2, v * 2) - .5) * 130 + (fine(u * 3, v * 3) - .5) * 100));
      marks(g, 'rgba(30,30,30,.8)');
      for (const [x, y, r] of stones) wrap(S, x, y, (a, b) => blot(g, a, b, r * 1.5, '255,255,255', .55));
      g.fillStyle = 'rgb(105,105,105)'; puddles.forEach(p => pool(g, ...p));
    }), roughness: 1
  });

  /* concreto moldado: manchas, poros, marcas da fôrma e furos de amarração */
  const cn = fbm(5, 6), pores = Array.from({ length: 500 }, () => [random() * 256, random() * 256, .5 + random() * 1.8]);
  const holes = g => { for (const x of [48, 208]) for (const y of [64, 192]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256); };
  const concrete = std({
    map: map(256, g => { pixels(g, 256, (u, v) => { const t = (cn(u, v) - .5) * 90; return [180 + t, 178 + t, 174 + t]; }); for (let i = 0; i < 16; i++) blot(g, random() * 256, random() * 256, 12 + random() * 40, random() < .3 ? '110,70,40' : '70,72,80', .22); g.fillStyle = 'rgba(70,70,76,.6)'; for (const [x, y, r] of pores) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = 'rgba(60,60,66,.55)'; holes(g); }),
    normalMap: normalMap(256, 2.2, g => { pixels(g, 256, (u, v) => gray(128 + (cn(u * 3, v * 3) - .5) * 90)); g.fillStyle = 'rgb(20,20,20)'; for (const [x, y, r] of pores) { g.beginPath(); g.arc(x, y, r * 1.3, 0, 7); g.fill(); } holes(g); }),
  });

  /* blocos empilhados com juntas */
  const bricks = (g, fill) => { for (let row = 0; row < 4; row++) for (let i = -1; i < 3; i++) fill(i * 128 + (row % 2) * 64 + 4, row * 64 + 4, 120, 56); };
  const blocks = std({
    map: map(256, g => { g.fillStyle = '#5b5852'; g.fillRect(0, 0, 256, 256); bricks(g, (x, y, w, h) => { const t = random() * 40; g.fillStyle = rgb(160 + t, 160 + t, 158 + t); g.fillRect(x, y, w, h); g.fillStyle = 'rgba(40,36,34,.4)'; for (let i = 0; i < 2; i++) g.fillRect(x + 14 + i * 56, y + 12, 36, 32); for (let i = 0; i < 90; i++) { g.fillStyle = random() < .5 ? 'rgba(60,55,50,.5)' : 'rgba(230,228,220,.4)'; g.fillRect(x + random() * w, y + random() * h, 2, 2); } }); }),
    normalMap: normalMap(256, 3.6, g => { g.fillStyle = 'rgb(40,40,40)'; g.fillRect(0, 0, 256, 256); bricks(g, (x, y, w, h) => { g.fillStyle = 'rgb(200,200,200)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgb(90,90,90)'; for (let i = 0; i < 2; i++) g.fillRect(x + 14 + i * 56, y + 12, 36, 32); for (let i = 0; i < 40; i++) blot(g, x + random() * w, y + random() * h, 3 + random() * 6, '70,70,70', .5); }); }),
  });

  /* tábuas: veios, nós, frestas e pregos */
  const wn = fbm(4, 4);
  const planks = (g, gap) => { g.fillStyle = gap; for (let i = 0; i < 4; i++) g.fillRect(0, i * 64, 256, 4); };
  const wood = std({
    map: map(256, g => { pixels(g, 256, (u, v) => { const plank = v * 4 | 0, grain = Math.sin((v * 34 + wn(u * .6 + plank * .37, v * 3) * 9) * 6.283) * 16, t = grain + (wn(u * 3, v * 9) - .5) * 70 + (plank % 2) * 14; return [178 + t, 122 + t * .8, 66 + t * .5]; }); for (let i = 0; i < 7; i++) blot(g, random() * 256, random() * 256, 5 + random() * 8, '70,36,12', .9); for (let i = 0; i < 9; i++) blot(g, random() * 256, random() * 256, 16 + random() * 30, '60,50,44', .3); planks(g, '#3a2412'); g.fillStyle = '#4a4a52'; for (let i = 0; i < 4; i++) for (const x of [10, 244]) g.fillRect(x, i * 64 + 16, 4, 4); }),
    normalMap: normalMap(256, 2.6, g => { pixels(g, 256, (u, v) => gray(128 + Math.sin((v * 34 + wn(u * .6, v * 3) * 9) * 6.283) * 26)); planks(g, 'rgb(0,0,0)'); }),
  });

  /* chão, metal e tinta: desgaste compartilhado */
  const dirt = grime(), dents = dentNormals(normalMap), cache = new Map();
  const paint = (color, o) => { const key = color + JSON.stringify(o || ''); return cache.get(key) || cache.set(key, std({ color, map: dirt, normalMap: dents, normalScale: scale(.6), roughness: .55, metalness: .25, ...o })).get(key); };

  /* chapa do tapume, com o cartaz da obra */
  const rib = normalMap(256, 3, g => { for (let x = 0; x < 256; x++) { const v = 128 + 100 * Math.max(-.6, Math.min(.6, Math.sin(x / 256 * 6.283 * 10) * 1.6)); g.fillStyle = rgb(v, v, v); g.fillRect(x, 0, 1, 256); } });
  const fence = paint(0x3f6fb8, { normalMap: rib, normalScale: scale(.9) });
  const poster = (title, sub, bg, fg) => std({ map: canvasTexture(512, 256, g => { g.fillStyle = bg; g.fillRect(0, 0, 512, 256); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(14, 14, 484, 228); g.fillStyle = fg; g.textAlign = 'center'; g.font = "400 76px 'Kruuj Parkour', system-ui"; g.fillText(title, 256, 120, 440); g.font = '800 34px system-ui'; g.fillText(sub, 256, 188, 440); for (let i = 0; i < 14; i++) blot(g, random() * 512, random() * 256, 10 + random() * 50, '80,50,30', .28); }) });
  const posters = [poster('KRUUJ OBRAS', 'Pule com capacete', '#fda41d', '#1a214c'), poster('PERIGO', 'Homem voando', '#ffd21f', '#1a1a22'), poster('8338FC', 'Condomínio Mortal', '#8338fc', '#ffffff')];
  const stripes = std({ map: canvasTexture(128, 32, g => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#ff6b1a'; for (let x = -32; x < 160; x += 32) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 16, 32); g.lineTo(x + 32, 0); g.lineTo(x + 16, 0); g.fill(); } }), roughness: .6 });
  // tela de proteção: furadinha
  const net = std({ color: 0xff8a1f, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false, alphaMap: canvasTexture(64, 64, g => { g.fillStyle = '#222'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = 0; i <= 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); } }, false) });

  return {
    earth, concrete, blocks, wood, fence, posters, stripes, net, paint,
    scaffold: paint(0xb9c3d4, { metalness: .8, roughness: .42 }),
    steel: paint(0xc24a2c, { metalness: .5, roughness: .55 }),
    yellow: paint(0xffb51c), orange: paint(0xff7a1a), white: paint(0xf1efe8), dark: paint(0x2d3040, { roughness: .8 }),
    rust: paint(0x8d5230, { metalness: .55, roughness: .7 }), chrome: paint(0xc9d2e6, { metalness: .9, roughness: .3 }),
    sand: std({ color: 0xf0c878, map: earth.map, normalMap: earth.normalMap, roughness: 1 }),
    gravel: std({ color: 0x9297a8, map: concrete.map, normalMap: earth.normalMap, normalScale: scale(2.4), flatShading: true }),
    bags: paint(0xd9cdb0, { roughness: .95, metalness: 0, normalScale: scale(1.4) }),
    glass: std({ color: 0x8fd0ff, roughness: .08, metalness: .75 }),
  };
}
