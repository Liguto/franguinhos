import * as THREE from './vendor/three.module.min.js';
import { createFx, noiseTexture } from './fx.js';
import { createAvenue, VEHICLES, SPEED, front, rear, GAP, PHONE, DIM } from './avenida.js';
import { createHarbor, CARGO } from './porto.js';
import { createSite, SITE } from './obras.js';
import { createSoundscape } from './som.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const G = 15, ANG = 70 * Math.PI / 180, STAND = 1.1, SPIN = 9;

/* ---------- KruujSDK (o jogo funciona mesmo sem ele) ---------- */
function sdk(name, ...args) {
  try { const s = window.kruujCiclo?.[name] ? window.kruujCiclo : window.KruujSDK; return s && s[name] ? s[name](...args) : undefined; }
  catch (e) { return undefined; }
}
const safe = p => Promise.resolve(p).catch(() => false);

/* ---------- Áudio sintetizado ---------- */
let ac = null, muted = false, chargeOsc = null, chargeGain = null;
try { muted = localStorage.getItem('ksm_mute') === '1'; } catch (e) {}
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}
const sound = createSoundscape(audio);
sound.set('all', !muted);
function tone(f, dur, type = 'sine', vol = .2, to = f, delay = 0) {
  if (muted || !ac) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function chargeSound(p) {
  if (p === null || muted) {
    if (chargeOsc) { chargeOsc.stop(); chargeOsc = null; }
    return;
  }
  if (!ac) return;
  if (!chargeOsc) {
    chargeOsc = ac.createOscillator(); chargeGain = ac.createGain();
    chargeOsc.type = 'triangle'; chargeGain.gain.value = .07;
    chargeOsc.connect(chargeGain).connect(ac.destination); chargeOsc.start();
  }
  chargeOsc.frequency.value = 160 + p * 520;
}

/* ---------- Cena ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = PHONE ? 1.1 : 1.22;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, .5, 900);
const hemi = new THREE.HemisphereLight(0xaab8ff, 0x302050, .8);
const sun = new THREE.DirectionalLight(0xffe8d0, 2.6);
sun.position.set(-6, 12, 9);
const rim = new THREE.DirectionalLight(0x8a7cff, .8);
rim.position.set(-12, 4, 2);
scene.add(hemi, sun, rim);

const THEMES = [
  { name: 'Centro', zenith: 0x060a2a, glow: 0x9a4dff, sky: 0x1d2660, wall: 0x2b2f6e, roof: 0x8338FC, win: '#ffd27a' },
  { name: 'Zona Neon', zenith: 0x0b0524, glow: 0xff3fb4, sky: 0x2b1260, wall: 0x3d2270, roof: 0x289AFD, win: '#7ef3ff' },
  { name: 'Porto', zenith: 0x03101f, glow: 0x2fe0c8, sky: 0x0b3552, wall: 0x14506b, roof: 0xFDA41D, win: '#c8ffe0' },
  { name: 'Entardecer', zenith: 0x231450, glow: 0xff9a3d, sky: 0x8a3a68, wall: 0x7a3560, roof: 0xff6b5b, win: '#ffe9a8' },
  { name: 'Órbita', zenith: 0x010108, glow: 0x5a5cff, sky: 0x0c0f38, wall: 0x1A214C, roof: 0xd94bff, win: '#b9a6ff' },
];
const fx = createFx(renderer, camera);
if (PHONE) { fx.uniforms.bloom.value = .035; fx.uniforms.threshold.value = .95; }
fx.uniforms.zenith.value.set(THEMES[0].zenith);
fx.uniforms.horizon.value.set(THEMES[0].sky);
fx.uniforms.glow.value.set(THEMES[0].glow);

/* sombras suaves do luar */
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 });
sun.shadow.radius = 5; sun.shadow.bias = -.0005; sun.shadow.normalBias = .04;
scene.add(sun.target);

const mat = (color, extra) => new THREE.MeshLambertMaterial({ color, ...extra });
const unit = new THREE.BoxGeometry(1, 1, 1);
function box(w, h, d, material, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(unit, material);
  m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

// mipmaps (padrão do three) + filtro anisotrópico: janelas nítidas mesmo vistas de lado
const sharp = Math.min(16, renderer.capabilities.getMaxAnisotropy());
// emissive map dos prédios: cada janela acesa é um cômodo diferente, com cortina, persiana ou gente
function windowTexture(color) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  const rect = (fill, x, y, w, h, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = fill; g.fillRect(x, y, w, h); g.globalAlpha = 1; };
  for (let col = 0; col < 4; col++) for (let row = 0; row < 4; row++) {
    const x = col * 64 + 16, y = row * 64 + 14, roll = Math.random();
    if (roll > .5) { rect('#141a3a', x, y, 32, 36); rect('#3d4f8f', x + 3, y + 3, 9, 30, .25); continue; } // apagada, só o reflexo
    const tint = Math.random() < .6 ? color : ['#ffb347', '#ffe3a0', '#8fd8ff', '#ff8fd0'][Math.floor(Math.random() * 4)];
    const power = roll < .08 ? .45 : 1;
    const halo = g.createRadialGradient(x + 16, y + 18, 10, x + 16, y + 18, 34); // a luz escapa para a parede
    halo.addColorStop(0, tint); halo.addColorStop(1, '#000');
    g.globalAlpha = .22 * power; g.fillStyle = halo; g.fillRect(x - 14, y - 12, 60, 60); g.globalAlpha = 1;
    rect(tint, x, y, 32, 36, power);
    rect('#fff', x + 5, y + 3, 22, 10, .4 * power); // lâmpada perto do teto
    rect('#000', x, y + 22, 32, 14, .22);
    const what = Math.random();
    if (what < .22) { rect('#5a1f4a', x, y, 8, 36, .7); rect('#5a1f4a', x + 24, y, 8, 36, .7); }        // cortinas
    else if (what < .42) for (let j = 2; j < 20 + Math.random() * 14; j += 5) rect('#000', x, y + j, 32, 2, .45); // persiana
    else if (what < .52) { const px = x + 8 + Math.random() * 16; g.fillStyle = 'rgba(20,8,30,.8)'; g.beginPath(); g.arc(px, y + 18, 5, 0, 7); g.fill(); g.fillRect(px - 7, y + 23, 14, 13); } // alguém
    else if (what < .62) { rect('#153a1f', x + 4, y + 25, 9, 11, .85); rect('#153a1f', x + 6, y + 19, 5, 7, .85); } // planta
    rect('#000', x + 15, y, 2, 36, .65); rect('#000', x, y + 14, 32, 2, .5); // caixilho
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = sharp;
  return t;
}
const winTex = THEMES.map(t => windowTexture(t.win));

/* relevo (normal map) desenhado em código: a altura vira direção da superfície */
function normalMap(size, strength, paint) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  paint(g);
  const src = g.getImageData(0, 0, size, size).data;
  const raw = (x, y) => src[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  const soft = new Float32Array(size * size); // suaviza para os cantos ficarem chanfrados
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) v += raw(x + i, y + j);
    soft[y * size + x] = v / 9;
  }
  const at = (x, y) => soft[((y + size) % size) * size + ((x + size) % size)];
  const out = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (at(x - 1, y) - at(x + 1, y)) * strength, ny = (at(x, y + 1) - at(x, y - 1)) * strength;
    const len = Math.hypot(nx, ny, 1), k = (y * size + x) * 4;
    out.data[k] = (nx / len * .5 + .5) * 255; out.data[k + 1] = (ny / len * .5 + .5) * 255;
    out.data[k + 2] = (1 / len * .5 + .5) * 255; out.data[k + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = sharp;
  return t;
}
const gray = v => `rgb(${v},${v},${v})`;
const rect = (g, v, x, y, w, h) => { g.fillStyle = gray(v); g.fillRect(x, y, w, h); };
function grain(g, size, n, lo, hi) {
  for (let i = 0; i < n; i++) rect(g, lo + Math.random() * (hi - lo), Math.random() * size, Math.random() * size, 2, 2);
}
// fachada: mesma grade 4x4 das janelas acesas
const facadeRelief = normalMap(256, 3.2, g => {
  rect(g, 120, 0, 0, 256, 256); grain(g, 256, 1800, 95, 145);
  for (let y = 7; y < 256; y += 10) rect(g, 92, 0, y, 256, 1);            // juntas do revestimento
  for (let x = 0; x < 4; x++) rect(g, 185, x * 64 - 4, 0, 8, 256);        // colunas
  for (let y = 0; y < 4; y++) {
    rect(g, 235, 0, y * 64, 256, 7);                                       // laje de cada andar
    for (let x = 0; x < 4; x++) {
      const wx = x * 64 + 16, wy = y * 64 + 14;
      rect(g, 210, wx - 5, wy - 5, 42, 46);                                // moldura
      rect(g, 30, wx, wy, 32, 36);                                         // vidro afundado
      rect(g, 130, wx + 15, wy, 2, 36); rect(g, 130, wx, wy + 14, 32, 2);  // caixilho
      rect(g, 255, wx - 7, wy + 39, 46, 6);                                // peitoril
    }
  }
});
// telhado: mureta, placas e cascalho
const roofRelief = normalMap(256, 2.6, g => {
  rect(g, 110, 0, 0, 256, 256); grain(g, 256, 3500, 70, 160);
  for (let i = 0; i <= 256; i += 64) { rect(g, 50, i - 1, 0, 3, 256); rect(g, 50, 0, i - 1, 256, 3); }
  g.lineWidth = 12; g.strokeStyle = gray(230); g.strokeRect(6, 6, 244, 244);
});
// telhados da cidade ganham também casas de máquina e saídas de ar
const cityRoofRelief = normalMap(256, 3, g => {
  rect(g, 100, 0, 0, 256, 256); grain(g, 256, 2500, 75, 135);
  g.lineWidth = 16; g.strokeStyle = gray(235); g.strokeRect(8, 8, 240, 240);
  for (const [x, y, w, h] of [[42, 44, 70, 52], [146, 140, 62, 70]]) {
    rect(g, 220, x, y, w, h); for (let j = 8; j < h - 4; j += 10) rect(g, 140, x + 6, y + j, w - 12, 4);
  }
  for (const [x, y] of [[170, 60], [70, 170], [105, 195]]) {
    g.fillStyle = gray(215); g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill();
    g.fillStyle = gray(60); g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
  }
});

/* ---------- Materiais PBR: cor, rugosidade, metal e relevo ---------- */
// reflexo do ambiente: céu noturno, clarão da cidade no horizonte e alguns letreiros
scene.environment = (() => {
  const room = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 32, 24), pos = geo.attributes.position, col = [];
  const sky = new THREE.Color(0x1b2466), glow = new THREE.Color(0xb65cff), ground = new THREE.Color(0x241536), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i) / 50;
    c.copy(h > 0 ? sky : ground).lerp(glow, Math.pow(1 - Math.min(1, Math.abs(h) * 2.2), 2));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  room.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const sign = (color, power, x, y, z, w, h) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  sign(0x35d8ff, 5, -30, 4, 12, 5, 16); sign(0xff4fc3, 4, -14, 2, -32, 14, 5); sign(0xffa62b, 4, 28, -1, 20, 9, 7);
  sign(0xfff1c9, 6, -18, 30, 22, 9, 9);
  sign(0x7fe3ff, 2.6, 31, 25, -28, 22, 8); sign(0xff86d0, 2.2, 22, 27, -34, 14, 5); sign(0xffffff, 2.5, 38, 22, -20, 3, 3);
  for (let i = 0; i < 70; i++) { // janelas e faróis lá embaixo
    const a = Math.random() * TAU, h = -8 - Math.random() * 30;
    sign([0xffc46b, 0x5fd6ff, 0xff6fc8][i % 3], 2 + Math.random() * 3, Math.cos(a) * 30, h, Math.sin(a) * 30, .8 + Math.random() * 2.5, .6 + Math.random() * 1.5);
  }
  const gen = new THREE.PMREMGenerator(renderer);
  const t = gen.fromScene(room, .02).texture; gen.dispose(); return t;
})();

