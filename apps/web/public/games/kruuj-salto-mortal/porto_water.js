// Água do Porto: marola que mexe a superfície, simulação de ondas por grade (quem cai faz onda) e respingos.
import * as THREE from './vendor/three.module.min.js';
import { PHONE } from './calcada.js';

const CELL = .25, NX = 176, NZ = 112, LX = NX * CELL, LZ = NZ * CELL;
// a mesma marola no shader da água e no da espuma, para uma não atravessar a outra
const GLSL = `
uniform float uTime, uShore, uOrigin; uniform sampler2D uRipple;
float swell(vec2 p) { return .026 * sin(p.x * .9 + uTime * 1.5) + .019 * sin(p.y * 1.25 - p.x * .45 + uTime * 1.9) + .009 * sin((p.x + p.y) * 2.1 + uTime * 2.7); }
float ripple(vec2 p) { vec2 u = vec2((p.x - uOrigin) / ${LX.toFixed(1)}, p.y / ${LZ.toFixed(1)} + .5); if (u.x <= 0. || u.x >= 1. || u.y <= 0. || u.y >= 1.) return 0.; return texture2D(uRipple, u).r; }
float waterHeight(vec2 p) { return (swell(p) + ripple(p)) * smoothstep(uShore + .2, uShore + 2.5, p.x); }`;

export function createWater(material, foamMaterial) {
  let h = new Float32Array(NX * NZ), prev = new Float32Array(NX * NZ), origin = 0, acc = 0, energy = 0;
  const data = new Uint16Array(NX * NZ);
  const texture = new THREE.DataTexture(data, NX, NZ, THREE.RedFormat, THREE.HalfFloatType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
  const u = { uTime: { value: 0 }, uShore: { value: 85 }, uOrigin: { value: 0 }, uRipple: { value: texture }, drift: { value: new THREE.Vector2() } };

  const lift = shader => shader
    .replace('#include <common>', '#include <common>\n' + GLSL + '\nvarying vec2 vSea;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec2 sea = (modelMatrix * vec4(position, 1.)).xz; vSea = sea; transformed.y += waterHeight(sea);`);
  material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = lift(sh.vertexShader);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec2 drift;\nvarying vec2 vSea;\n' + GLSL)
      .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0',
        '(texture2D( normalMap, vNormalMapUv ).xyz + texture2D( normalMap, vNormalMapUv * 0.43 + drift ).xyz) - 1.0') + `
        { vec2 e = vec2(.22, 0.);
          vec2 slope = vec2(waterHeight(vSea + e.xy) - waterHeight(vSea - e.xy), waterHeight(vSea + e.yx) - waterHeight(vSea - e.yx)) / .44;
          normal = normalize(normal - (viewMatrix * vec4(slope.x, 0., slope.y, 0.)).xyz * 1.15); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float crest = waterHeight(vSea);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .93, 1.), clamp(abs(ripple(vSea)) * 3. - .15, 0., .45)); // crista branca
        diffuseColor.rgb *= 1. + clamp(crest * 1.6, -.22, .3);`);
  };
  foamMaterial.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = lift(sh.vertexShader); };

  // plano com mais vértices perto da ação
  function surface() {
    const geo = new THREE.PlaneGeometry(2, 2, PHONE ? 130 : 220, PHONE ? 96 : 160); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, uv = geo.attributes.uv, warp = (v, half) => Math.sign(v) * (Math.abs(v) * .16 + Math.pow(Math.abs(v), 2.6) * .84) * half;
    for (let i = 0; i < p.count; i++) { const x = warp(p.getX(i), 160), z = warp(p.getZ(i), 128); p.setXYZ(i, x, 0, z); uv.setXY(i, x / 320 + .5, .5 - z / 256); }
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material); mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
  }

  // empurra a água para baixo num círculo
  function disturb(x, z, radius, force) {
    const cx = (x - origin) / CELL, cz = (z + LZ / 2) / CELL, r = radius / CELL;
    for (let j = Math.max(1, Math.floor(cz - r)); j <= Math.min(NZ - 2, cz + r); j++) for (let i = Math.max(1, Math.floor(cx - r)); i <= Math.min(NX - 2, cx + r); i++) {
      const d = Math.hypot(i - cx, j - cz) / r;
      if (d < 1) { h[j * NX + i] -= force * (Math.cos(d * Math.PI) + 1) / 2; energy = 1; }
    }
  }
  function recenter(x) {
    const want = Math.round((x - LX * .5) / CELL) * CELL;
    if (Math.abs(want - origin) < 6) return;
    const shift = Math.round((want - origin) / CELL);
    for (const a of [h, prev]) {
      const old = a.slice(); a.fill(0);
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (i + shift >= 0 && i + shift < NX) a[j * NX + i] = old[j * NX + i + shift];
    }
    origin += shift * CELL;
  }
  function step() { // equação da onda numa grade, com um pouco de atrito
    let max = 0;
    for (let j = 1; j < NZ - 1; j++) for (let k = j * NX + 1, end = k + NX - 2; k < end; k++) {
      const v = ((h[k - 1] + h[k + 1] + h[k - NX] + h[k + NX]) * .5 - prev[k]) * .982;
      prev[k] = v; if (v > max) max = v; else if (-v > max) max = -v;
    }
    [h, prev] = [prev, h]; energy = max;
  }
  function update(dt, time, centerX, shore) {
    u.uTime.value = time; u.uShore.value = shore;
    u.drift.value.set((-time * .021) % 1, (time * .007) % 1);
    recenter(centerX); u.uOrigin.value = origin;
    acc = Math.min(acc + dt, .05);
    let moved = false;
    while (acc >= 1 / 60) { acc -= 1 / 60; if (energy > .002) { step(); moved = true; } }
    if (moved) { for (let k = 0; k < data.length; k++) data[k] = THREE.DataUtils.toHalfFloat(h[k]); texture.needsUpdate = true; }
  }
  return { surface, disturb, update };
}

