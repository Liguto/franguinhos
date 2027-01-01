// Fase Porto: contêineres, barcaças que balançam e cargas penduradas em guindastes, sobre a água.
import * as THREE from './vendor/three.module.min.js';
import { DIM } from './calcada.js';
import * as tex from './porto_tex.js';
import { createWater, createSplashes } from './porto_water.js';
import { createGull } from './porto_gull.js';

export const CARGO = { chao: { w: 5.2, pad: .1 }, conteiner: { w: 5.2, pad: .1 }, barcaca: { w: 5.4, pad: .9 }, guindaste: { w: 5.2, pad: .1 } };
const H = 1.75; // altura de um contêiner
const COLORS = [0xe8453c, 0x2f7de0, 0x23a67a, 0xf29a1f, 0x8338fc, 0x1fb5c9];

export function createHarbor(scene, eva, normalMap, renderer) {
  let shore = 85;
  const env = tex.skyEnvironment(renderer, [-.65, .75, .17]); // mesma direção do sol do jogo
  const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .2, ...o });
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const grime = tex.grime(), dents = tex.dentNormals(normalMap);
  const worn = (color, o) => std(color, { map: grime, normalMap: dents, normalScale: new THREE.Vector2(.55, .55), ...o });
  const paints = new Map();
  const paint = c => paints.get(c) || paints.set(c, worn(c)).get(c);
  const dark = worn(0x2e344b, { roughness: .8 }), chrome = worn(0xc9d2e6, { roughness: .35, metalness: .85 });
  const yellow = worn(0xffb81f, { roughness: .5 }), white = worn(0xf2f4fa), red = worn(0xd9473c);
  const cube = new THREE.BoxGeometry(1, 1, 1), rod = new THREE.CylinderGeometry(.5, .5, 1, 10), ball = new THREE.IcosahedronGeometry(.5, 1);
  const rings = [1.15, .8, .38].map(r => new THREE.CircleGeometry(r, 36));
  function mesh(geo, mat, x, y, z, parent, w = 1, h = 1, d = 1) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  const box = (w, h, d, mat, x, y, z, parent) => mesh(cube, mat, x, y, z, parent, w, h, d);
  const beam = (a, b, r, mat, parent) => { // barra entre dois pontos
    const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from), len = dir.length();
    const m = mesh(rod, mat, 0, 0, 0, parent, r, len, r); m.position.copy(from).addScaledVector(dir, .5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); return m;
  };

  const foamMat = new THREE.MeshBasicMaterial({ map: tex.foamTexture(), transparent: true, depthWrite: false, color: 0xe6f7ff });
  // contêiner: chapa pintada (ferrugem, sujeira, nome) em 3 materiais e a armação numa peça só
  const normals = tex.containerNormals(normalMap), skins = new Map(), shells = new Map(), frames = new Map();
  const skin = color => skins.get(color) || skins.set(color, tex.containerMaterials(color, COLORS.indexOf(color), normals)).get(color);
  function shell(w, d) { // caixa com um material para cada par de faces
    const key = w + ':' + d;
    if (!shells.has(key)) {
      const geo = new THREE.BoxGeometry(w - .1, H - .12, d - .08); geo.clearGroups();
      for (let i = 0; i < 3; i++) geo.addGroup(i * 12, 12, i);
      shells.set(key, geo);
    }
    return shells.get(key);
  }
  function merge(parts) { // várias caixas [largura, altura, fundo, x, y, z] numa geometria só
    const unit = cube.toNonIndexed(), pos = [], nor = [], uv = [];
    for (const [sx, sy, sz, x, y, z] of parts) {
      const p = unit.attributes.position, n = unit.attributes.normal, t = unit.attributes.uv;
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) * sx + x, p.getY(i) * sy + y, p.getZ(i) * sz + z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(t.getX(i), t.getY(i)); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    return geo;
  }
  function frame(w, d) { // colunas e longarinas unidas numa geometria só
    const key = w + ':' + d;
    if (frames.has(key)) return frames.get(key);
    const parts = [];
    const add = (...p) => parts.push(p);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(.16, H, .16, sx * (w / 2 - .08), -H / 2, sz * (d / 2 - .08));
    for (const y of [-.07, -H + .07]) { for (const sz of [-1, 1]) add(w, .14, .14, 0, y, sz * (d / 2 - .07)); for (const sx of [-1, 1]) add(.14, .14, d, sx * (w / 2 - .07), y, 0); }
    const geo = merge(parts);
    frames.set(key, geo); return geo;
  }
  function container(parent, x, y, w, color, z = 0, d = 2.6) {
    mesh(shell(w, d), skin(color), x, y - H / 2, z, parent);
    mesh(frame(w, d), paint(new THREE.Color(color).multiplyScalar(.55).getHex()), x, y, z, parent);
  }
  const tint = () => COLORS[Math.floor(Math.random() * COLORS.length)];

  // o teto fica na altura 0 do grupo; a água, em -top
  function build(kind, top, w, color) {
    const g = new THREE.Group(), water = -top;
    if (kind === 'chao') { // área de pouso pintada no chão do pátio
      box(w, .02, 3.2, dark, 0, .024, 0, g);
      for (const z of [-1.55, 1.55]) box(w, .02, .14, yellow, 0, .042, z, g);
      for (const x of [-w / 2 + .07, w / 2 - .07]) box(.14, .02, 3.2, yellow, x, .042, 0, g);
      return g;
    }
    container(g, 0, 0, w, color);
    if (kind === 'conteiner') {
      for (let y = -H; y > water - .4; y -= H) container(g, (Math.random() - .5) * .35, y, w, tint());
    } else if (kind === 'barcaca') {
      const deck = -H;
      for (let y = deck; y > water + 1.2; y -= H) container(g, 0, y, w, tint());
      const hull = water + .55;
      box(w + 1.2, .9, 3.2, paint(0x26345c), 0, hull - .1, 0, g);
      box(w + 1.3, .22, 3.3, red, 0, water + .12, 0, g);
      box(w + 1.3, .14, 3.3, white, 0, hull + .42, 0, g);
      for (const sx of [-1, 1]) box(.9, .7, 2.2, paint(0x26345c), sx * (w / 2 + .75), hull - .05, 0, g);
      for (let x = -w / 2 + .3; x <= w / 2; x += 1.6) mesh(ball, dark, x, hull - .1, 1.68, g, .55, .55, .3); // pneus de amortecer
    } else { // pendurado no guindaste: cabos e braço ficam atrás, fora do caminho do salto
      const hook = [0, 9, -1.35];
      for (const sx of [-1, 1]) { beam([sx * (w / 2 - .25), 0, -1.22], hook, .07, chrome, g); box(.28, .2, .28, yellow, sx * (w / 2 - .25), .05, -1.22, g); }
      box(.7, .5, .45, yellow, 0, 9.1, -1.35, g);
      beam([0, 9.3, -1.35], [0, 11.5, -1.6], .07, chrome, g);
      box(.7, .5, 9, yellow, 0, 11.7, -5.4, g);                       // braço
      box(.9, water * -1 + 11.6, .9, yellow, 0, (11.6 + water) / 2, -9.6, g); // torre
      box(2.4, .5, 2.4, dark, 0, water + .25, -9.6, g);
    }
    return g;
  }

  const contactMat = new THREE.MeshBasicMaterial({ map: tex.contactTexture(), transparent: true, depthWrite: false, opacity: .62 });
  const plate = new THREE.PlaneGeometry(1, 1, 28, 14); plate.rotateX(-Math.PI / 2);
  const decal = (mat, x, y, z, w, d, parent) => { const m = new THREE.Mesh(plate, mat); m.position.set(x, y, z); m.scale.set(w, 1, d); parent.add(m); return m; };

  function cargo(x, kind, top, w = CARGO[kind].w, color = tint()) {
    const g = build(kind, top, w, color);
    g.position.set(x, top, 0); scene.add(g);
    if (kind === 'conteiner' || kind === 'barcaca') {
      if (x > shore) g.userData.foam = decal(foamMat, 0, -top + .05, 0, (kind === 'barcaca' ? w + 3.6 : w + 1.7), kind === 'barcaca' ? 5.6 : 4.6, g);
      else decal(contactMat, 0, -top + .065, 0, w * 1.55, 4.8, g);
    }
    const target = new THREE.Group(); target.position.y = kind === 'chao' ? .06 : .03; g.add(target);
    [0xffffff, 0xfda41d, 0xffffff].forEach((c, i) => {
      const d = new THREE.Mesh(rings[i], eva(c)); d.rotation.x = -Math.PI / 2; d.position.y = i * .008; d.receiveShadow = true;
      d.scale.setScalar(Math.min(1, w / 3.6, 1.12)); target.add(d);
    });
    return { g, type: kind, rings: target, x, top, w, baseX: x, baseTop: top, move: null, t: Math.random() * 6.28, dispose: () => scene.remove(g) };
  }

  /* ---------- cenário ---------- */
  const world = new THREE.Group(); world.visible = false; scene.add(world);
  // água: ondas de ruído no relevo, marola nos vértices e as ondas simuladas de quem cai
  const waves = tex.waterNormals(normalMap); waves.repeat.set(16, 13);
  const water = std(0x0f6a8a, { roughness: .12, metalness: .55, normalMap: waves, normalScale: new THREE.Vector2(.27, .27), envMapIntensity: 1.15 });
  const fluid = createWater(water, foamMat);
  world.add(fluid.surface());
  const splashes = createSplashes(scene, fluid, foamMat.map);

  const items = []; // o que se repete ao longo do cais
  const add = (o, base, span, bob = 0) => { world.add(o); items.push({ o, base, span, bob, y: o.position.y, z: o.position.z }); };
  const group = z => { const g = new THREE.Group(); g.position.z = z; return g; };
  const SPAN = 180;
  const concreteSide = worn(0x8c93ad, { roughness: .9, metalness: 0 });
  const deckTop = std(0xffffff, { ...tex.quayMaps(normalMap), roughness: .75, metalness: .05 });
  const deck = [yellow, yellow, deckTop, yellow, yellow, yellow];
  for (let i = 0; i < 6; i++) { // cais ao fundo, com pilhas de contêineres
    const q = group(-22);
    box(30.2, 1.4, 7, concreteSide, 0, .2, 0, q); box(30.2, .2, 7.2, deck, 0, .95, 0, q);
    for (let x = -13; x <= 13; x += 5.4) for (let level = 1, n = Math.floor(Math.random() * 4); level <= n; level++) container(q, x, .9 + level * H, 5.1, tint(), -1.2);
    for (let x = -14; x <= 14; x += 4) mesh(rod, dark, x, 1.35, 3.1, q, .4, .6, .4);
    add(q, i * 30, SPAN);
  }
  for (let i = 0; i < 4; i++) { // pórticos
    const c = group(-25.5);
    for (const x of [-4, 4]) for (const z of [-2, 2]) beam([x, .9, z], [x * .7, 14, z * .6], .55, i % 2 ? red : yellow, c);
    box(8, .8, 3, i % 2 ? red : yellow, 0, 14, 0, c); box(1, .8, 13, i % 2 ? red : yellow, 0, 15, 3, c);
    box(1.6, 1.4, 1.6, white, 0, 13, 6, c); beam([0, 15, 9], [0, 10, 9], .08, dark, c); container(c, 0, 10, 4.6, tint(), 9);
    add(c, i * 45 + 8, SPAN);
  }
  const lighthouse = group(-34);
  mesh(rod, dark, 0, .5, 0, lighthouse, 5, 1.4, 5);
  for (let i = 0; i < 6; i++) mesh(rod, i % 2 ? red : white, 0, 2 + i * 1.8, 0, lighthouse, 2.6 - i * .22, 1.8, 2.6 - i * .22);
  mesh(ball, std(0xfff0b0, { emissive: 0xffd860, emissiveIntensity: DIM }), 0, 12.9, 0, lighthouse, 1.3, 1.3, 1.3); mesh(rod, red, 0, 13.8, 0, lighthouse, 1.8, .5, 1.8);
  add(lighthouse, 70, SPAN);
  for (let i = 0; i < 2; i++) { // navios
    const s = group(-30 - i * 3);
    box(17, 2.4, 4, paint(i ? 0x8338fc : 0x27406e), 0, 1.3, 0, s); box(17.2, .5, 4.1, red, 0, .25, 0, s); box(3, 1.6, 3.4, paint(i ? 0x8338fc : 0x27406e), 9.5, 1.7, 0, s);
    box(3.4, 3, 3, white, -6, 4, 0, s); box(3.5, .6, 3.1, dark, -6, 4.6, 0, s); mesh(rod, red, -6.6, 6.4, 0, s, 1, 2, 1);
    for (let x = -2.6; x <= 6; x += 4.3) for (let level = 1; level <= 1 + (x > 0 ? 1 : 0); level++) container(s, x, 2.5 + level * H, 4.1, tint(), 0, 3);
    add(s, 30 + i * 90, SPAN, .15);
  }
  for (let i = 0; i < 8; i++) { // boias na frente
    const b = group(6.5 + (i % 3) * 2.2);
    mesh(rod, i % 2 ? red : yellow, 0, .35, 0, b, 1, .7, 1); mesh(rod, white, 0, .5, 0, b, 1.04, .14, 1.04); mesh(rod, dark, 0, 1.05, 0, b, .16, .8, .16); mesh(ball, paint(0xff6b3d), 0, 1.55, 0, b, .4, .4, .4);
    add(b, i * 14 + 3, 112, .18);
  }
  const gulls = Array.from({ length: 7 }, (_, i) => {
    const bird = createGull(); world.add(bird.g);
    return { ...bird, x: i * 17, y: 9 + (i * 3.7) % 7, z: -8 - (i * 5.3) % 14, v: 1.5 + (i % 3) * .7 };
  });

  // pátio: concreto com faixas pintadas, até a beira do cais (x = shore)
  const slabs = tex.yardMaps(normalMap);
  for (const t of Object.values(slabs)) t.repeat.set(32, 6.4);
  const yard = new THREE.Group(); yard.visible = false; scene.add(yard);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(320, 64), std(0xffffff, { ...slabs, roughness: 1, metalness: .05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, .02, 13.5); floor.receiveShadow = true; yard.add(floor);
  box(.5, .14, 64, yellow, -.25, .08, 13.5, yard);                       // borda do cais
  const props = []; // o que fica no pátio
  const prop = (o, base, span) => { scene.add(o); o.visible = false; props.push({ o, base, span }); };
  const barrelSkin = [0xd9473c, 0x289afd, 0x3b9a62].map(c => { const [side, lid] = tex.barrelMaterials(c); return [side, lid, lid]; });
  function barrel() { // cilindro com duas nervuras e alguns amassados sorteados
    const geo = new THREE.CylinderGeometry(.36, .36, 1.05, 30, 20), p = geo.attributes.position;
    const hits = Array.from({ length: 4 }, () => [Math.random() * 6.28, (Math.random() - .5) * .8, .2 + Math.random() * .22, .05 + Math.random() * .07]);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z);
      if (r < .01) continue;
      const a = Math.atan2(z, x);
      let k = 1 + Math.max(0, 1 - Math.abs(Math.abs(y) - .2) / .05) * .07 + (Math.abs(y) > .49 ? .05 : 0);
      for (const [ha, hy, size, deep] of hits) { const da = Math.atan2(Math.sin(a - ha), Math.cos(a - ha)) * .36, d = Math.hypot(da, y - hy) / size; if (d < 1) k -= (1 - d * d) * deep / .36; }
      p.setX(i, x * k); p.setZ(i, z * k);
    }
    geo.computeVertexNormals(); return geo;
  }
  const barrelGeo = [barrel(), barrel(), barrel()];
  const wood = worn(0xc08a52, { roughness: .95, metalness: 0 });
  const palletGeo = merge([...[-.6, -.3, 0, .3, .6].map(x => [.24, .05, 1.2, x * 1.12, .2, 0]), ...[-.66, 0, .66].flatMap(x => [-.5, 0, .5].map(z => [.24, .14, .18, x, .1, z])), ...[-.5, 0, .5].map(z => [1.6, .04, .2, 0, .02, z])]);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Group();
    for (const z of [-5.5, 5.5]) for (let x = -12; x < 12; x += 3) box(1.8, .02, .16, z < 0 ? white : yellow, x, .024, z, s); // faixas
    const lift = new THREE.Group(); lift.position.set(-7, 0, -8.5); s.add(lift); // empilhadeira
    box(2, .9, 1.3, yellow, 0, .85, 0, lift); box(1, 1, 1.2, dark, -.3, 1.8, 0, lift); box(.14, 2.4, 1.1, dark, 1.15, 1.4, 0, lift);
    for (const z of [-.3, .3]) box(1.1, .08, .2, chrome, 1.75, .35, z, lift);
    for (const x of [-.6, .65]) for (const z of [-.7, .7]) { const wh = mesh(rod, dark, x, .4, z, lift, .75, .3, .75); wh.rotation.x = Math.PI / 2; }
    for (let k = 0; k < 4; k++) { // tambores amassados, um deles tombado
      const drum = mesh(barrelGeo[(i + k) % 3], barrelSkin[(i + k) % 3], 1 + k * .82, .545, -9 - (k % 2) * .7, s);
      drum.rotation.y = k * 2.1 + i;
      if (k === 3) { drum.position.set(4.3, .37, -8.6); drum.rotation.set(0, .5 + i, Math.PI / 2); }
    }
    for (let k = 0; k < 3; k++) { const p = mesh(palletGeo, wood, 7, .02 + k * .24, -8, s); p.rotation.y = (k - 1) * .09; }
    for (const x of [-2, 9.5]) { mesh(rod, paint(0xff6b1a), x, .42, 7, s, .34, .7, .34); box(.55, .08, .55, dark, x, .12, 7, s); mesh(rod, white, x, .5, 7, s, .37, .14, .37); } // cones
    prop(s, i * 27 + 4, 135);
  }

  let time = 0;
  return {
    cargo, env,
    world, yard,
    get shore() { return shore; },
    set shore(x) { shore = x; },
    splash: splashes.splash,
    show(on) { world.visible = yard.visible = on; if (!on) splashes.clear(); if (!on) for (const p of props) p.o.visible = false; },
    update(dt, centerX, platforms = []) {
      time += dt;
      world.position.x = centerX;
      const end = Math.min(shore, centerX + 160); // o concreto acaba na beira do cais
      yard.position.x = end; floor.position.x = -160; yard.visible = end > centerX - 70;
      for (const t of Object.values(slabs)) t.offset.x = (((end - 320) / 10) % 1 + 1) % 1;
      for (const p of props) {
        const x = centerX + (((p.base - centerX) % p.span) + p.span * 1.5) % p.span - p.span / 2;
        p.o.position.x = x; p.o.visible = x + 13 < shore;
      }
      waves.offset.set((centerX * 16 / 320 + time * .012) % 1, (time * .016) % 1);
      // barcaças e pilhas na água vão soltando ondinhas e um respingo de vez em quando
      for (const p of platforms) if (p.g.userData.foam && Math.random() < dt * 5) {
        const side = Math.random() < .5 ? -1 : 1, edge = p.w / 2 + (p.type === 'barcaca' ? 1 : .2), x = p.g.position.x + side * edge, z = (Math.random() - .5) * 3;
        fluid.disturb(x, z, .45, .018 + Math.random() * .025);
        if (Math.random() < .12) splashes.burst(x, z, 6, .9, 2.2, .03);
      }
      fluid.update(dt, time, centerX, shore); splashes.update(dt);
      foamMat.opacity = .82 + Math.sin(time * 2.3) * .18;
      for (const p of platforms) if (p.g.userData.foam) p.g.userData.foam.position.y = -p.top + .05;
      for (const it of items) {
        if (it.z > 0) it.o.visible = it.o.position.x + centerX > shore + 1; // boia só na água
        it.o.position.x = (((it.base - centerX) % it.span) + it.span * 1.5) % it.span - it.span / 2;
        if (it.bob) { it.o.position.y = it.y + Math.sin(time * 1.6 + it.base) * it.bob; it.o.rotation.z = Math.sin(time * 1.1 + it.base) * it.bob * .25; }
      }
      for (const b of gulls) {
        b.x += b.v * dt;
        b.g.position.set((((b.x - centerX) % 90) + 135) % 90 - 45, b.y + Math.sin(time + b.z) * .5, b.z);
        b.flap(time * 7 + b.z); b.g.rotation.x = Math.sin(time * .7 + b.z) * .12;
      }
    },
  };
}