function paintTexture(size, color, paint) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  paint(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = sharp;
  if (color) {
    t.colorSpace = THREE.SRGBColorSpace;
    const g = c.getContext('2d');
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * size, y = Math.random() * size, r = 3 + Math.random() * Math.random() * 30;
      const grd = g.createRadialGradient(x, y, 0, x, y, r), tone = Math.random() < .65 ? '20,16,40' : '255,255,255';
      grd.addColorStop(0, `rgba(${tone},.16)`); grd.addColorStop(1, `rgba(${tone},0)`);
      g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  return t;
}
// no mapa "orm", o verde é a rugosidade (0 = espelho) e o azul é o metal
const orm = (rough, metal) => `rgb(255,${Math.round(rough * 255)},${Math.round(metal * 255)})`;
function facadeLayer(g, k) {
  const fill = (style, x, y, w, h) => { g.fillStyle = style; g.fillRect(x, y, w, h); };
  fill(k.wall, 0, 0, 256, 256); k.detail(fill);
  for (let x = 0; x < 4; x++) fill(k.column, x * 64 - 4, 0, 8, 256);
  for (let y = 0; y < 4; y++) {
    fill(k.slab, 0, y * 64, 256, 7);
    for (let x = 0; x < 4; x++) {
      const wx = x * 64 + 16, wy = y * 64 + 14;
      fill(k.frame, wx - 5, wy - 5, 42, 46); fill(k.glass, wx, wy, 32, 36);
      fill(k.frame, wx + 15, wy, 2, 36); fill(k.frame, wx, wy + 14, 32, 2);
      fill(k.sill, wx - 7, wy + 39, 46, 6);
    }
  }
}
const facade = {
  map: paintTexture(256, true, g => facadeLayer(g, { wall: '#c4c2d0', column: '#e2e0ee', slab: '#f4f2ff', frame: '#cfd6ea', glass: '#9fb4e6', sill: '#ffffff',
    detail: fill => { for (let i = 0; i < 1500; i++) fill(Math.random() < .5 ? '#aaa7b8' : '#d6d4e0', Math.random() * 256, Math.random() * 256, 3, 2); } })),
  orm: paintTexture(256, false, g => facadeLayer(g, { wall: orm(.9, 0), column: orm(.72, 0), slab: orm(.6, 0), frame: orm(.3, .9), glass: orm(.06, .85), sill: orm(.4, .7),
    detail: fill => { for (let i = 0; i < 900; i++) fill(orm(.7 + Math.random() * .3, 0), Math.random() * 256, Math.random() * 256, 4, 3); } })),
};
// telhado: placas foscas com poças d'água que espelham o céu
const puddles = [[70, 190, 34, 20], [186, 74, 26, 30], [150, 205, 22, 12], [52, 66, 14, 12]];
function roofLayer(g, base, seam, edge, water, speck) {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2200; i++) { g.fillStyle = speck(); g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  g.fillStyle = water;
  for (const [x, y, rx, ry] of puddles) { g.beginPath(); g.ellipse(x, y, rx, ry, .5, 0, TAU); g.ellipse(x + rx * .7, y + ry * .4, rx * .6, ry * .6, 0, 0, TAU); g.fill(); }
  g.fillStyle = seam;
  for (let i = 64; i < 256; i += 64) { g.fillRect(i - 1, 0, 3, 256); g.fillRect(0, i - 1, 256, 3); }
  g.lineWidth = 12; g.strokeStyle = edge; g.strokeRect(6, 6, 244, 244);
}
const roofSet = {
  map: paintTexture(256, true, g => roofLayer(g, '#dcdae6', '#8d89a0', '#ffffff', '#d5d8f2', () => Math.random() < .5 ? '#c3c0d0' : '#efeefa')),
  orm: paintTexture(256, false, g => roofLayer(g, orm(.82, 0), orm(.9, 0), orm(.35, .75), orm(.08, .95), () => orm(.65 + Math.random() * .35, 0))),
};
// monta um material PBR; cada prédio pode repetir as texturas do seu jeito
function pbr(color, set, normal, extra, repeat) {
  const maps = [set.map, set.orm, normal].map(t => { const c = t.clone(); if (repeat) c.repeat.copy(repeat); return c; });
  const m = new THREE.MeshStandardMaterial({ color, map: maps[0], roughnessMap: maps[1], metalnessMap: maps[1], normalMap: maps[2], roughness: 1, metalness: 1, ...extra });
  m.userData.maps = maps; return m;
}
function freeMaterial(m) { m.userData.maps.forEach(t => t.dispose()); m.dispose(); }

/* cidade lá embaixo (a câmera olha de cima) */
const city = [];
let citySides;
{
  const roofs = [0x3d436f, 0x4b416f, 0x375272].map(c => pbr(c, roofSet, cityRoofRelief));
  const sides = citySides = THEMES.map((t, i) => {
    const tex = winTex[i].clone(); tex.repeat.set(1.5, 9); tex.needsUpdate = true;
    return pbr(0x454a78, facade, facadeRelief, { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.05 * DIM }, tex.repeat);
  });
  const rows = [-52, -41, -30, -20, -10, 0, 10, 20, 30];
  rows.forEach((z, r) => {
    for (let i = 0; i < 18; i++) {
      const side = sides[(i + r) % sides.length], roof = roofs[(i * 7 + r) % roofs.length];
      const w = 4 + Math.random() * 3.5, d = 4 + Math.random() * 3.5;
      const m = box(w, 50, d, [side, side, roof, roof, side, side], 0, 0, z + Math.random() * 2);
      // embaixo do caminho e na frente dele os prédios são bem baixos, para não tapar a jogada
      const depth = z >= 0 ? 24 + Math.random() * 8 : 15 + Math.random() * 12;
      m.userData = { base: i * 11 + r * 4.3 + Math.random() * 3, depth, z: m.position.z };
      city.push(m);
    }
  });
}

// alvo de EVA: fosco, granulado e sem luz própria (um pouco mais escuro para o sol não estourar)
const evaMats = new Map();
let evaGrain;
function eva(color) {
  if (!evaMats.has(color)) {
    evaGrain = evaGrain || detail(128, 1.6, () => Math.random(), 3, 3);
    const tone = color === 0xffffff ? new THREE.Color(0xffffff).multiplyScalar(1.7) : new THREE.Color(0xff9a10).multiplyScalar(1.25);
    const mat = new THREE.MeshStandardMaterial({ color: tone, roughness: 1, metalness: 0, envMapIntensity: .2, normalMap: evaGrain });
    mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = 0.0;'); };
    evaMats.set(color, mat);
  }
  return evaMats.get(color);
}

/* ---------- Telhados ---------- */
let platforms = [];
function makePlatform(x, top, w, theme) {
  const g = new THREE.Group(); g.position.set(x, top, 0); scene.add(g);
  const t = THEMES[theme], tex = winTex[theme].clone();
  tex.repeat.set(Math.max(1, Math.round(w / 2)) / 2, 14); tex.needsUpdate = true;
  const wall = pbr(new THREE.Color(t.wall).lerp(new THREE.Color(0x77789a), .35).multiplyScalar(1.25), facade, facadeRelief, { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.3 * DIM }, tex.repeat);
  box(w, 60, 4, wall, 0, -30.35, 0, g);
  const slab = pbr(t.roof, roofSet, roofRelief);
  box(w + .25, .35, 4.25, slab, 0, -.17, 0, g);
  const rings = new THREE.Group(); rings.position.y = .02; g.add(rings);
  [[.42, 0xffffff], [.3, 0xFDA41D], [.14, 0xffffff]].forEach(([r, c], i) => {
    const d = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w * r, 1.9 * r / .42), 32), eva(c));
    d.receiveShadow = true;
    d.rotation.x = -Math.PI / 2; d.position.y = i * .012; rings.add(d);
  });
  const p = { g, rings, x, top, w, baseX: x, baseTop: top, move: null, t: Math.random() * TAU, tex, wall, slab };
  platforms.push(p); return p;
}
function removePlatform(p) {
  if (p.dispose) return p.dispose(); // veículos
  scene.remove(p.g); p.tex.dispose(); freeMaterial(p.wall); freeMaterial(p.slab);
}
const avenue = createAvenue(scene, eva);
const harbor = createHarbor(scene, eva, normalMap, renderer);
const site = createSite(scene, eva, normalMap, renderer);
const nightEnv = scene.environment;
const HARBOR = { zenith: 0x1c62c4, glow: 0xffd9a8, sky: 0x86c4ea };
const WORKSKY = { zenith: 0x3a5fb0, glow: 0xffb066, sky: 0xf3b98a }; // fim de tarde no canteiro
const AVENUE = { zenith: 0x2c2068, glow: 0xffb04a, sky: 0xd4665a };

