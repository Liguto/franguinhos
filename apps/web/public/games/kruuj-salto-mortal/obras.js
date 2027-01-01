// Fase Obras: paletes de bloco, contêiner-escritório, andaimes, lajes, vigas, elevador de obra e cargas no guindaste.
import * as THREE from './vendor/three.module.min.js';
import { DIM, PHONE } from './calcada.js';
import { skyEnvironment, barrelMaterials, contactTexture } from './porto_tex.js';
import { siteMaterials } from './obras_tex.js';

export const SITE = { chao: { w: 5.2, pad: .1 }, blocos: { w: 4.8, pad: .2 }, escritorio: { w: 5.2, pad: .1 }, andaime: { w: 4.8, pad: .25 }, laje: { w: 5.4, pad: .2 }, viga: { w: 4.6, pad: .2 }, elevador: { w: 4.6, pad: .5 }, guindaste: { w: 5, pad: .1 } };

const unit = { box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), rod: new THREE.CylinderGeometry(.5, .5, 1, 10).toNonIndexed(), tube: new THREE.CylinderGeometry(.5, .5, 1, 7, 1).toNonIndexed(), ball: new THREE.IcosahedronGeometry(.5, 1) };

// junta todas as peças de mesmo material numa malha só: bem menos trabalho para o celular
function batch() {
  const bins = new Map(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), v = new THREE.Vector3(), n = new THREE.Vector3();
  function push(geo, mat, matrix, uvScale) {
    let bin = bins.get(mat); if (!bin) bins.set(mat, bin = { pos: [], nor: [], uv: [] });
    nm.getNormalMatrix(matrix);
    const gp = geo.attributes.position, gn = geo.attributes.normal, gu = geo.attributes.uv;
    for (let i = 0; i < gp.count; i++) {
      v.fromBufferAttribute(gp, i).applyMatrix4(matrix); n.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize();
      bin.pos.push(v.x, v.y, v.z); bin.nor.push(n.x, n.y, n.z);
      const k = uvScale ? uvScale(i) : [1, 1]; bin.uv.push(gu.getX(i) * k[0], gu.getY(i) * k[1]);
    }
  }
  const api = {
    // caixa com a textura em escala de mundo (2 m por repetição), sem esticar
    box(w, h, d, mat, x, y, z, ry = 0, rz = 0, rx = 0) {
      m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(w, h, d));
      const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      push(unit.box, mat, m, i => { const f = faces[i / 6 | 0]; return [f[0] / 2, f[1] / 2]; });
    },
    rod(r, len, mat, x, y, z, rx = 0, rz = 0, geo = unit.rod) { m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, 0, rz)), s.set(r, len, r)); push(geo, mat, m, () => [Math.max(1, r), len / 2]); },
    beam(a, b, r, mat) { // barra entre dois pontos
      const from = new THREE.Vector3(...a), dir = new THREE.Vector3(...b).sub(from), len = dir.length();
      m.compose(from.addScaledVector(dir, .5), q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()), s.set(r, len, r));
      push(unit.tube, mat, m, () => [1, len / 2]);
    },
    add(geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) { m.compose(p.set(x, y, z), q.setFromEuler(e.set(0, ry, 0)), s.set(sx, sy, sz)); push(geo.index ? geo.toNonIndexed() : geo, mat, m); },
    build(parent) {
      for (const [mat, b] of bins) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
        const mesh = new THREE.Mesh(g, mat); mesh.castShadow = !mat.transparent; mesh.receiveShadow = true; parent.add(mesh);
      }
      return parent;
    },
  };
  return api;
}