export function createSplashes(scene, water, foamTexture) {
  const MAX = PHONE ? 300 : 520;
  const mat = new THREE.MeshStandardMaterial({ color: 0xe4f6ff, roughness: .15, metalness: .1, emissive: 0x4f8fb4, emissiveIntensity: .35, transparent: true, opacity: .88 });
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, MAX);
  drops.frustumCulled = false; drops.count = 0; scene.add(drops);
  const live = [], rings = [], jets = [], mists = [];
  // guarda um material de cada efeito, para o vídeo não ter de prepará-lo de novo a cada mergulho
  const kept = {}, discard = (kind, m) => { if (!kept[kind]) kept[kind] = m; else if (kept[kind] !== m) m.dispose(); };
  const puff = document.createElement('canvas'); puff.width = puff.height = 64;
  const pg = puff.getContext('2d'), grd = pg.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,255,.95)'); grd.addColorStop(.5, 'rgba(235,248,255,.45)'); grd.addColorStop(1, 'rgba(235,248,255,0)');
  pg.fillStyle = grd; pg.fillRect(0, 0, 64, 64);
  const puffTex = new THREE.CanvasTexture(puff);
  function mist(x, z, n, spread, high) { // névoa branca que dá corpo ao mergulho
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false }));
      const a = Math.random() * 6.283, v = Math.random() * spread;
      s.position.set(x + Math.cos(a) * v * .2, .2, z + Math.sin(a) * v * .2); scene.add(s);
      mists.push({ s, vx: Math.cos(a) * v, vy: Math.random() * high, vz: Math.sin(a) * v, age: 0, life: rnd(.6, 1.2), size: rnd(.2, .5) });
    }
  }
  const plate = new THREE.PlaneGeometry(1, 1); plate.rotateX(-Math.PI / 2);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), vel = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const rnd = (a, b) => a + Math.random() * (b - a);
  function drop(x, y, z, vx, vy, vz, size) { if (live.length >= MAX) live.shift(); live.push({ x, y, z, vx, vy, vz, size }); }
  function burst(x, z, n, out, high, size) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = rnd(.15, .6), s = rnd(.4, 1) * out; drop(x + Math.cos(a) * r, .1, z + Math.sin(a) * r, Math.cos(a) * s, rnd(.45, 1) * high, Math.sin(a) * s, rnd(.4, 1) * size); }
  }
  function splash(x, z) { // coroa, coluna e anel de espuma; a coluna volta a subir logo depois
    water.disturb(x, z, .9, .38); mist(x, z, 9, 1.4, 3.5);
    burst(x, z, MAX * .42 | 0, 2.8, 7, .05); burst(x, z, MAX * .2 | 0, .8, 9, .065); burst(x, z, MAX * .2 | 0, 3.8, 3.2, .035);
    for (const [life, size, delay] of [[1.1, 2.6, 0], [1.5, 4, .22]]) {
      const ring = new THREE.Mesh(plate, new THREE.MeshBasicMaterial({ map: foamTexture, transparent: true, depthWrite: false, color: 0xeefaff }));
      ring.position.set(x, .2, z); scene.add(ring); rings.push({ ring, life, size, age: -delay });
    }
    jets.push({ x, z, t: .34 });
  }
  function update(dt) {
    for (let i = jets.length - 1; i >= 0; i--) {
      const j = jets[i];
      if ((j.t -= dt) <= 0) { for (let k = 0; k < 36; k++) drop(j.x + rnd(-.1, .1), .1, j.z + rnd(-.1, .1), rnd(-.35, .35), rnd(2.5, 6.5), rnd(-.35, .35), rnd(.025, .06)); water.disturb(j.x, j.z, .45, -.1); jets.splice(i, 1); }
    }
    let n = 0;
    for (let i = live.length - 1; i >= 0; i--) {
      const d = live[i];
      d.vy -= 17 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y < 0 && d.vy < 0) { if (d.size > .032 && Math.random() < .35) water.disturb(d.x, d.z, .3, d.size * .4); live.splice(i, 1); continue; }
      vel.set(d.vx, d.vy, d.vz); const speed = vel.length();
      q.setFromUnitVectors(up, speed > .01 ? vel.divideScalar(speed) : up);
      scl.set(d.size * .75, d.size * (1 + speed * .07), d.size * .75);
      drops.setMatrixAt(n++, m.compose(pos.set(d.x, d.y, d.z), q, scl));
    }
    drops.count = n; drops.instanceMatrix.needsUpdate = true;
    for (let i = mists.length - 1; i >= 0; i--) {
      const p = mists[i]; p.age += dt; const k = p.age / p.life;
      if (k >= 1) { scene.remove(p.s); discard('mist', p.s.material); mists.splice(i, 1); continue; }
      p.vy -= 7 * dt; p.s.position.x += p.vx * dt; p.s.position.y = Math.max(.15, p.s.position.y + p.vy * dt); p.s.position.z += p.vz * dt;
      p.s.scale.setScalar(p.size * (.7 + k * 1.8)); p.s.material.opacity = .5 * (1 - k);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.age += dt; const k = Math.max(0, r.age / r.life);
      if (k >= 1) { scene.remove(r.ring); discard('ring', r.ring.material); rings.splice(i, 1); continue; }
      const s = 1.2 + r.size * (1 - (1 - k) * (1 - k)); r.ring.scale.set(s, 1, s * .8); r.ring.material.opacity = r.age < 0 ? 0 : .6 * (1 - k);
    }
  }
  const clear = () => { live.length = 0; jets.length = 0; drops.count = 0; for (const r of rings) scene.remove(r.ring); rings.length = 0; for (const p of mists) scene.remove(p.s); mists.length = 0; };
  return { splash, burst, update, clear };
}