/* ---------- Personagem: boneco de borracha ---------- */
// reflexos de "estúdio" que dão o brilho macio da borracha
const envMap = (() => {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x4a4a80);
  const panel = (color, power, x, y, z, size) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }));
    m.position.set(x, y, z); room.add(m);
  };
  panel(0xffffff, 5, -4, 7, 5, 2.2); panel(0x7fb8ff, 2.5, 8, 1, -2, 2.5); panel(0xff9be0, 2, -7, -1, -5, 2.5); panel(0xffd9a0, 1.5, 2, -8, 3, 3);
  const gen = new THREE.PMREMGenerator(renderer);
  const t = gen.fromScene(room, .04).texture; gen.dispose(); return t;
})();
/* Cada parte tem o seu próprio material; "borracha" é só o jeito de se mexer. */
function detail(size, strength, height, repeatX = 1, repeatY = 1) { // normal map a partir de pontos (x, y)
  const t = normalMap(size, strength, g => {
    const img = g.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const v = clamp(height(x, y), 0, 1) * 255, k = (y * size + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  t.repeat.set(repeatX, repeatY); return t;
}
const surface = (color, o) => new THREE.MeshPhysicalMaterial({ color, envMap, envMapIntensity: .6, ...o });
// cabelo: fios (relevo e tons) com reflexo alongado na direção dos fios
const strands = Float32Array.from({ length: 128 }, () => Math.random());
const strandAt = (x, y) => strands[(x + Math.round(Math.sin(y / 128 * TAU) * 3) + 128) % 128];
const strandColor = paintTexture(128, false, g => {
  for (let x = 0; x < 128; x++) { const v = Math.round(110 + strands[x] * 145); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 128); }
});
strandColor.colorSpace = THREE.SRGBColorSpace; strandColor.repeat.set(3, 1);
const hair = surface(0x5a2f22, { map: strandColor, normalMap: detail(128, 3, strandAt, 3, 1), roughness: .42, anisotropy: .85, anisotropyRotation: Math.PI / 2,
  sheen: .5, sheenColor: new THREE.Color(0xffb073), sheenRoughness: .35 });
// pele: lisa, fosca, com poros quase invisíveis e um brilho quente nas bordas
const skin = surface(0xf2ab85, { normalMap: detail(128, .5, () => .5 + (Math.random() - .5) * .5, 2, 2), roughness: .58,
  sheen: .35, sheenColor: new THREE.Color(0xff8a70), sheenRoughness: .6, emissive: 0xf2ab85, emissiveIntensity: .06 });
// tênis: couro granulado; fones: plástico liso
const shoe = surface(0xf4f1ff, { normalMap: detail(128, 1.4, () => Math.random(), 2, 2), roughness: .5, clearcoat: .25 });
const orange = surface(0xff9d14, { roughness: .28, clearcoat: .8, clearcoatRoughness: .15, emissive: 0xff9d14, emissiveIntensity: .08 });
const white = surface(0xffffff, { roughness: .12, clearcoat: 1 }), pupil = surface(0x1d1030, { roughness: .1, clearcoat: 1 });

/* ---------- Moletom e jeans: dobras (relevo), sombreamento (AO) e cor ---------- */
// altura do tecido em cada ponto: u dá a volta no membro (sem emenda), v vai de baixo para cima
function foldHeight(kind, u, v) {
  const a = u * TAU;
  const band = (center, width) => Math.exp(-(((v - center) / width) ** 2));
  const wave = (freq, k, phase) => Math.pow(.5 + .5 * Math.sin(v * freq + Math.sin(a * k + phase) * 2.2 + Math.sin(a * (k + 2)) * .8), 2.2);
  if (kind === 'torso') return .5 + (wave(46, 2, 0) - .35) * (band(.24, .13) + .12) * .8      // sobra de pano na cintura
    + (wave(27, 3, 2) - .35) * band(.56, .11) * .45;                                           // puxões embaixo do braço
  if (kind === 'sleeve') return .5 + (wave(31, 2, 1) - .35) * (band(.3, .17) * .75 + .06);       // cotovelo
  return .5 + (wave(44, 1, 4) - .35) * (band(.22, .1) + band(.8, .12) * .6) * .7;              // joelho e barra
}
function fabric(kind, color, extra) {
  const size = 256;
  const paintPixels = fn => g => {
    const img = g.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const v = clamp(fn(x / size, 1 - y / size, x, y), 0, 1) * 255, k = (y * size + x) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  };
  // trama: malha no moletom, sarja em diagonal no jeans
  const knit = kind === 'pants' ? (x, y) => ((x + y) % 6 < 3 ? .04 : -.04) : (x, y) => ((x % 4 < 2) !== (y % 4 < 2) ? .025 : -.025);
  const normal = normalMap(size, 7, paintPixels((u, v, x, y) => foldHeight(kind, u, v) + knit(x, y)));
  const shade = (u, v) => { // fundo das dobras e pontas do membro ficam mais escuros
    const h = foldHeight(kind, u, v), ends = Math.min(1, Math.min(v, 1 - v) * 5);
    return clamp(.45 + h * 1.1, .35, 1) * (.72 + .28 * ends);
  };
  const ao = paintTexture(size, false, paintPixels(shade));
  const map = paintTexture(size, false, paintPixels((u, v, x, y) => .45 + .55 * shade(u, v) + knit(x, y) * 1.6 + (Math.random() - .5) * .09));
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshPhysicalMaterial({ color, map, aoMap: ao, aoMapIntensity: 1, normalMap: normal, normalScale: new THREE.Vector2(1.2, 1.2),
    roughness: .9, sheen: kind === 'pants' ? .35 : .8, sheenRoughness: .55, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), .45),
    envMap, envMapIntensity: .4, emissive: color, emissiveIntensity: .08, ...extra });
}
const sweat = fabric('torso', 0xa45cff), sleeve = fabric('sleeve', 0xa45cff), jeans = fabric('pants', 0x22a6ff);
// dobras que também mudam o contorno, não só a luz
function wrinkle(mesh, kind, amount) {
  const g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const d = (foldHeight(kind, uv.getX(i), uv.getY(i)) - .5) * amount;
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * d, pos.getY(i) + nor.getY(i) * d, pos.getZ(i) + nor.getZ(i) * d);
  }
}
const cloth = (r, len, m, y, parent, kind, amount) => {
  const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 12, 48, 16), m); c.position.y = y; parent.add(c);
  wrinkle(c, kind, amount); return c;
};
const hero = new THREE.Group(), body = new THREE.Group();
const fit = new THREE.Group(); // deixa o boneco menor sem tirar os pés do chão
scene.add(hero); hero.add(fit); fit.add(body);
const ball = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1) => {
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); parent.add(b); return b;
};
const capsule = (r, len, m, y, parent) => {
  const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), m); c.position.y = y; parent.add(c); return c;
};
const hips = new THREE.Group(); hips.position.y = -.1; body.add(hips);
ball(.27, jeans, 0, .02, 0, hips, .95, .85, 1.1);
const torso = new THREE.Group(); hips.add(torso);
cloth(.31, .26, sweat, .36, torso, 'torso', .05).scale.set(.95, 1, 1.12);
const ring = (r, tube, m, x, y, z, parent, sx = 1, sz = 1) => {
  const t = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 36), m);
  t.rotation.x = Math.PI / 2; t.position.set(x, y, z); t.scale.set(sx, sz, 1); parent.add(t); return t;
};
ring(.268, .045, sleeve, 0, .09, 0, torso, .95, 1.12);        // barra canelada
ball(.19, sleeve, -.21, .68, 0, torso, .75, .55, 1.3);         // capuz caído nas costas
// corujinha da Kruuj nas costas: o canal alfa da imagem recorta o desenho
const owl = new THREE.TextureLoader().load('./coruja.png', () => emblem.visible = true);
owl.colorSpace = THREE.SRGBColorSpace; owl.anisotropy = 8;
const emblem = new THREE.Mesh(new THREE.CylinderGeometry(.346, .346, .41, 32, 1, true, Math.PI * 1.5 - .41, .82),
  new THREE.MeshStandardMaterial({ map: owl, emissive: 0xffffff, emissiveMap: owl, emissiveIntensity: .35, roughness: .75, alphaTest: .45 }));
emblem.visible = false;
emblem.position.y = .35; emblem.scale.set(.95, 1, 1.12); torso.add(emblem);
const head = new THREE.Group(); head.position.y = .98; torso.add(head);
ball(.32, skin, 0, 0, 0, head);
const cap = new THREE.Mesh(new THREE.SphereGeometry(.34, 32, 20, 0, TAU, 0, Math.PI * .55), hair); cap.rotation.z = .55; head.add(cap);
for (let i = 0; i < 9; i++) { // mechas soltas
  const tuft = new THREE.Mesh(new THREE.ConeGeometry(.075, .2, 10), hair), a = (i - 4) * .2;
  tuft.position.set(.14 - Math.abs(a) * .12, .31 - Math.abs(a) * .06, Math.sin(a) * .25);
  tuft.rotation.set(a * .9, 0, -.9 - (i % 3) * .18); head.add(tuft);
}
for (const z of [-.32, .32]) ball(.13, orange, -.02, 0, z, head, 1, 1.15, .7);
const band = new THREE.Mesh(new THREE.TorusGeometry(.34, .045, 10, 28, Math.PI), orange); band.position.x = -.02; band.rotation.y = Math.PI / 2; head.add(band);
for (const z of [-.11, .11]) { ball(.075, white, .28, .02, z, head, .6, 1, .9); ball(.038, pupil, .325, .02, z, head, .6, 1.15, 1); }
// sorriso
const smileGeo = new THREE.TorusGeometry(.085, .016, 8, 20, Math.PI * .8); smileGeo.rotateZ(Math.PI * 1.1); smileGeo.rotateY(Math.PI / 2);
const smile = new THREE.Mesh(smileGeo, pupil); smile.position.set(.305, -.08, 0); head.add(smile);
function limb(parent, x, y, z, l, r, m1, m2, kind) {
  const a = new THREE.Group(); a.position.set(x, y, z); parent.add(a);
  cloth(r, l - r * .6, m1, -l / 2, a, kind, r * .17);
  const b = new THREE.Group(); b.position.y = -l; a.add(b);
  ball(r * .9, m2, 0, 0, 0, b);
  cloth(r * .92, l - r, m2, -l / 2, b, kind, r * .17);
  return [a, b];
}
const legs = [-.18, .18].map(z => {
  const [a, b] = limb(hips, 0, 0, z, .5, .15, jeans, jeans, 'pants');
  ring(.125, .034, jeans, 0, -.39, 0, b);
  ball(.15, shoe, .08, -.45, 0, b, 1.45, .85, 1.1); return [a, b];
});
const arms = [-.43, .43].map(z => {
  const [a, b] = limb(torso, 0, .56, z, .37, .12, sleeve, sleeve, 'sleeve');
  ring(.095, .034, sleeve, 0, -.33, 0, b);
  ball(.125, skin, 0, -.43, 0, b); return [a, b];
});

hero.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });


/* pontos do corpo (nó, altura local, raio) para ele nunca atravessar o chão quando cai */
const SKIN = [[head, 0, .34], [torso, .36, .34], [torso, 0, .29],
  ...arms.map(a => [a[1], -.43, .13]), ...legs.flatMap(l => [[l[1], -.45, .14], [l[1], 0, .14]])];
const low = new THREE.Vector3();
function restOn(floor) {
  hero.updateMatrixWorld(true);
  let min = Infinity;
  for (const [node, y, r] of SKIN) min = Math.min(min, low.set(0, y, 0).applyMatrix4(node.matrixWorld).y - r * fit.scale.x);
  if (min < floor) hero.position.y += floor - min;
}

/* [coxa, joelho, tronco, braço, cotovelo] */
const POSES = {
  idle: [.05, -.1, -.05, .15, .25], crouch: [1.15, -1.95, -.65, -.9, .5],
  air: [.25, -.35, .08, 2.7, .2], tuck: [2.05, -2.35, -.65, 1.15, 1.3], fall: [.7, -.5, .5, 2.2, -.4], limp: [.35, -.5, .05, 1.7, .5],
};
// molas: as juntas passam um pouco do ponto e balançam, como borracha
let pose = [...POSES.idle], poseVel = [0, 0, 0, 0, 0], squash = 0, squashVel = 0;
const J = { lean: 0, leanV: 0, side: 0, sideV: 0 }; // balanço de gelatina
function setPose(name, dt) {
  const t = POSES[name];
  pose = pose.map((v, i) => {
    poseVel[i] += ((t[i] - v) * 320 - poseVel[i] * 17) * dt;
    return v + poseVel[i] * dt;
  });
  const [th, kn, to, ar, el] = pose;
  // braços e pernas soltos balançam junto com a gelatina
  const jiggle = J.leanV + (S.mode === 'fail' && S.fail === 'stuck' ? S.rotV : 0);
  legs.forEach(([a, b]) => { a.rotation.z = th; b.rotation.z = kn; });
  arms.forEach(([a, b], i) => { a.rotation.z = ar + jiggle * .22; a.rotation.x = (i ? -1 : 1) * .12 + J.sideV * .12; b.rotation.z = el; });
  torso.rotation.z = to + J.leanV * .07; torso.rotation.x = J.sideV * .06;
  head.rotation.z = -poseVel[2] * .05 - J.leanV * .1; head.rotation.x = -J.sideV * .1;
  // achata e estica o corpo
  const rest = name === 'crouch' ? -.14 * S.power : 0;
  squashVel += ((rest - squash) * 240 - squashVel * 7) * dt;
  squash = clamp(squash + squashVel * dt, -.35, .35);
  body.scale.set(1 - squash * .6, 1 + squash, 1 - squash * .6);
  const grounded = name === 'idle' || name === 'crouch';
  body.position.y = grounded ? -(1 - (.5 * Math.cos(th) + .5 * Math.cos(th + kn))) + squash * 1.1 : 0;
}