export function createSite(scene, eva, normalMap, renderer) {
  const M = siteMaterials(normalMap);
  const env = skyEnvironment(renderer, [-.78, .55, .3], { zenith: 0x3f6fbf, horizon: 0xffcf9a, ground: 0x6a4a30 });
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rings = [1.15, .8, .38].map(r => new THREE.CircleGeometry(r, 36));
  const contact = new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false, opacity: .55 });
  const plate = new THREE.PlaneGeometry(1, 1); plate.rotateX(-Math.PI / 2);
  const shade = (g, x, y, z, w, d) => { const m = new THREE.Mesh(plate, contact); m.position.set(x, y, z); m.scale.set(w, 1, d); g.add(m); };

  /* ---------- peças reaproveitadas ---------- */
  function ibeam(b, len, x, y, z, mat = M.steel, ry = 0) { // viga de aço em I, com parafusos
    b.box(len, .08, .5, mat, x, y + .2, z, ry); b.box(len, .08, .5, mat, x, y - .2, z, ry); b.box(len, .36, .09, mat, x, y, z, ry);
    if (!ry) for (let k = -len / 2 + .2; k < len / 2; k += .55) for (const sz of [-.17, .17]) b.rod(.08, .05, M.chrome, x + k, y + .26, z + sz);
  }
  function pallet(b, x, y, z, w, d) {
    for (const dz of [-d / 2 + .12, 0, d / 2 - .12]) { b.box(w, .04, .2, M.wood, x, y + .02, z + dz); for (const dx of [-w / 2 + .12, 0, w / 2 - .12]) b.box(.22, .14, .2, M.wood, x + dx, y + .11, z + dz); }
    for (let k = 0, n = Math.round(w / .34); k < n; k++) b.box(w / n - .06, .05, d, M.wood, x - w / 2 + (k + .5) * w / n, y + .205, z);
  }
  function guard(b, x, z, len, y) { // guarda-corpo, só do lado de trás para não tapar o salto
    for (let k = -len / 2; k <= len / 2 + .01; k += len / 3) b.rod(.07, 1, M.yellow, x + k, y + .5, z);
    for (const h of [.55, 1]) b.rod(.06, len, M.yellow, x, y + h, z, 0, Math.PI / 2);
    b.box(len, .18, .04, M.stripes, x, y + .1, z);
  }
  function scaffold(b, w, top, d) { // torre de tubos do chão até a altura y = 0
    const xs = [-w / 2 + .12, 0, w / 2 - .12], zs = [-d / 2 + .1, d / 2 - .1];
    for (const x of xs) for (const z of zs) { b.rod(.13, top, M.scaffold, x, -top / 2 - .08, z, 0, 0, unit.tube); b.box(.34, .06, .34, M.rust, x, -top + .03, z); }
    for (let y = -.3; y > -top + .2; y -= 1.5) {
      for (const z of zs) b.rod(.08, w, M.scaffold, 0, y, z, 0, Math.PI / 2, unit.tube);
      for (const x of xs) { b.rod(.08, d, M.scaffold, x, y, 0, Math.PI / 2, 0, unit.tube); for (const z of zs) b.box(.2, .16, .2, M.dark, x, y, z); }
      const low = Math.max(-top + .1, y - 1.5);
      for (const z of zs) for (let i = 0; i < 2; i++) { const flip = i % 2 ? 1 : 0; b.beam([xs[i + flip], y, z], [xs[i + 1 - flip], low, z], .06, M.scaffold); }
      if (y < -1) { b.box(w - .3, .08, d * .45, M.wood, 0, y + .08, -d * .22); }
    }
  }

  /* ---------- plataformas: o piso fica na altura 0 do grupo; a terra, em -top ---------- */
  function build(kind, top, w) {
    const g = new THREE.Group(), b = batch(), ground = -top;
    if (kind === 'chao') { // estrado de madeira no chão do canteiro
      pallet(b, 0, -.2, 0, w, 3.2);
      for (const z of [-1.66, 1.66]) b.box(w + .2, .05, .12, M.stripes, 0, .03, z);
    } else if (kind === 'blocos') {
      b.box(w, .06, 2.8, M.wood, 0, -.03, 0);
      let y = -.06;
      while (y - .2 > ground) { // pilhas de bloco sobre paletes
        const h = Math.min(1.25, y - ground - .24);
        for (const sx of [-1, 1]) b.box(w / 2 - .12, h, 2.6, M.blocks, sx * w / 4 + rnd(-.04, .04), y - h / 2, rnd(-.05, .05), rnd(-.015, .015));
        y -= h; pallet(b, 0, y - .23, 0, w, 2.75); y -= .24;
      }
      for (const sx of [-1.2, 1.2]) b.box(.08, -ground, 2.84, M.dark, sx, ground / 2, 0);      // fitas de amarrar
    } else if (kind === 'escritorio') {
      const colors = [M.paint(0x2f7de0), M.paint(0xf29a1f), M.paint(0x23a67a), M.paint(0x8338fc)];
      let first = colors[Math.floor(Math.random() * 4)];
      for (let y = 0; y > ground + .2; y -= 1.5) {
        const c = y === 0 ? first : colors[Math.floor(Math.random() * 4)], h = Math.min(1.5, y - ground);
        b.box(w - .08, h - .1, 2.7, c, 0, y - h / 2, 0);
        for (const e of [-.05, -h + .05]) b.box(w + .04, .1, 2.8, M.dark, 0, y + e, 0);
        for (const sx of [-1, 1]) b.box(.14, h, 2.8, M.white, sx * (w / 2 - .05), y - h / 2, 0);
        for (const x of [-w / 4, w / 6]) { b.box(1.05, h * .55, .06, M.white, x, y - h * .45, 1.37); b.box(.9, h * .45, .08, M.glass, x, y - h * .45, 1.38); b.box(.05, h * .45, .1, M.white, x, y - h * .45, 1.39); }
        b.box(.7, h * .82, .08, M.dark, w / 2 - .65, y - h * .55, 1.37); b.box(.5, .5, .5, M.white, -w / 2 - .2, y - h * .4, .4);
      }
    } else if (kind === 'andaime') {
      scaffold(b, w, top, 2.8);
      for (let k = 0; k < 4; k++) b.box(w, .1, .66, M.wood, rnd(-.04, .04), -.05, -1.05 + k * .7);
      b.box(w, .16, .08, M.stripes, 0, -.08, 1.42);
    } else if (kind === 'laje') {
      for (let y = 0; y > ground + 1; y -= 3) {
        b.box(w, .34, 3, M.concrete, 0, y - .17, 0);
        const h = Math.min(2.66, y - .34 - ground);
        for (const x of [-w / 2 + .35, w / 2 - .35]) for (const z of [-1.15, 1.15]) b.box(.44, h, .44, M.concrete, x, y - .34 - h / 2, z);
        if (y < 0) { b.box(1.3, .5, .8, M.blocks, rnd(-1, 1), y + .25, -.7); b.box(w - .5, .1, .06, M.stripes, 0, y + .8, -1.45); }
      }
      for (const x of [-w / 2 + .35, w / 2 - .35]) for (const dx of [-.12, .12]) for (const dz of [-.12, .12]) b.rod(.05, .9, M.rust, x + dx, .4, -1.15 + dz); // vergalhões esperando o próximo andar
    } else if (kind === 'viga') {
      for (const z of [-.75, 0, .75]) ibeam(b, w, 0, -.24, z);
      for (const x of [-w / 2 + .5, w / 2 - .5]) {
        for (const z of [-.75, .75]) { b.box(.34, top - .45, .06, M.steel, x, ground + (top - .45) / 2, z + .14); b.box(.34, top - .45, .06, M.steel, x, ground + (top - .45) / 2, z - .14); b.box(.07, top - .45, .28, M.steel, x, ground + (top - .45) / 2, z); b.box(.8, .12, .8, M.concrete, x, ground + .06, z); }
        for (let y = ground + .3; y < -1.6; y += 2) { b.beam([x, y, -.75], [x, y + 1.6, .75], .09, M.steel); b.box(.12, .14, 1.6, M.steel, x, y + 1.7, 0); }
      }
    } else if (kind === 'elevador') {
      const d = 2.6;
      b.box(w, .22, d, M.dark, 0, -.11, 0); b.box(w - .2, .04, d - .2, M.scaffold, 0, .005, 0); b.box(w, .2, .06, M.stripes, 0, -.12, d / 2 + .02);
      guard(b, 0, -d / 2 + .06, w - .2, 0);
      for (const x of [-.45, .45]) for (const z of [-2.1, -1.65]) b.rod(.12, top + 9, M.yellow, x, ground + (top + 9) / 2 - 2, z, 0, 0, unit.tube); // torre
      for (let y = ground; y < 6; y += .9) { b.beam([-.45, y, -1.65], [.45, y + .9, -1.65], .07, M.yellow); b.beam([.45, y, -1.65], [-.45, y, -1.65], .07, M.yellow); }
      b.box(1.1, .7, .5, M.orange, 0, -.5, -1.45);
    } else { // carga pendurada: feixe de vigas
      for (const z of [-.8, 0, .8]) { ibeam(b, w, 0, -.27, z); ibeam(b, w, 0, -.75, z, M.rust); }
      for (const x of [-w / 2 + .7, w / 2 - .7]) b.box(.16, 1.04, 2.2, M.yellow, x, -.5, 0);
      const hook = [0, 7, -1.3];
      for (const sx of [-1, 1]) b.beam([sx * (w / 2 - .7), 0, -1.12], hook, .06, M.chrome);
      b.box(.6, .6, .4, M.yellow, 0, 7.1, -1.3); b.beam([0, 7.4, -1.3], [0, 13, -2], .06, M.chrome);
      const up = 13.4, z = -8;
      for (const dz of [-.45, .45]) for (const dy of [-.35, .35]) b.beam([0, up + dy, -1], [0, up + dy, z], .14, M.yellow);
      for (let k = -1; k > z; k -= .9) { b.beam([0, up - .35, k], [0, up + .35, k - .9], .08, M.yellow); b.beam([-.01, up + .35, k - .45], [0, up + .35, k + .45], .07, M.yellow); }
      for (const dx of [-.45, .45]) for (const dz of [-.45, .45]) b.beam([dx, ground, z + dz], [dx, up + .4, z + dz], .15, M.yellow);
      for (let y = ground; y < up; y += 1) b.beam([-.45, y, z + .45], [.45, y + 1, z + .45], .08, M.yellow);
      b.box(2, .5, 2, M.concrete, 0, ground + .25, z);
    }
    b.build(g);
    if (top > .2 && kind !== 'guindaste' && kind !== 'elevador') shade(g, 0, ground + .03, 0, w * 1.55, 4.6);
    return g;
  }
  function cargo(x, kind, top, w = SITE[kind].w) {
    const g = build(kind, top, w);
    g.position.set(x, top, 0); scene.add(g);
    const target = new THREE.Group(); target.position.y = kind === 'chao' ? .06 : .045; g.add(target);
    [0xffffff, 0xfda41d, 0xffffff].forEach((c, i) => {
      const d = new THREE.Mesh(rings[i], eva(c)); d.rotation.x = -Math.PI / 2; d.position.y = i * .008; d.receiveShadow = true;
      d.scale.setScalar(Math.min(1, w / 3.6, 1.12)); target.add(d);
    });
    const dispose = () => { scene.remove(g); g.traverse(o => { if (o.isMesh && o.geometry !== plate && !rings.includes(o.geometry)) o.geometry.dispose(); }); };
    return { g, type: kind, rings: target, x, top, w, baseX: x, baseTop: top, move: null, t: Math.random() * 6.28, dispose };
  }

  /* ---------- cenário que se repete ao longo do canteiro ---------- */
  const world = new THREE.Group(); world.visible = false; scene.add(world);
  const items = [];
  const place = (o, base, span) => { world.add(o); items.push({ o, base, span }); return o; };
  const chunk = (z, fill) => { const g = new THREE.Group(), b = batch(); g.position.z = z; fill(b, g); b.build(g); return g; };

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 128), M.earth);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  for (const t of [M.earth.map, M.earth.normalMap, M.earth.roughnessMap]) t.repeat.set(32, 12.8);

  function pile(seed, radius, height) { // monte de areia ou brita, irregular
    const geo = new THREE.ConeGeometry(radius, height, 28, 9, true), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = (y + height / 2) / height, a = Math.atan2(z, x);
      const k = 1 + Math.sin(a * 3 + seed) * .12 + Math.sin(a * 7 + up * 9 + seed * 2) * .07 + Math.sin(up * 17 + a * 4) * .03;
      p.setXYZ(i, x * k, y - (1 - up) * .02 + Math.sin(a * 5 + up * 13) * .06 * (1 - up), z * k);
    }
    geo.computeVertexNormals(); return geo;
  }
  const sandPile = pile(1.3, 2.2, 1.7), gravelPile = pile(4.1, 1.7, 1.25);
  const drums = [0x289afd, 0xd9473c].map(barrelMaterials);
  const drumGeo = new THREE.CylinderGeometry(.34, .34, 1, 20);

  for (let i = 0; i < 6; i++) place(chunk(-8, (b, g) => { // faixa de material logo atrás
    const kind = i % 3;
    if (kind === 0) {
      b.add(sandPile, M.sand, -6, .85, 0); b.add(gravelPile, M.gravel, -2.2, .62, .8);
      for (let k = 0; k < 9; k++) b.rod(.16, 4.6, M.rust, 5 + (k % 5) * .2, .28 + (k / 5 | 0) * .17, -.4 + (k % 5) * .06, 0, Math.PI / 2);
      for (const x of [3.6, 6.4]) b.box(.2, .18, 1.6, M.wood, x, .09, -.3);
    } else if (kind === 1) {
      for (const x of [-5.5, -3.2]) { pallet(b, x, 0, 0, 1.9, 1.4); for (let l = 0; l < 3; l++) for (let k = 0; k < 3; k++) b.box(.55, .24, 1.15, M.bags, x - .6 + k * .6, .37 + l * .25, 0, (k - 1) * .05 + l * .04); }
      for (let k = 0; k < 3; k++) { b.rod(1.3 - .0, 2.6, M.concrete, 3 + k * 1.34, .66, 0, Math.PI / 2); b.rod(1.0, 2.66, M.dark, 3 + k * 1.34, .66, 0, Math.PI / 2); }
      b.rod(1.3, 2.6, M.concrete, 3.67, 1.8, 0, Math.PI / 2); b.rod(1.0, 2.66, M.dark, 3.67, 1.8, 0, Math.PI / 2);
    } else {
      pallet(b, -4, 0, 0, 2.6, 2); b.box(2.4, 1.1, 1.8, M.blocks, -4, .8, 0); b.box(1.2, .55, 1.8, M.blocks, -4.6, 1.63, 0);
      b.box(2.6, .7, 1.4, M.orange, 4, .8, 0); b.box(2.9, .12, 1.7, M.dark, 4, 1.2, 0); for (const z of [-.6, .6]) { b.rod(.8, .22, M.dark, 5.1, .4, z, Math.PI / 2); b.box(.12, .5, .12, M.dark, 3, .25, z); b.beam([3.2, .8, z], [1.9, 1, z], .1, M.scaffold); }
    }
    for (let k = 0; k < 2; k++) { const [side, lid] = drums[(i + k) % 2]; const d = new THREE.Mesh(drumGeo, [side, lid, lid]); d.position.set(9 + k * .85, .5, 1 - k * .9); d.rotation.y = i + k * 2; d.castShadow = d.receiveShadow = true; g.add(d); }
    shade(g, -4, .035, 0, 9, 4.6); shade(g, 4.5, .035, 0, 7, 3.6);
  }), i * 25 + 6, 150);

  for (let i = 0; i < 8; i++) place(chunk(-17, b => { // tapume
    b.box(20.2, 2.6, .12, M.fence, 0, 1.3, 0); for (let x = -10; x <= 10; x += 4) b.box(.2, 2.9, .2, M.scaffold, x, 1.45, .14); b.box(20.2, .16, .2, M.white, 0, 2.66, 0);
    b.box(4.4, 2, .06, M.posters[i % 3], -3, 1.4, .12);
  }), i * 20, 160);

  for (let i = 0; i < 6; i++) place(chunk(-25 - (i % 2) * 4, b => { // prédios em construção
    const floors = 4 + (i * 3) % 4, w = 14;
    for (let f = 0; f <= floors; f++) {
      const y = f * 3.1;
      if (f) b.box(w + .5, .34, 6.4, M.concrete, 0, y, 0);
      if (f < floors) for (let x = -w / 2; x <= w / 2; x += w / 4) for (const z of [-2.8, 2.8]) b.box(.4, 3.1, .4, M.concrete, x, y + 1.55, z);
      if (f < floors - 2) b.box(w * .5, 2.7, .2, M.blocks, (f % 2 ? 1 : -1) * w / 4, y + 1.55, -2.4);
      if (f === floors - 1) b.box(w + .7, 1.4, .05, M.net, 0, y + .85, 3.25);
    }
    for (let x = -w / 2; x <= w / 2; x += w / 4) for (let k = 0; k < 3; k++) b.rod(.06, 1.4, M.rust, x + (k - 1) * .12, floors * 3.1 + .7, 2.8);
  }), i * 27 + 11, 162);

  const jibs = [];
  for (let i = 0; i < 3; i++) { // gruas de torre girando
    const g = chunk(-36 - i * 3, b => {
      for (const x of [-.8, .8]) for (const z of [-.8, .8]) b.beam([x, 0, z], [x, 24, z], .22, i % 2 ? M.orange : M.yellow);
      for (let y = 0; y < 24; y += 1.6) { b.beam([-.8, y, .8], [.8, y + 1.6, .8], .1, M.yellow); b.beam([.8, y, .8], [.8, y + 1.6, -.8], .1, M.yellow); }
      b.box(2.4, 1, 2.4, M.concrete, 0, .5, 0);
    });
    const jib = chunk(0, b => {
      for (const z of [-.6, .6]) b.beam([-6, 0, z], [17, 0, z], .2, M.yellow);
      b.beam([-6, 1.3, 0], [17, 1.3, 0], .18, M.yellow);
      for (let x = -6; x < 17; x += 1.5) for (const z of [-.6, .6]) { b.beam([x, 0, z], [x + .75, 1.3, 0], .08, M.yellow); b.beam([x + .75, 1.3, 0], [x + 1.5, 0, z], .08, M.yellow); }
      b.box(2.6, 1.4, 1.6, M.concrete, -5, -.3, 0); b.box(1.6, 1.5, 1.4, M.white, 1, -.9, .9); b.box(1.2, .7, 1.45, M.glass, 1.25, -.75, .93);
      b.beam([13, 0, 0], [13, -8, 0], .05, M.dark); b.box(2.6, .5, 1.4, M.steel, 13, -8.3, 0);
    });
    jib.position.set(0, 24.2, 0); g.add(jib); jibs.push({ jib, phase: i * 2.1 }); place(g, i * 55 + 20, 165);
  }

  // escavadeira cavando e betoneira girando, na frente do tapume
  const diggers = [], mixers = [];
  for (let i = 0; i < 2; i++) {
    const g = chunk(-12.5, b => {
      for (const z of [-.95, .95]) { b.box(3.6, .7, .55, M.dark, 0, .42, z); for (const x of [-1.8, 1.8]) b.rod(.8, .56, M.dark, x, .42, z, Math.PI / 2); for (let x = -1.5; x <= 1.5; x += .75) b.rod(.45, .62, M.chrome, x, .4, z, Math.PI / 2); }
      b.box(2.9, .9, 1.9, M.yellow, -.2, 1.25, 0); b.box(1.2, 1.3, 1, M.yellow, .35, 2.3, -.4); b.box(1.05, .9, 1.04, M.glass, .4, 2.4, -.4); b.box(1, .7, 1.8, M.orange, -1.55, 1.7, 0);
      b.rod(.22, .9, M.dark, -1.3, 2.35, .5);
    });
    const arm = chunk(0, b => { b.box(2.8, .36, .32, M.yellow, 1.2, .7, 0, 0, .52); b.beam([.3, .1, .22], [1.9, 1, .22], .11, M.chrome); });
    const stick = chunk(0, b => { b.box(2, .28, .26, M.yellow, .65, -.7, 0, 0, -.83); b.box(.85, .65, 1, M.dark, 1.45, -1.55, 0, 0, .3); for (const z of [-.3, 0, .3]) b.box(.35, .08, .1, M.chrome, 1.95, -1.8, z, 0, -.4); });
    arm.position.set(1, 1.5, .55); stick.position.set(2.4, 1.4, 0); arm.add(stick); g.add(arm); shade(g, 0, .035, 0, 6, 3.6);
    diggers.push({ arm, stick, phase: i * 3 }); place(g, i * 68 + 16, 136);
  }
  for (let i = 0; i < 2; i++) {
    const g = chunk(-12.5, b => {
      b.box(5.6, .4, 1.7, M.dark, 0, .85, 0); b.box(1.5, 1.7, 1.9, M.white, 2.35, 1.85, 0); b.box(1, .7, 1.94, M.glass, 2.65, 2.2, 0); b.box(.2, .4, 1.9, M.dark, 3.15, 1.2, 0);
      for (const x of [-2, -.8, 2.3]) for (const z of [-.95, .95]) { b.rod(1.05, .4, M.dark, x, .55, z, Math.PI / 2); b.rod(.5, .44, M.chrome, x, .55, z, Math.PI / 2); }
    });
    const tilt = new THREE.Group(); tilt.position.set(-.7, 2.05, 0); tilt.rotation.z = .2;
    const profile = [[.05, -1.9], [.75, -1.6], [1.08, -.6], [1.1, .2], [.8, 1.1], [.5, 1.7], [.42, 1.75]].map(p => new THREE.Vector2(...p));
    const drum = new THREE.Group(); const shell = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), M.white); shell.castShadow = shell.receiveShadow = true; drum.add(shell);
    for (let k = 0; k < 2; k++) { // faixas em espiral, para ver o giro
      const pts = Array.from({ length: 40 }, (_, j) => { const t = j / 39, y = -1.6 + t * 3, r = (y < -.6 ? .75 + (y + 1.6) * .33 : y < .2 ? 1.09 : y < 1.1 ? 1.1 - (y - .2) * .33 : .8 - (y - 1.1) * .5) + .03, a = t * 7 + k * Math.PI; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
      drum.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .07, 6), M.orange));
    }
    const spin = new THREE.Group(); spin.rotation.z = Math.PI / 2; spin.add(drum); tilt.add(spin); g.add(tilt); shade(g, 0, .035, 0, 8, 3.4);
    mixers.push(drum); place(g, i * 68 + 50, 136);
  }

  for (let i = 0; i < 8; i++) place(chunk(6.2 + (i % 3) * 1.6, b => { // na frente, baixinho: cones, cavaletes e entulho
    if (i % 2) { for (const x of [-.8, .8]) { b.box(.1, .8, .5, M.dark, x, .4, 0); } b.box(2, .28, .08, M.stripes, 0, .72, 0); b.box(2, .2, .08, M.stripes, 0, .36, 0); }
    else for (const x of [0, 1.1]) { b.box(.55, .08, .55, M.dark, x, .05, 0); b.add(new THREE.CylinderGeometry(.06, .2, .7, 14), M.orange, x, .43, 0); b.add(new THREE.CylinderGeometry(.112, .137, .14, 14), M.white, x, .45, 0); }
    for (let k = 0; k < 7; k++) b.add(unit.ball, k % 3 ? M.blocks : M.concrete, 3 + rnd(-1.2, 1.2), rnd(.05, .15), rnd(-.6, .6), rnd(.2, .6), rnd(.15, .35), rnd(.2, .5), rnd(0, 6));
    if (i % 4 === 0) for (let k = 0; k < 3; k++) b.box(2.4, .07, .22, M.wood, -3.4, .05 + k * .075, rnd(-.1, .1), rnd(-.08, .08));
  }), i * 16 + 9, 128);

  // lâmpadas de obra que acendem no fim de tarde
  const lampGlow = new THREE.MeshStandardMaterial({ color: 0xfff1c0, emissive: 0xffc860, emissiveIntensity: 1.1 * DIM });
  for (let i = 0; i < 6; i++) place(chunk(-10.5, b => { b.rod(.14, 3.6, M.scaffold, 0, 1.8, 0); b.box(.7, .36, .26, M.dark, 0, 3.7, 0); b.box(.56, .24, .06, lampGlow, 0, 3.7, .14); b.box(.5, .1, .5, M.concrete, 0, .05, 0); }), i * 24 + 2, 144);

  // poeira dourada no ar
  const dustN = PHONE ? 90 : 180, dustPos = new Float32Array(dustN * 3);
  const dustSeed = Array.from({ length: dustN }, () => [rnd(-28, 28), rnd(.3, 12), rnd(-10, 7), rnd(.1, .5)]);
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const motes = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffe2b0, size: 2.2, sizeAttenuation: false, transparent: true, opacity: .55, depthWrite: false }));
  motes.frustumCulled = false; world.add(motes);

  /* ---------- queda na terra: torrões e nuvem de poeira ---------- */
  const CLODS = PHONE ? 70 : 130;
  const clods = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x8a5c38, roughness: 1 }), CLODS);
  clods.frustumCulled = false; clods.count = 0; clods.castShadow = true; scene.add(clods);
  const puff = document.createElement('canvas'); puff.width = puff.height = 64;
  const pg = puff.getContext('2d'), grd = pg.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(214,168,120,.9)'); grd.addColorStop(.55, 'rgba(196,150,108,.45)'); grd.addColorStop(1, 'rgba(196,150,108,0)');
  pg.fillStyle = grd; pg.fillRect(0, 0, 64, 64);
  const puffTex = new THREE.CanvasTexture(puff); puffTex.colorSpace = THREE.SRGBColorSpace;
  const bits = [], clouds = [], m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
  // as nuvens de poeira são sempre as mesmas, reaproveitadas
  const crashPuffs = Array.from({ length: 28 }, () => new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })));
  let crashNext = 0;
  function clear() { bits.length = 0; clods.count = 0; for (const c of clouds) scene.remove(c.s); clouds.length = 0; }
  function crash(x, z) {
    for (let i = 0; i < CLODS; i++) { const a = Math.random() * 6.283, v = rnd(.5, 4.2); bits.push({ x, y: .15, z, vx: Math.cos(a) * v, vy: rnd(1.5, 6.5), vz: Math.sin(a) * v, s: rnd(.03, .12), r: rnd(0, 6), life: rnd(.8, 1.6) }); }
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, v = rnd(.4, 3), s = crashPuffs[crashNext++ % crashPuffs.length]; s.position.set(x, .3, z); scene.add(s); clouds.push({ s, vx: Math.cos(a) * v, vy: rnd(.3, 2), vz: Math.sin(a) * v, age: 0, life: rnd(.8, 1.4), size: rnd(.7, 1.3) }); }
  }
  function effects(dt) {
    let n = 0;
    for (let i = bits.length - 1; i >= 0; i--) {
      const d = bits[i]; d.life -= dt;
      if (d.life <= 0) { bits.splice(i, 1); continue; }
      d.vy -= 15 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.r += dt * 8;
      if (d.y < d.s) { d.y = d.s; d.vy *= -.3; d.vx *= .6; d.vz *= .6; }
      if (n < CLODS) clods.setMatrixAt(n++, m4.compose(ps.set(d.x, d.y, d.z), qt.setFromEuler(eu.set(d.r, d.r * .7, 0)), sc.setScalar(d.s * Math.min(1, d.life * 3))));
    }
    clods.count = n; clods.instanceMatrix.needsUpdate = true;
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i]; c.age += dt; const k = c.age / c.life;
      if (k >= 1) { scene.remove(c.s); clouds.splice(i, 1); continue; }
      c.vx *= Math.exp(-dt * 2); c.vz *= Math.exp(-dt * 2); c.s.position.x += c.vx * dt; c.s.position.y += c.vy * dt * (1 - k); c.s.position.z += c.vz * dt;
      c.s.scale.setScalar(c.size * (.7 + k * 1.7)); c.s.material.opacity = .95 * (1 - k * k);
    }
  }

  let time = 0;
  return {
    cargo, env, world, crash, clear,
    show(on) { world.visible = on; if (!on) { bits.length = 0; clods.count = 0; for (const c of clouds) scene.remove(c.s); clouds.length = 0; } },
    update(dt, centerX) {
      time += dt;
      world.position.x = centerX;
      for (const t of [M.earth.map, M.earth.normalMap, M.earth.roughnessMap]) t.offset.x = (((centerX / 10) % 1) + 1) % 1;
      for (const it of items) it.o.position.x = (((it.base - centerX) % it.span) + it.span * 1.5) % it.span - it.span / 2;
      for (const j of jibs) j.jib.rotation.y = Math.sin(time * .12 + j.phase) * .9 + j.phase;
      for (const d of diggers) { const c = Math.sin(time * .9 + d.phase); d.arm.rotation.z = c * .16; d.stick.rotation.z = Math.sin(time * .9 + d.phase - 1.1) * .34; }
      for (const d of mixers) d.rotation.y += dt * 1.6;
      for (let i = 0; i < dustN; i++) { const [x, y, z, v] = dustSeed[i]; dustPos[i * 3] = (((x + time * v - centerX) % 56) + 84) % 56 - 28; dustPos[i * 3 + 1] = y + Math.sin(time * v + i) * .5; dustPos[i * 3 + 2] = z + Math.cos(time * v * .7 + i) * .4; }
      dustGeo.attributes.position.needsUpdate = true;
      effects(dt);
    },
  };
}