/* ---------- Estrela, mira e partículas ---------- */
// estrela dourada de cinco pontas, com volume e cantos chanfrados
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .16 : .4;
  starShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
}
const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: .06, bevelEnabled: true, bevelThickness: .045, bevelSize: .03, bevelSegments: 3 });
starGeo.center();
const star = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: 0xffc21a, metalness: .75, roughness: .24, emissive: 0xff9500, emissiveIntensity: .45 }));
scene.add(star);
const dots = Array.from({ length: 22 }, () => {
  const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 }));
  scene.add(d); d.visible = false; return d;
});
const parts = [];
function spriteTexture(paint) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  paint(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const glowDot = (g, x, y, r, a) => {
  const grd = g.createRadialGradient(x, y, 0, x, y, r);
  grd.addColorStop(0, `rgba(255,255,255,${a})`); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
};
const puffTex = spriteTexture(g => { // fumacinha irregular
  for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, d = Math.random() * 15; glowDot(g, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 9 + Math.random() * 8, .34); }
});
const sparkTex = spriteTexture(g => { // brilho de quatro pontas
  glowDot(g, 32, 32, 14, 1);
  g.fillStyle = '#fff'; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 31; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
  g.fill();
});
function particle(obj, o) {
  if (obj.isSprite) obj.layers.set(1); // desenhado por cima, senão o céu o apaga
  scene.add(obj);
  parts.push({ obj, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, life: .7, age: 0, size: .4, grow: 0, alpha: 1, spin: 0, ...o });
}
function sprite(tex, color, x, y, z, additive) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, toneMapped: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.position.set(x, y, z); return s;
}
const ringGeo = new THREE.RingGeometry(.82, 1, 48);
function shockwave(x, y, z, color, size, delay = 0) {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y + .08, z); m.visible = false;
  particle(m, { size: .35, grow: size, life: .45, age: -delay, alpha: .6, ring: true });
}
function dust(x, y, z, n, power) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + Math.random() * .5, v = (1.8 + Math.random() * 2.6) * power;
    particle(sprite(puffTex, Math.random() < .5 ? 0xd9d2ff : 0xa99fd6, x + Math.cos(a) * .3, y + .12, z + Math.sin(a) * .3),
      { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: .3 + Math.random() * .9, drag: 4.5, life: .55 + Math.random() * .4, size: .35 + Math.random() * .3, grow: .9, alpha: .7, spin: (Math.random() - .5) * 2 });
  }
}
function sparks(x, y, z, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = 2 + Math.random() * 4.5;
    particle(sprite(sparkTex, i % 3 ? color : 0xffffff, x, y, z, true),
      { vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 2.5 + Math.random() * 4.5, g: 11, drag: 1.2, life: .6 + Math.random() * .5, size: .28 + Math.random() * .35, spin: (Math.random() - .5) * 8 });
  }
}
// brilho em volta da estrela e o "+50" que sobe quando ela é pega
const starGlow = sprite(spriteTexture(g => glowDot(g, 32, 32, 32, .9)), 0xffb400, 0, 0, 0, true);
starGlow.scale.set(1.45, 1.45, 1); starGlow.layers.set(1); star.add(starGlow);
const plus50 = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.font = '900 120px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#1A214C'; g.strokeText('+50', 128, 128);
  g.fillStyle = '#ffd23f'; g.fillText('+50', 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
// pisou no chão: onda, poeira e, na mosca, faíscas
function impact(x, y, z, bull, power = 1) {
  shockwave(x, y, z, bull ? 0xffc12e : 0xe8e0ff, 1.7 * power);
  dust(x, y, z, Math.round(14 * power), power);
  if (bull) { shockwave(x, y, z, 0xffffff, 2.5, .12); sparks(x, y + .2, z, 0xffc12e, 26); }
}
// os efeitos do aquecimento ficam guardados: assim o vídeo não precisa prepará-los de novo no meio do jogo
function dropParticle(q) { scene.remove(q.obj); if (!q.keep) q.obj.material.dispose(); }
function clearEffects() { parts.forEach(dropParticle); parts.length = 0; site.clear(); }
let warmed = false;
function warm() {
  const n = parts.length;
  impact(S.x, cur.top, 0, true); particle(sprite(plus50, 0xffffff, S.x, cur.top + 1.5, 0), { life: 1 });
  if (!warmed) parts.slice(n).forEach(q => q.keep = true);
  warmed = true;
  if (S.map === 'obras') site.crash(S.x, 0);
  if (S.map === 'porto') harbor.splash(S.x + 2, 0);
}
function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i], o = q.obj; q.age += dt;
    if (q.age < 0) continue;
    const t = q.age / q.life;
    if (t >= 1) { dropParticle(q); parts.splice(i, 1); continue; }
    o.visible = true;
    const slow = Math.exp(-q.drag * dt);
    q.vx *= slow; q.vz *= slow; q.vy = q.vy * slow - q.g * dt;
    o.position.x += q.vx * dt; o.position.y += q.vy * dt; o.position.z += q.vz * dt;
    const size = q.size + q.grow * (1 - (1 - t) * (1 - t));
    o.scale.set(size, size, q.ring ? 1 : size);
    o.material.opacity = q.alpha * (1 - t * t);
    if (!q.ring) o.material.rotation += q.spin * dt;
  }
}

/* ---------- Estado ---------- */
const S = { map: 'telhados', mode: 'title', x: 0, y: STAND, z: 0, vx: 0, vy: 0, rot: 0, w: 0, holding: false, charge: 0, power: 0,
  score: 0, lives: 3, jumps: 0, streak: 0, flips: 0, bestFlips: 0, timer: 0, theme: 0, used: false, gotStar: false, tucked: false };
let cur, next, paused = false, shake = 0, msgTimer = 0, shakeTime = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; // respeita quem pede menos movimento
const MAPS = { telhados: { name: 'Telhados', unit: 'Telhado', key: 'ksm_best' }, avenida: { name: 'Avenida', unit: 'Veículo', key: 'ksm_best_avenida' }, porto: { name: 'Porto', unit: 'Carga', key: 'ksm_best_porto' }, obras: { name: 'Obras', unit: 'Piso', key: 'ksm_best_obras' } };
let chosen = 'telhados';
try { if (MAPS[localStorage.getItem('ksm_map')]) chosen = localStorage.getItem('ksm_map'); } catch (e) {}
const stored = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; } };
const keep = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };
const stats = Object.assign({ flips: 0, doubles: 0, bulls: 0, stars: 0, roofs: 0, vehicles: 0, cargo: 0, streak: 0, record: 0 }, stored('ksm_stats', {}));
const rank = Object.assign({ telhados: [], avenida: [], porto: [], obras: [] }, stored('ksm_rank', {}));
let runId = 0;
function saveRun() { // guarda a partida no ranking deste aparelho
  keep('ksm_stats', stats);
  if (!S.score) return;
  const list = rank[S.map].filter(r => r.id !== runId);
  list.push({ id: runId, score: S.score, jumps: S.jumps });
  rank[S.map] = list.sort((a, b) => b.score - a.score).slice(0, 5);
  keep('ksm_rank', rank);
  if (S.score > bestOf(S.map)) keep(MAPS[S.map].key, S.score);
}
const ACHIEVEMENTS = [
  ['Primeiro mortal', 'Aterrisse um salto mortal', 'flips', 1], ['Duplo na veia', 'Faça um mortal duplo', 'doubles', 1],
  ['Na mosca', 'Faça 10 pousos perfeitos', 'bulls', 10], ['Caçador de estrelas', 'Pegue 25 estrelas', 'stars', 25],
  ['Dono dos telhados', 'Passe por 30 telhados', 'roofs', 30], ['Sem freio', 'Pule em 20 veículos', 'vehicles', 20], ['Lobo do mar', 'Pouse em 20 cargas no porto', 'cargo', 20], ['Mestre de obras', 'Faça 20 pousos no canteiro', 'site', 20],
  ['Embalado', 'Acerte 5 no centro seguidas', 'streak', 5], ['Lenda', 'Faça 5000 pontos numa partida', 'record', 5000],
];
function fillRank() {
  $('rank-list').innerHTML = Object.keys(MAPS).map(m => `<div><h3>${MAPS[m].name}</h3>${rank[m].length
    ? '<ol>' + rank[m].map(r => `<li><b>${Number(r.score) || 0}</b> <span>${Number(r.jumps) || 0} ${MAPS[m].unit.toLowerCase()}s</span></li>`).join('') + '</ol>'
    : '<p>Nenhuma partida ainda</p>'}</div>`).join('');
}
function fillAchievements() {
  $('ach-list').innerHTML = ACHIEVEMENTS.map(([name, text, key, goal]) => {
    const v = Math.min(goal, Number(stats[key]) || 0);
    return `<li class="${v >= goal ? 'done' : ''}"><b>${name}</b><span>${text}</span><i>${v}/${goal}</i></li>`;
  }).join('');
}
const bestOf = map => { try { return +localStorage.getItem(MAPS[map].key) || 0; } catch (e) { return 0; } };

let turned = 1, breath = 0;
const coverAt = new THREE.Vector3();
// pose de salto da capa: uma perna à frente, outra atrás e os braços abertos
function coverPose(dt) {
  breath += dt;
  const sway = Math.sin(breath * 1.8) * .07;
  legs[0][0].rotation.set(.12, 0, 1.05 + sway); legs[0][1].rotation.z = -1.5;
  legs[1][0].rotation.set(-.2, 0, -.55 - sway); legs[1][1].rotation.z = -1.25;
  arms.forEach(([a, b], i) => { a.rotation.set((i ? -1 : 1) * (1.75 + sway), 0, i ? .25 : .7); b.rotation.z = .35; });
  torso.rotation.z = -.1; body.position.y = 0; body.scale.set(1, 1, 1);
}
// risco de vento que sai do telhado e segue o boneco
const trail = new THREE.Group(); trail.visible = false; scene.add(trail);
[[.16, .3, 0], [.07, .5, .35], [.04, .4, -.4]].forEach(([radius, alpha, z]) => {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.4, -2.6, z), new THREE.Vector3(-2.6, -.6, z), new THREE.Vector3(-.75, -.55, z * .5));
  const geo = new THREE.TubeGeometry(curve, 40, radius, 8), pos = geo.attributes.position, colors = [], p = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const t = Math.floor(i / 9) / 40, k = Math.sin(t * Math.PI) ;
    curve.getPointAt(t, c); p.fromBufferAttribute(pos, i).sub(c).multiplyScalar(.2 + k).add(c);
    pos.setXYZ(i, p.x, p.y, p.z); colors.push(.55 * k, .75 * k, k);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: alpha, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.layers.set(1); trail.add(m);
});
const velocity = p => { const v = 8 + p * 9; return [v * Math.cos(ANG), v * Math.sin(ANG)]; };
const rand = (a, b) => a + Math.random() * (b - a);

function placeStar(p) {
  const [vx, vy] = velocity(p), ts = vy / G;
  star.position.set(S.x + vx * ts, S.y + vy * ts - G * ts * ts / 2, 0);
  S.gotStar = false; S.ideal = p;
}
function newVehicle() {
  const n = S.jumps;
  const kind = n < 2 ? 'onibus' : n < 4 ? 'caminhao' : ['onibus', 'caminhao', 'van', 'van'][Math.floor(Math.random() * 4)];
  const v = VEHICLES[kind], wish = n < 3 ? 0 : Math.min(2.2, (n - 2) * .35);
  // o mais perto que o próximo veículo pode chegar sem encostar no atual
  const closest = cur.x + front(cur.type) + GAP + rear(kind);
  const dTop = v.top - cur.top;
  let p = n < 3 ? .55 : rand(.4, .78), d;
  for (;;) {
    const [vx, vy] = velocity(p);
    d = vx * (vy + Math.sqrt(vy * vy - 2 * G * dTop)) / G;
    if (S.x + d - wish >= closest || p >= 1) break;
    p += .02;
  }
  d = Math.max(d, closest - S.x);
  const amp = Math.min(wish, S.x + d - closest); // vai e vem só no espaço livre
  next = avenue.vehicle(S.x + d, kind, v.colors[Math.floor(Math.random() * v.colors.length)]);
  platforms.push(next);
  if (amp) next.move = { axis: 'x', amp, speed: Math.min(1.7, .75 + n * .06) };
  placeStar(p); star.visible = n >= 2;
  if (n === 3) say('Atenção!', 'Os veículos vão e vêm', 1.8);
}
// roteiro do porto: [onde pousar, altura]. Começa no chão do pátio, sobe, pula lá de cima e só então chega à água.
const YARD = [
  ['chao', 0], ['conteiner', 1.75], ['conteiner', 3.5], ['conteiner', 5.25], ['conteiner', 7],
  ['conteiner', 1.75], ['conteiner', 5.25], ['guindaste', 7], ['conteiner', 8.75], ['conteiner', 1.75],
  ['barcaca', 2.7], ['barcaca', 2.7], ['conteiner', 7], ['barcaca', 2.7], ['guindaste', 5.25],
];
const CALLS = { 1: ['Sobe!', 'Pilhas de contêineres'], 5: ['Lá de cima!', 'Segure menos e controle o giro'], 7: ['Guindaste!', 'A carga balança'], 9: ['Salto gigante!', 'Do topo até embaixo'], 10: ['Agora é na água!', 'As barcaças sobem e descem'] };
function nextCargo(n) {
  if (n < YARD.length) return YARD[n];
  const kind = ['barcaca', 'conteiner', 'guindaste', 'conteiner'][Math.floor(Math.random() * 4)];
  if (kind === 'barcaca') return [kind, 2.7];
  const level = clamp(Math.round(cur.top / 1.75) + Math.floor(rand(-3, 2.99)), 2, 5); // sobe no máximo dois andares
  return [kind, level * 1.75];
}
function newCargo() {
  const n = S.jumps, [kind, top] = nextCargo(n);
  const w = CARGO[kind].w - (n < 8 ? 0 : Math.min(1.4, (n - 7) * .12));
  const swing = kind === 'guindaste' ? Math.min(2, .6 + (n - 6) * .15) : 0;
  const closest = cur.x + cur.w / 2 + (CARGO[cur.type]?.pad ?? .1) + 1.3 + w / 2 + CARGO[kind].pad;
  const dTop = top - cur.top;
  let p = n < 3 ? .55 : rand(.4, .75), d;
  while (p < 1 && (velocity(p)[1] ** 2) - 2 * G * dTop < 25) p += .02; // força suficiente para subir
  for (;;) {
    const [vx, vy] = velocity(p);
    d = vx * (vy + Math.sqrt(vy * vy - 2 * G * dTop)) / G;
    if (S.x + d - swing >= closest || p >= 1) break;
    p += .02;
  }
  d = Math.max(d, closest - S.x);
  // as barcaças só flutuam depois da beira do cais
  if (kind === 'barcaca' && S.x + d - w / 2 - 1 < harbor.shore) harbor.shore = cur.x + cur.w / 2 + .6;
  next = harbor.cargo(S.x + d, kind, top, w);
  platforms.push(next);
  const amp = Math.min(swing, S.x + d - closest);
  if (amp > 0) next.move = { axis: 'x', amp, speed: Math.min(1.6, .8 + n * .04) };
  else if (kind === 'barcaca') next.move = { axis: 'y', amp: .4, speed: 1.6 };
  placeStar(p); star.visible = n >= 2;
  if (CALLS[n]) say(CALLS[n][0], CALLS[n][1], 1.9);
}
// roteiro das obras: sobe do chão do canteiro até as vigas, com elevador e cargas penduradas no caminho
const WORKS = [
  ['chao', 0], ['blocos', 1.5], ['blocos', 3], ['escritorio', 3], ['andaime', 4.5],
  ['andaime', 6.5], ['laje', 6], ['elevador', 5], ['viga', 7.5], ['viga', 9],
  ['escritorio', 3], ['andaime', 6], ['guindaste', 7], ['viga', 9], ['blocos', 1.5],
  ['elevador', 4.5], ['laje', 6], ['guindaste', 7.5],
];
const SITE_CALLS = { 1: ['Sobe!', 'Do canteiro para o alto'], 4: ['Andaime!', 'Cuidado com a altura'], 7: ['Elevador de obra!', 'Ele sobe e desce'], 8: ['Nas vigas!', 'Aço puro'], 10: ['Salto gigante!', 'Lá embaixo no escritório'], 12: ['Guindaste!', 'A carga balança'] };
function nextPiece(n) {
  if (n < WORKS.length) return WORKS[n];
  const kind = ['andaime', 'laje', 'viga', 'guindaste', 'elevador', 'blocos', 'escritorio'][Math.floor(Math.random() * 7)];
  const level = clamp(Math.round(cur.top / 1.5) + Math.floor(rand(-3, 2.99)), 2, 6); // sobe no máximo dois andares
  return [kind, level * 1.5];
}
function newPiece() {
  const n = S.jumps, [kind, top] = nextPiece(n);
  const w = SITE[kind].w - (n < 8 ? 0 : Math.min(1.3, (n - 7) * .11));
  const swing = kind === 'guindaste' ? Math.min(2, .7 + (n - 10) * .1) : 0;
  const closest = cur.x + cur.w / 2 + (SITE[cur.type]?.pad ?? .1) + 1.3 + w / 2 + SITE[kind].pad;
  const dTop = top - cur.top;
  let p = n < 3 ? .55 : rand(.4, .75), d;
  while (p < 1 && (velocity(p)[1] ** 2) - 2 * G * dTop < 25) p += .02;
  for (;;) {
    const [vx, vy] = velocity(p);
    d = vx * (vy + Math.sqrt(vy * vy - 2 * G * dTop)) / G;
    if (S.x + d - swing >= closest || p >= 1) break;
    p += .02;
  }
  d = Math.max(d, closest - S.x);
  next = site.cargo(S.x + d, kind, top, w);
  platforms.push(next);
  const amp = Math.min(swing, S.x + d - closest);
  if (amp > 0) next.move = { axis: 'x', amp, speed: Math.min(1.5, .8 + n * .03) };
  else if (kind === 'elevador') next.move = { axis: 'y', amp: .8, speed: 1.2 };
  placeStar(p); star.visible = n >= 2;
  if (SITE_CALLS[n]) say(SITE_CALLS[n][0], SITE_CALLS[n][1], 1.9);
}
// quanto mais longe, menor o centro: de 0,75 m nos primeiros pulos a 0,3 m
function zones() {
  const k = clamp((S.jumps - 2) / 11, 0, 1);
  return { perfect: .75 - .45 * k, good: 1.15 - .45 * k };
}
const disc = new THREE.CircleGeometry(1, 40);
// o alvo é desenhado do tamanho real: branco vale "bom", laranja vale "perfeito"
function paintTarget(p) {
  // um raio só para cada faixa (círculo perfeito), e a pontuação usa exatamente o que está desenhado
  const all = zones(), limit = p.w / 2 - .05, z = { perfect: Math.min(all.perfect, limit), good: Math.min(all.good, limit) };
  p.zones = z;
  p.rings.children.slice().forEach(c => p.rings.remove(c));
  [[z.good, 0xffffff], [z.perfect, 0xfda41d], [z.perfect * .34, 0xffffff]].forEach(([r, color], i) => {
    const d = new THREE.Mesh(disc, eva(color)); d.rotation.x = -Math.PI / 2; d.position.y = i * .009; d.receiveShadow = true;
    d.scale.setScalar(r); p.rings.add(d);
  });
}
function newTarget() {
  buildTarget(); paintTarget(next);
}
function buildTarget() {
  if (S.map === 'avenida') return newVehicle();
  if (S.map === 'obras') return newPiece();
  if (S.map === 'porto') return newCargo();
  const n = S.jumps, theme = Math.floor(n / 5) % THEMES.length;
  const w = n < 3 ? 5.8 - n * .3 : Math.max(2.3, 5 - (n - 3) * .15);
  const dTop = n < 4 ? 0 : rand(-Math.min(6, n * .5), 1.4);
  let p = n < 3 ? .55 : rand(.35, .8), d;
  for (;;) {
    const [vx, vy] = velocity(p);
    d = vx * (vy + Math.sqrt(vy * vy - 2 * G * dTop)) / G;
    const gap = d - w / 2 - (cur.x + cur.w / 2 - S.x);
    if (gap > (n < 3 ? 1.8 : 1.2) || p >= .98) break;
    p += .02;
  }
  next = makePlatform(S.x + d, cur.top + dTop, w, theme);
  if (n >= 7 && n % 2 === 1) next.move = { axis: n % 4 === 1 ? 'x' : 'y', amp: n % 4 === 1 ? 1 : .7, speed: Math.min(2, 1.1 + n * .03) };
  const [vx, vy] = velocity(p), ts = vy / G;
  star.position.set(S.x + vx * ts, S.y + vy * ts - G * ts * ts / 2, 0);
  star.visible = n >= 2; S.gotStar = false;
  S.ideal = p;
  if (theme !== S.theme) { S.theme = theme; say(THEMES[theme].name, 'Fase ' + (Math.floor(n / 5) + 1), 1.8); }
}

function reset() {
  platforms.forEach(removePlatform); platforms = [];
  runId = Date.now();
  Object.assign(S, { x: 0, y: STAND, z: 0, vx: 0, vy: 0, rot: 0, score: 0, lives: 3, jumps: 0, streak: 0, bestFlips: 0, theme: 0, used: false, holding: false, mode: 'ready' });
  const road = S.map === 'avenida';
  if (road) { cur = avenue.vehicle(0, 'onibus', 0x8338fc); cur.rings.visible = false; platforms.push(cur); }
  else if (S.map === 'porto') { harbor.shore = 85; cur = harbor.cargo(0, 'chao', 0, 5.2); cur.rings.visible = false; platforms.push(cur); }
  else if (S.map === 'obras') { cur = site.cargo(0, 'chao', 0, 5.2); cur.rings.visible = false; platforms.push(cur); }
  else cur = makePlatform(0, 0, 5, 0);
  avenue.world.visible = road; harbor.show(S.map === 'porto'); site.show(S.map === 'obras');
  S.y = cur.top + STAND;
  newTarget(); hud();
}

function hud() {
  $('score').textContent = S.score;
  $('sub').textContent = MAPS[S.map].unit + ' ' + S.jumps + (S.streak > 1 ? '  •  Sequência x' + S.streak : '');
  $('lives').innerHTML = '♥'.repeat(S.lives) + '<s>♥</s>'.repeat(Math.max(0, 3 - S.lives));
}
function say(text, small = '', time = 1.3) {
  const m = $('msg'); m.textContent = text;
  if (small) { const s = document.createElement('small'); s.textContent = small; m.appendChild(s); }
  m.classList.add('on'); msgTimer = time;
}
function hint() {
  let t = '';
  if (S.mode === 'ready' && S.jumps < 2) t = 'SEGURE para carregar e SOLTE para pular';
  else if (S.mode === 'charge' && S.jumps < 2) t = 'Solte quando a mira chegar no alvo';
  else if (S.mode === 'air' && S.jumps < 3) t = S.holding ? 'Girando... SOLTE para abrir o corpo' : 'SEGURE para girar';
  if ($('hint').textContent !== t) $('hint').textContent = t;
}

/* ---------- Controles ---------- */
function press() {
  if (paused) return;
  sound.start();
  if (S.mode === 'ready') { S.mode = 'charge'; S.charge = 0; S.power = 0; S.holding = true; }
  else if (S.mode === 'air') S.holding = true;
}
function release() {
  if (!S.holding) return;
  S.holding = false;
  if (S.mode === 'charge') jump();
}
function cancel() { // toque interrompido ou aba escondida: não pula sozinho
  S.holding = false;
  if (S.mode === 'charge') S.mode = 'ready';
}
function jump() {
  if (S.jumps < 2 && Math.abs(S.power - S.ideal) < .11) S.power = S.ideal;
  [S.vx, S.vy] = velocity(S.power);
  S.mode = 'air'; S.rot = 0; S.w = 0; S.flips = 0; S.tucked = false;
  squashVel += 5; chargeSound(null); tone(220, .3, 'square', .09, 700);
}

/* ---------- Resultado do salto ---------- */
function land() {
  const flips = Math.round(S.rot / TAU), err = Math.abs(S.rot - flips * TAU);
  if (err > (S.jumps < 2 ? 1.25 : S.jumps < 6 ? .95 : S.jumps < 12 ? .75 : .6)) return fail('Caiu torto!', true);
  if (flips < 1) return fail('Faltou o giro!', true);
  const off = Math.abs(S.x - next.x), z = next.zones || zones(), clean = err < .25;
  const bull = off <= z.perfect, good = !bull && off <= z.good;
  S.streak = bull ? S.streak + 1 : 0;
  // perfeito multiplica o combo; bom vale o giro; na borda vale a metade
  const mult = bull ? 1 + Math.min(S.streak, 5) : 1;
  const pts = bull ? (flips * 100 + (clean ? 50 : 0)) * mult : good ? flips * 100 + (clean ? 50 : 0) : flips * 50;
  S.score += pts; S.jumps++; S.bestFlips = Math.max(S.bestFlips, flips);
  stats.flips += flips; if (flips > 1) stats.doubles++; if (bull) stats.bulls++;
  stats[{ avenida: 'vehicles', porto: 'cargo', obras: 'site' }[S.map] || 'roofs']++;
  stats.streak = Math.max(stats.streak, S.streak); stats.record = Math.max(stats.record, S.score);
  keep('ksm_stats', stats);
  const name = ['', 'Mortal!', 'Duplo mortal!', 'Triplo mortal!'][flips] || flips + ' mortais!';
  const title = bull ? (S.streak > 1 ? 'COMBO x' + mult + '!' : 'PERFEITO!') : good ? 'Bom!' : 'Na borda!';
  say(title, name + '  +' + pts);
  impact(S.x, next.top, 0, bull);
  tone(130, .18, 'sine', .35, 50);
  if (bull) { // cada perfeito seguido sobe um tom e solta mais estrelas
    const up = Math.pow(2, Math.min(S.streak - 1, 7) / 12);
    [660, 880, 1320].forEach((f, i) => tone(f * up, .2, 'triangle', .15, f * up, i * .07));
    for (let i = 0; i < Math.min(S.streak, 5); i++) sparks(S.x + rand(-.8, .8), next.top + .5 + i * .35, rand(-.6, .6), [0xffd23f, 0xfda41d, 0xc9a4ff, 0x7ad0ff, 0xffffff][i], 8 + i * 3);
    if (S.streak >= 3) tone(1760 * up, .5, 'sine', .1, 2640 * up, .22);
  } else tone(good ? 520 : 300, .2, 'triangle', .14, good ? 780 : 260, .05);
  shake = bull ? Math.min(.75, .45 + S.streak * .06) : .35; squashVel -= 3.5;
  // gruda onde caiu e balança preso pelos pés
  J.lean = clamp(S.rot - flips * TAU, -.6, .6); J.leanV = -2.6 - Math.random(); J.side = 0; J.sideV = (Math.random() < .5 ? -1 : 1) * 2.6;
  squashVel -= 1.5; tone(95, .22, 'sine', .25, 60, .02);
  S.y = next.top + STAND; S.rot = 0; S.holding = false; S.mode = 'ready';
  next.move = null; next.baseX = next.x; next.rings.visible = false;
  cur = next;
  while (platforms.length > 4) removePlatform(platforms.shift());
  newTarget(); hud();
}
function fail(reason, onRoof, floor = next.top) {
  S.mode = 'fail'; S.holding = false; if (S.jumps >= 2) S.lives--; S.streak = 0;
  S.floor = floor; S.fx = 0;
  S.on = !onRoof || floor === 0 ? null : reason === 'Pulo fraco!' ? cur : next; J.lean = J.side = J.leanV = J.sideV = 0;
  const err = S.rot - Math.round(S.rot / TAU) * TAU;
  if (reason === 'Caiu na água!') { splash(); }
  else if (onRoof) {
    // gruda pela parte que tocou o chão e balança, sem perder a forma
    S.fail = 'stuck'; S.timer = 2;
    const c = Math.cos(S.rot);
    S.end = c > .35 ? -STAND : c < -.35 ? 1.2 : 0;   // pés, cabeça ou corpo
    S.rot0 = S.rot; S.rotV = (err > 0 ? 1 : -1) * 4.5;
    S.px = S.x - S.end * Math.sin(S.rot);
    // perto de deitado ou de ponta-cabeça, o peso puxa o corpo um pouco para baixo
    const lying = Math.round((S.rot - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2;
    S.sag = Math.abs(err) < .5 ? 0 : clamp(lying - S.rot, -.6, .6);
    squashVel -= 3; shake = .8; thud(); impact(S.x, floor, 0, false, .85);
  } else if (reason === 'Bateu na parede!') {
    // quica na parede e cai, como um objeto de borracha
    S.fail = 'fall'; S.timer = 2;
    S.x = next.x - next.w / 2 - .42; S.vx = -3; S.vy = Math.max(S.vy * .3, 1.5); S.w = 4;
    squashVel -= 4.5; shake = .95; thud(); sparks(S.x, S.y, .3, 0xc9b8ff, 8);
  } else { S.fail = 'void'; S.timer = 1.3; S.w = 3; shake = .65; tone(300, .45, 'sawtooth', .16, 60); }
  say(reason, '', 1.3); hud();
}
function thud() { tone(150, .2, 'sine', .3, 55); }
function splash() { // mergulho: respingos e o corpo afunda devagar
  S.fail = 'water'; S.timer = 2.2; S.vy = -1.5; S.vx *= .25; shake = .75;
  harbor.splash(S.x, S.z);
  tone(220, .35, 'sine', .3, 60); tone(900, .25, 'triangle', .1, 200, .04); tone(500, .3, 'sine', .08, 900, .25);
}
function failStep(dt) {
  S.timer -= dt;
  if (S.fail === 'water') {
    S.vy += (-.7 - S.vy) * (1 - Math.exp(-dt * 6)); S.y += S.vy * dt; S.x += S.vx * dt; S.vx *= Math.exp(-dt * 3);
    S.rot += S.w * dt; S.w *= Math.exp(-dt * 4);
  }
  else if (S.fail === 'void') { S.x += S.vx * dt; S.y += S.vy * dt; S.vy -= G * dt; S.rot += S.w * dt; }
  else if (S.fail === 'stuck') {
    if (S.on) { S.floor = S.on.top; S.px += S.on.dx || 0; }
    S.rotV += ((S.rot0 + S.sag - S.rot) * 95 - S.rotV * 3.4) * dt; S.rot += S.rotV * dt;
    // o ponto grudado não sai do lugar; o resto do corpo balança em volta dele
    if (S.floor === 0 && S.map === 'avenida') S.px -= SPEED * .55 * dt; // grudado na pista, vai ficando para trás
    S.x = S.px + S.end * Math.sin(S.rot);
    S.y = Math.max(S.floor + .34, S.floor - S.end * Math.cos(S.rot));
  } else {
    S.vy -= G * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.rot += S.w * dt;
    // quica de um prédio para o outro no vão
    const face = next.x - next.w / 2 - .42, back = cur.x + cur.w / 2 + .42;
    if (S.vx > 0 && S.x > face && S.y < next.top) { S.x = face; bump(); }
    else if (S.x > face && S.x < next.x && S.y < next.top && Math.abs(S.z) < 1.5) S.x = face; // a plataforma andou para cima dele
    else if (S.vx < 0 && S.x < back && S.y < cur.top && back < face) { S.x = back; bump(); }
    // chega um pouco para o lado da câmera, para dar para ver a queda
    S.z += (1.9 - S.z) * (1 - Math.exp(-dt * 14));
    if (S.map === 'porto' && S.x > harbor.shore && S.y < .2) splash();
    else if (S.map === 'porto' && S.x <= harbor.shore && S.y < .34) { S.y = .34; S.vy = 0; S.w = 0; S.vx = 0; }
    if (S.map === 'avenida' && S.y < .34) { S.y = .34; S.vy = 0; S.w = 0; S.vx = -SPEED * .55; }
    if (S.map === 'obras' && S.y < .34) { S.y = .34; S.vy = 0; S.w = 0; S.vx = 0; site.crash(S.x, S.z); thud(); shake = .9; }
  }
  if (S.timer <= 0) afterFail();
}
function bump() { S.vx *= -.75; S.w *= -.8; squashVel -= 3.5; thud(); }
function afterFail() {
  if (S.lives > 0) {
    S.mode = 'ready'; S.rot = 0; S.z = 0; S.x = cur.x; S.y = cur.top + STAND;
    clearEffects(); shake = 0;
    // refaz o alvo para o mesmo nível a partir do centro do telhado
    removePlatform(platforms.pop()); newTarget();
  } else gameOver();
}
function gameOver() {
  S.mode = 'over';
  let best = bestOf(S.map);
  const record = S.score > best;
  if (record) best = S.score;
  saveRun();
  $('final').textContent = S.score;
  $('summary').textContent = (record ? 'Novo recorde! ' : 'Recorde: ' + best + '. ') + MAPS[S.map].unit + 's: ' + S.jumps + '. Maior giro: ' + S.bestFlips + 'x.';
  $('cont').hidden = S.used;
  $('over').hidden = false; $('hint').textContent = '';
  sdk('gameplayStop');
}

/* ---------- Simulação ---------- */
function step(dt) {
  for (const p of platforms) {
    const wasX = p.x, wasTop = p.top; p.prevTop = wasTop; p.dx = p.vy = 0;
    if (p.move) {
      p.t += dt * p.move.speed;
      if (p.move.axis === 'x') p.x = p.baseX + Math.sin(p.t) * p.move.amp;
      else p.top = p.baseTop + Math.sin(p.t) * p.move.amp;
      p.g.position.set(p.x, p.top, 0);
      p.dx = p.x - wasX; p.vy = (p.top - wasTop) / dt;
    }
  }
  if (S.mode === 'charge') {
    const speed = Math.min(1.5, .5 + S.jumps * .075);
    S.charge += dt * speed;
    const m = S.charge % 2; S.power = m < 1 ? m : 2 - m;
    chargeSound(S.power);
  } else chargeSound(null);

  if (S.mode === 'air') {
    const before = S.y - STAND;
    S.x += S.vx * dt; S.y += S.vy * dt - G * dt * dt / 2; S.vy -= G * dt;
    const feet = S.y - STAND;
    S.w += ((S.holding ? SPIN : .5) - S.w) * (1 - Math.exp(-dt * (S.holding ? 16 : 11)));
    S.rot += S.w * dt;
    if (!S.holding) { // ajuda: perto de ficar em pé, o corpo se alinha
      const n = Math.round(S.rot / TAU), e = n * TAU - S.rot;
      if (n >= 1 && Math.abs(e) < (S.jumps < 2 ? 1.6 : S.jumps < 6 ? .85 : .5)) S.rot += e * (1 - Math.exp(-dt * (S.jumps < 6 ? 7 : 4.5)));
    }
    const f = Math.floor((S.rot + .6) / TAU);
    if (f > S.flips) { S.flips = f; tone(500 + f * 180, .12, 'sine', .18); }
    if (star.visible && Math.hypot(S.x - star.position.x, S.y - star.position.y) < 1.1) {
      star.visible = false; S.score += 50; stats.stars++; stats.record = Math.max(stats.record, S.score); keep('ksm_stats', stats); hud(); sparks(star.position.x, star.position.y, 0, 0xffd23f, 16);
      particle(sprite(plus50, 0xffffff, star.position.x, star.position.y + .4, 0), { vy: 2.2, drag: 1.6, life: 1.2, size: 2, grow: .6 }); tone(1200, .15, 'sine', .15, 1800);
    }
    const half = next.w / 2;
    if (S.vy < (next.vy || 0) && Math.abs(S.x - next.x) <= half + .2 && feet <= next.top && before >= (next.prevTop ?? next.top) - .25) { S.y = next.top + STAND; land(); }
    else if (S.vy < 0 && Math.abs(S.x - cur.x) <= cur.w / 2 && feet <= cur.top && before >= cur.top - .25) { S.y = cur.top + STAND; fail('Pulo fraco!', true, cur.top); }
    else if (S.x + .3 > next.x - half && S.x < next.x + half && feet < next.top - .25) fail('Bateu na parede!', false);
    else if (S.map === 'porto' && feet <= 0) {
      if (S.x > harbor.shore) fail('Caiu na água!', false); else { S.y = STAND; fail('Caiu no pátio!', true, 0); }
    }
    else if (S.map === 'avenida' && feet <= 0) { S.y = STAND; fail('Caiu na pista!', true, 0); }
    else if (S.map === 'obras' && feet <= 0) { S.y = STAND; site.crash(S.x, 0); fail('Caiu na terra!', true, 0); }
    else if (feet < Math.min(cur.top, next.top) - 9) fail(S.x < next.x ? 'Foi curto!' : 'Passou direto!', false);
  } else if (S.mode === 'fail') {
    failStep(dt);
  } else if (S.mode === 'ready' || S.mode === 'charge') {
    S.y = cur.top + STAND;
  }

  setPose(S.mode === 'charge' ? 'crouch' : S.mode === 'air' ? (S.holding ? 'tuck' : 'air') : S.mode === 'fail' ? (S.fail === 'void' ? 'fall' : 'limp') : 'idle', dt);
  turned += ((S.mode === 'title' ? 1 : 0) - turned) * (1 - Math.exp(-dt * 6));
  head.rotation.y = -2.2 * turned; torso.rotation.y = 0;
  body.rotation.z = -.28 * turned;
  if (S.mode === 'title') coverPose(dt);
  J.leanV += (-J.lean * 130 - J.leanV * 3.6) * dt; J.lean += J.leanV * dt;
  J.sideV += (-J.side * 100 - J.sideV * 3.2) * dt; J.side += J.sideV * dt;
  // o balanço gira em torno dos pés, que ficam grudados
  hero.position.set(S.x - Math.sin(J.lean) * STAND, S.y - STAND * (1 - Math.cos(J.lean) * Math.cos(J.side)), Math.sin(J.side) * STAND + S.z);
  if (S.mode === 'title') hero.position.set(coverAt.x, coverAt.y + Math.sin(breath * 1.8) * .09, coverAt.z);
  const size = S.mode === 'title' ? 1 : S.map === 'avenida' ? .82 : S.map === 'porto' || S.map === 'obras' ? .9 : 1;
  fit.scale.setScalar(size); fit.position.y = -STAND * (1 - size) * Math.cos(S.rot);
  hero.rotation.set(J.side, S.mode === 'title' ? .46 : 0, S.rot + J.lean, 'YXZ');
  if (S.mode === 'fail' && S.fail === 'stuck') restOn(S.floor);
  else if (S.mode === 'fail' && S.fail !== 'water' && S.map !== 'telhados' && S.y <= .35) restOn(0);

  star.rotation.y += dt * 2.6;
  starGlow.material.opacity = .45 + Math.sin(star.rotation.y * 2) * .12;
  updateParticles(dt);
  if (msgTimer > 0 && (msgTimer -= dt) <= 0) $('msg').classList.remove('on');

  // mira: mais curta conforme o jogador avança
  const show = S.mode === 'charge';
  const reach = S.jumps < 2 ? 1 : S.jumps < 5 ? .55 : S.jumps < 9 ? .32 : S.jumps < 13 ? .18 : 0; // a mira encurta e some
  if (show) {
    const [vx, vy] = velocity(S.power);
    const total = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * (next.top - cur.top)))) / G;
    dots.forEach((d, i) => {
      const t = total * reach * (i + 1) / dots.length;
      d.visible = reach > 0; d.position.set(S.x + vx * t, S.y - STAND + vy * t - G * t * t / 2 + .1, 0);
    });
  } else dots.forEach(d => d.visible = false);
  $('power').hidden = !show;
  if (show) $('fill').style.width = (S.power * 100) + '%';
  hint();
}

/* ---------- Câmera isométrica: atrás, acima e ao lado ---------- */
const AZ = 48 * Math.PI / 180, EL = 25 * Math.PI / 180;
const back = new THREE.Vector3(-Math.sin(AZ) * Math.cos(EL), Math.sin(EL), Math.cos(AZ) * Math.cos(EL)); // do alvo até a câmera
const right = new THREE.Vector3(Math.cos(AZ), 0, Math.sin(AZ));
const up = new THREE.Vector3().crossVectors(back, right);
const look = new THREE.Vector3(), aim = new THREE.Vector3(), tmp = new THREE.Vector3();
const camPos = new THREE.Vector3(), wantPos = new THREE.Vector3();
const points = Array.from({ length: 12 }, () => new THREE.Vector3());
// menu: logo atrás do boneco, um pouco de lado
const menuBack = new THREE.Vector3(-.9, .2, .39).normalize();
let snap = true;
const tmpColor = new THREE.Color();
function menuShot() {
  const wide = camera.aspect > 1.05, tan = Math.tan(camera.fov * Math.PI / 360);
  const height = wide ? 5.6 : 10.5, far = height / (2 * tan);            // altura do mundo visível
  // onde o boneco aparece na tela (fração a partir da esquerda e do alto)
  const sx = wide ? .25 : .5, sy = wide ? .48 : .47;
  coverAt.set(cur.x + .4, cur.top + 3, 0);
  trail.position.copy(coverAt);
  const forward = menuBack.clone().negate(), across = tmp.crossVectors(forward, camera.up).normalize();
  const upward = new THREE.Vector3().crossVectors(across, forward);
  aim.copy(coverAt).addScaledVector(across, (.5 - sx) * height * camera.aspect).addScaledVector(upward, (sy - .5) * height);
  wantPos.copy(aim).addScaledVector(menuBack, far);
  fx.uniforms.moonAt.value.set(wide ? .2 : .2, wide ? .8 : .66);
}
// até onde (de -1 a 1, na vertical) a tela está livre do placar
const hudLimit = () => clamp(1 - 2 * 80 / innerHeight, .55, .88);
// quanto a câmera precisa subir para o boneco não sair por cima durante o salto
let lift = 0;
function followJump(dt) {
  let need = 0;
  if (S.mode === 'air') {
    tmp.copy(hero.position); tmp.y += 1.5; tmp.sub(look);
    const depth = camPos.distanceTo(look) - tmp.dot(back);
    need = Math.max(0, (tmp.dot(up) - hudLimit() * Math.tan(camera.fov * Math.PI / 360) * depth) / up.y);
  }
  lift = S.mode === 'title' || snap ? 0 : Math.max(need, lift * Math.exp(-dt * 2.5)); // sobe na hora, desce devagar
}
function gameShot() {
  // tudo o que precisa caber na tela: os dois alvos, o boneco e o alto do salto
  let i = 0;
  const road = S.map === 'avenida', port = S.map === 'porto' || S.map === 'obras', amp = next.move && next.move.axis === 'x' ? next.move.amp : 0, side = road ? 1.2 : port ? 1.4 : 2, reach = road ? .28 : port ? .4 : .5;
  for (const p of [cur, next]) for (const sx of [-1, 1]) for (const sz of [-1, 1]) points[i++].set(p.baseX + sx * (p.w * reach + (p === next ? amp * .6 : 0)), p.baseTop, sz * side);
  points[i++].set(road ? S.x : cur.x, cur.top + 3, 0);
  points[i++].set((cur.x + next.baseX) / 2, Math.max(cur.top, next.baseTop) + (road ? 5 : port ? 5.5 : 6.5), 0);
  points[i++].set(next.baseX, next.baseTop + 2.5, 0);
  if (star.visible) points[i++].set(star.position.x, star.position.y + .6, 0); // a estrela guia o pulo: fica sempre à vista
  else points[i++].set(next.baseX, next.baseTop + 2.5, 0);
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (const p of points) {
    const a = p.dot(right), b = p.dot(up);
    a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b);
  }
  aim.set((cur.x + next.baseX) / 2, (cur.top + next.baseTop) / 2 + 2, 0);
  aim.addScaledVector(right, (a0 + a1) / 2 - aim.dot(right)).addScaledVector(up, (b0 + b1) / 2 - aim.dot(up));
  const tv = Math.tan(camera.fov * Math.PI / 360), th = tv * camera.aspect;
  const top = hudLimit(), half = (top + .82) / 2; // parte da tela livre abaixo do placar
  let want = road ? 17 : port ? 20 : 24;
  for (const p of points) {
    tmp.subVectors(p, aim);
    const near = tmp.dot(back);
    want = Math.max(want, near + Math.abs(tmp.dot(right)) / (th * (road ? .96 : .92)), near + Math.abs(tmp.dot(up)) / (tv * half));
  }
  aim.addScaledVector(up, (.82 - top) / 2 * tv * want); // desce a cena para sobrar espaço em cima
  wantPos.copy(aim).addScaledVector(back, want);
}
function view(dt) {
  if (!cur || !next) return;
  const menu = S.mode === 'title';
  trail.visible = menu; fx.uniforms.moonOn.value = menu ? 1 : 0;
  if (menu) menuShot(); else gameShot();
  const k = snap ? 1 : 1 - Math.exp(-dt * 3.5);
  look.lerp(aim, k); camPos.lerp(wantPos, k);
  followJump(dt);
  snap = false;
  // tremor: forte no impacto e morrendo suave, com um leve giro da câmera
  shake = Math.max(0, shake - dt * 1.5); shakeTime += dt;
  const force = calm ? 0 : shake * shake * .45, wave = (a, b) => Math.sin(shakeTime * a) * .65 + Math.sin(shakeTime * b + 2) * .35;
  const s = force * camPos.distanceTo(look) * .03;
  camera.position.copy(camPos);
  camera.position.x += wave(47, 29) * s; camera.position.y += wave(39, 61) * s;
  camera.position.y += lift;
  camera.lookAt(look.x, look.y + lift, look.z);
  camera.rotateZ(wave(33, 53) * force * .05);
  const road = S.map === 'avenida';
  if (road) avenue.update(dt, look.x, platforms);
  const port = S.map === 'porto', work = S.map === 'obras', day = port || work;
  if (port) harbor.update(dt, look.x, platforms);
  if (work) site.update(dt, look.x);
  scene.environment = port ? harbor.env : work ? site.env : nightEnv; // no porto e nas obras, a luz vem de um céu HDR
  for (const m of citySides) m.emissiveIntensity = (port ? .3 : work ? .45 : 1.05) * DIM;
  fx.uniforms.starsOn.value = day ? 0 : 1;
  for (const b of city) {
    const u = b.userData;
    const rel = (((u.base - look.x - (road ? avenue.travelled : 0) + 80) % 198) + 198) % 198 - 80;
    b.visible = day ? u.z < -35 : !road || u.z < 0;                       // na avenida, nada na frente da pista
    b.position.x = look.x + rel;
    b.position.z = port ? u.z - 22 : work ? u.z - 40 : road && u.z > -20 ? u.z - 8 : u.z;
    b.position.y = port ? -19 + (u.depth * 7) % 9 - 4 : work ? -20 + (u.depth * 7) % 9 : road ? 3 + (u.depth * 7) % 13 - 25 : look.y - u.depth - 25;
  }
  const u = fx.uniforms, t = road ? AVENUE : port ? HARBOR : work ? WORKSKY : THEMES[S.theme];
  u.horizon.value.lerp(tmpColor.set(t.sky), k);
  u.zenith.value.lerp(tmpColor.set(t.zenith), k);
  u.glow.value.lerp(tmpColor.set(t.glow), k);
  const distance = camPos.distanceTo(look);
  u.focus.value = Math.max(distance, menu ? 26 : 0) - (road ? 6 : 0); u.scroll.value = (look.x + (road ? avenue.travelled * .15 : 0)) * .006;
  sun.color.set(road ? 0xff9a55 : port ? 0xfff0d0 : work ? 0xffc27a : 0xffe8d0); sun.intensity = road ? 4.2 : port ? 2.5 * (PHONE ? .9 : 1) : work ? 3.4 * (PHONE ? .9 : 1) : 2.6;
  hemi.color.set(road ? 0xffb0a0 : port ? 0xcfe9ff : work ? 0xbfd4ff : 0xaab8ff); hemi.intensity = road ? 1.15 : port ? .25 : work ? .3 : .8;
  // de dia o brilho em volta das luzes quase some, para o céu e a água não estourarem
  u.bloom.value = port ? .025 : work ? .04 : PHONE ? .035 : .11; u.threshold.value = port ? 1.3 : work ? 1.15 : PHONE ? .95 : .72;
  sun.target.position.copy(look);
  sun.position.set(look.x - 19, look.y + (road ? 15 : work ? 14 : 22), road ? 11 : work ? 8 : 5); // nas obras, sol baixo de fim de tarde
}

let maxRatio = 2;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxRatio));
  renderer.setSize(w, h, false); fx.resize();
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------- Entrada e telas ---------- */
// no celular o áudio só destrava quando o dedo sai da tela, então tenta em todo toque
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(type, () => sound.start(), { passive: true });
// todo botão dá o mesmo estalo
addEventListener('click', e => { if (e.target.closest('button, a.btn, a.art-btn')) { sound.start(); sound.press(); } });
$('c').addEventListener('pointerdown', e => { e.preventDefault(); if (e.button === 0 && e.timeStamp >= readyAt) press(); });
addEventListener('pointerup', release);
addEventListener('pointercancel', cancel);
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && e.timeStamp >= readyAt) press(); } });
addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); release(); } });
document.addEventListener('visibilitychange', () => {
  paused = document.hidden; sound.pause(paused);
  const playing = S.mode !== 'title' && S.mode !== 'over';
  if (paused) { cancel(); chargeSound(null); if (playing) sdk('gameplayStop'); }
  else if (playing) sdk('gameplayStart');
});

const muteLabel = () => {
  $('mute').classList.toggle('off', muted); $('mute').setAttribute('aria-label', muted ? 'Ligar o som' : 'Desligar o som');
  $('set-sound').textContent = 'Som: ' + (muted ? 'desligado' : 'ligado');
};
function toggleSound() {
  muted = !muted; muteLabel(); sound.set('all', !muted);
  try { localStorage.setItem('ksm_mute', muted ? '1' : '0'); } catch (err) {}
}
// música e som ambiente têm botão próprio
const prefs = { music: stored('ksm_music', true), amb: stored('ksm_amb', true) };
const LABEL = { music: 'Música', amb: 'Som ambiente' };
function applyPref(key) { sound.set(key, prefs[key]); $('set-' + key).textContent = LABEL[key] + ': ' + (prefs[key] ? 'sim' : 'não'); }
for (const key in prefs) applyPref(key);
$('mute').addEventListener('click', e => { e.currentTarget.blur(); toggleSound(); });
muteLabel();
let light = stored('ksm_light', false);
function applyQuality() {
  fx.uniforms.quality.value = light ? 0 : 1; sun.castShadow = !light; sun.shadow.mapSize.set(2048, 2048); sun.shadow.map?.dispose(); sun.shadow.map = null; maxRatio = light ? 1.25 : 2; resize();
  $('set-quality').textContent = 'Efeitos: ' + (light ? 'leves' : 'completos');
}
applyQuality();

const screens = ['title', 'maps', 'howto', 'ranking', 'achievements', 'settings', 'bye', 'over'];
function show(id) { document.documentElement.classList.toggle('portal', !!window.KruujSDK); screens.forEach(n => $(n).hidden = n !== id); $('hud').hidden = !!id; $('art').hidden = !id || id === 'over'; }
function start(map = chosen) {
  sound.start(); sound.scene(map);
  if (S.map !== map) snap = true;
  chosen = S.map = map;
  try { localStorage.setItem('ksm_map', map); } catch (e) {}
  $('msg').classList.remove('on');
  reset(); show(null);
  sdk('gameplayStart');
}
function menu() {
  const playing = S.mode !== 'title' && S.mode !== 'over';
  if (playing) { saveRun(); sdk('gameplayStop'); }
  chargeSound(null); $('power').hidden = true; $('hint').textContent = ''; $('msg').classList.remove('on');
  S.map = 'telhados'; reset(); S.mode = 'title'; snap = true; turned = 1;
  star.visible = false; dots.forEach(d => d.visible = false);
  $('playmap').textContent = MAPS[chosen].name;
  for (const map in MAPS) { const b = bestOf(map); $('best-' + map).textContent = b ? 'Recorde: ' + b : 'Ainda sem recorde'; }
  show('title'); sound.scene('title');
}
const click = (id, fn) => $(id).addEventListener('click', e => { e.currentTarget.blur(); sound.start(); fn(e); });
let busy = false;
// entra na partida só com o mapa já desenhado; toques feitos enquanto carregava não viram pulo
let readyAt = 0, loading = false;
function play(map) {
  if (loading) return;
  loading = true; readyAt = Infinity; $('veil').hidden = false;
  requestAnimationFrame(() => setTimeout(() => {
    start(map); warm();
    let left = 3;
    const wait = () => { if (--left > 0) return requestAnimationFrame(wait);
      clearEffects(); shake = 0; $('veil').hidden = true; readyAt = performance.now() + 120; loading = false; };
    requestAnimationFrame(wait);
  }, 30));
}
click('play', () => play());
click('open-maps', () => show('maps'));
click('open-howto', () => show('howto'));
click('maps-back', () => show('title'));
click('howto-back', () => show('title'));
click('map-telhados', () => play('telhados'));
click('map-avenida', () => play('avenida'));
click('map-porto', () => play('porto'));
click('map-obras', () => play('obras'));
click('menu', menu);
click('open-ranking', () => { fillRank(); show('ranking'); });
click('open-achievements', () => { fillAchievements(); show('achievements'); });
click('open-settings', () => show('settings'));
click('open-bye', () => show('bye'));
for (const id of ['ranking-back', 'achievements-back', 'settings-back', 'bye-back']) click(id, () => show('title'));
click('set-sound', toggleSound);
for (const key in prefs) click('set-' + key, () => { prefs[key] = !prefs[key]; keep('ksm_' + key, prefs[key]); applyPref(key); });
click('set-quality', () => { light = !light; keep('ksm_light', light); applyQuality(); });
click('over-menu', menu);
$('again').addEventListener('click', async e => {
  e.currentTarget.blur();
  if (busy) return; busy = true;
  sound.pause(true); await safe(sdk('commercialBreak')); sound.pause(false);
  busy = false; play();
});
$('cont').addEventListener('click', async e => {
  e.currentTarget.blur();
  if (busy) return; busy = true;
  sound.pause(true);
  const r = sdk('rewardedBreak');
  const ok = r === undefined ? true : await safe(r);
  sound.pause(false);
  busy = false;
  if (ok === false) return;
  S.used = true; S.lives = 1; $('over').hidden = true;
  afterFail(); hud(); sdk('gameplayStart');
});

/* ---------- Início ---------- */
menu();
view(10);

let last = performance.now(), slowTime = 0, frames = 0;
function frame(now) {
  if (fx.uniforms.quality.value && !document.hidden) {
    slowTime += clamp((now - last) / 1000, 0, .25);
    if (++frames === 90) { if (slowTime / frames > 1 / 40) {
        if (maxRatio > 1) { maxRatio = Math.max(1, maxRatio - .5); resize(); }
        else { fx.uniforms.quality.value = 0; sun.shadow.mapSize.set(512, 512); sun.shadow.map?.dispose(); sun.shadow.map = null; }
      } slowTime = 0; frames = 0; }
  }
  const dt = clamp((now - last) / 1000, 0, .05); last = now;
  if (!paused) {
    for (let left = dt; left > 1e-4; left -= 1 / 120) step(Math.min(left, 1 / 120));
    view(dt);
  }
  fx.render(scene, hero, paused ? 0 : dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

safe(sdk('init'));
if (window.KruujLoader) KruujLoader.finish(); else sdk('gameLoadingFinished');

if (location.hash === '#teste') window.__t = { sound, harbor, site, avenue, plats: () => platforms, S, fx, camera, body, menu, step, press, release, start, view, get next() { return next; }, get cur() { return cur; }, velocity };
