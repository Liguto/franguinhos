// Fase Avenida: pista ao entardecer e veículos como alvos.
// A simulação acompanha o trânsito: os veículos ficam "parados" e é o mundo que passa.
import * as THREE from './vendor/three.module.min.js';
import { createSidewalks, BLOCK, PHONE, DIM } from './calcada.js';
export { PHONE, DIM };

export const SPEED = 13; // velocidade com que a pista corre
export const VEHICLES = {
  onibus: { w: 7, top: 3.1, colors: [0xfda41d, 0x289afd, 0xff5a6a] },
  caminhao: { w: 5.4, top: 3.6, colors: [0xf0eefc, 0x8338fc, 0x2fbf8f] },
  van: { w: 3.7, top: 2.3, colors: [0x2fd0b0, 0xff6fc8, 0xf4f1ff] },
};

// quanto cada veículo ocupa: a cabine do caminhão passa da carroceria
export const rear = type => VEHICLES[type].w / 2 + .1;
export const front = type => VEHICLES[type].w / 2 + (type === 'caminhao' ? 2 : .1);
export const GAP = 1.4; // distância mínima entre dois veículos

export function createAvenue(scene, eva) {
  const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .15, ...o });
  const glass = std(0x172246, { roughness: .06, metalness: .85 });
  const rubber = std(0x14121c, { roughness: .9, metalness: 0 });
  const chrome = std(0xd8dcf0, { roughness: .22, metalness: .9 });
  const roofPlate = std(0x39336b, { roughness: .6 });
  const headlight = std(0xfff4c8, { emissive: 0xffe9a0, emissiveIntensity: 1.6 * DIM });
  const taillight = std(0xff3048, { emissive: 0xff2038, emissiveIntensity: 1.3 * DIM });
  const paints = new Map();
  const paint = c => paints.get(c) || paints.set(c, std(c, { roughness: .3, metalness: .25 })).get(c);
  const ringMats = [0xffffff, 0xfda41d, 0xffffff].map(eva);
  const rings = [1.15, .8, .38].map(r => new THREE.CircleGeometry(r, 36));
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const wheelGeo = new THREE.CylinderGeometry(.52, .52, .36, 22); wheelGeo.rotateX(Math.PI / 2);

  function mesh(geo, mat, x, y, z, parent) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  const block = (w, h, d, mat, x, y, z, parent) => { const m = mesh(cube, mat, x, y, z, parent); m.scale.set(w, h, d); return m; };
  const roundedCache = new Map();
  function rounded(w, h, d, r, mat, x, y, z, parent) { // caixa de cantos arredondados
    const key = [w, h, d, r].join();
    let geo = roundedCache.get(key);
    if (!geo) {
      const b = .09, W = w / 2 - b, H = h / 2 - b, s = new THREE.Shape();
      s.moveTo(-W + r, -H); s.lineTo(W - r, -H); s.quadraticCurveTo(W, -H, W, -H + r); s.lineTo(W, H - r);
      s.quadraticCurveTo(W, H, W - r, H); s.lineTo(-W + r, H); s.quadraticCurveTo(-W, H, -W, H - r); s.lineTo(-W, -H + r); s.quadraticCurveTo(-W, -H, -W + r, -H);
      geo = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 });
      geo.translate(0, 0, -(d - b * 2) / 2);
      roundedCache.set(key, geo);
    }
    return mesh(geo, mat, x, y, z, parent);
  }
  function wheels(g, road, xs, zs = 1.16) {
    for (const x of xs) for (const z of [-zs, zs]) {
      const w = new THREE.Group(); w.position.set(x, road + .52, z); g.add(w);
      mesh(wheelGeo, rubber, 0, 0, 0, w);
      const hub = mesh(wheelGeo, chrome, 0, 0, Math.sign(z) * .03, w); hub.scale.set(.5, .5, 1.05);
      block(.62, .09, .02, rubber, 0, 0, Math.sign(z) * .23, w);
      g.userData.wheels.push(w);
    }
  }
  function windows(g, x0, x1, y, h, n, z) {
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) for (const s of [-z, z]) block(step - .14, h, .05, glass, x0 + step * (i + .5), y, s, g);
  }
  function lights(g, front, back, y) {
    for (const z of [-.85, .85]) { block(.1, .24, .42, headlight, front, y, z, g); block(.1, .3, .34, taillight, back, y, z, g); }
  }

  // o teto fica na altura 0 do grupo; a pista, em -top
  function build(type, color) {
    const { w, top } = VEHICLES[type], road = -top, body = paint(color);
    const g = new THREE.Group(); g.userData.wheels = [];
    if (type === 'caminhao') {
      const h = top - 1.05;
      rounded(w, h, 2.66, .18, body, 0, -h / 2, 0, g);
      for (let x = -w / 2 + .5; x < w / 2; x += .75) for (const z of [-1.34, 1.34]) block(.07, h - .5, .03, chrome, x, -h / 2, z, g);
      block(w + 1.9, .28, 1.9, rubber, .95, road + .85, 0, g);
      rounded(1.7, top - 1.6, 2.5, .45, paint(0x289afd), w / 2 + 1.05, road + .7 + (top - 1.6) / 2, 0, g);
      block(.06, .75, 2.1, glass, w / 2 + 1.9, road + top - 1.55, 0, g);
      for (const z of [-1.27, 1.27]) block(.8, .7, .04, glass, w / 2 + 1.25, road + top - 1.55, z, g);
      lights(g, w / 2 + 1.92, -w / 2 - .02, road + 1.25);
      wheels(g, road, [-w / 2 + .75, -w / 2 + 1.95, w / 2 - .5, w / 2 + 1.25]);
    } else {
      const h = top - .5, van = type === 'van';
      rounded(w, h, 2.6, van ? .5 : .32, body, 0, -h / 2, 0, g);
      if (van) windows(g, -w / 2 + .35, w / 2 - .25, -.58, .66, 3, 1.31);
      else windows(g, -w / 2 + .3, w / 2 - .3, -.82, .85, 8, 1.31);
      block(.05, van ? .7 : 1.2, 2.1, glass, w / 2 + .01, van ? -.62 : -.95, 0, g);
      block(.05, .5, 1.9, glass, -w / 2 - .01, -.65, 0, g);
      for (const z of [-1.31, 1.31]) block(w - .5, .16, .04, chrome, 0, -h + .62, z, g);
      lights(g, w / 2 + .03, -w / 2 - .03, road + 1);
      wheels(g, road, [-w / 2 + .8, w / 2 - .8]);
    }
    return g;
  }

  function vehicle(x, type, color) {
    const { w, top } = VEHICLES[type], g = build(type, color);
    g.position.set(x, top, 0); scene.add(g);
    block(w - .3, .03, 2.3, roofPlate, 0, .005, 0, g);
    const target = new THREE.Group(); target.position.y = .025; g.add(target);
    rings.forEach((geo, i) => {
      const d = new THREE.Mesh(geo, ringMats[i]); d.rotation.x = -Math.PI / 2; d.position.y = i * .008; d.receiveShadow = true;
      d.scale.setScalar(Math.min(1, w / 3.6)); target.add(d);
    });
    return { g, type, rings: target, x, top, w, baseX: x, baseTop: top, move: null, t: Math.random() * 6.28, dispose: () => scene.remove(g) };
  }

  /* ---------- cenário que passa ---------- */
  const world = new THREE.Group(); world.visible = false; scene.add(world);
  const roadTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#2b2840'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? '#353250' : '#232033'; g.fillRect(Math.random() * 256, Math.random() * 512, 3, 3); }
    g.fillStyle = '#e9e4ff'; g.fillRect(0, 14, 256, 9); g.fillRect(0, 489, 256, 9);
    g.fillStyle = '#ffd36b'; for (const y of [170, 336]) g.fillRect(30, y, 130, 8); // faixas tracejadas
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(40, 1);
    return t;
  })();
  const flat = (w, d, mat, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); m.receiveShadow = true; world.add(m); return m; };
  flat(320, 16, std(0xffffff, { map: roadTex, roughness: .55, metalness: .1 }), 0, 0);
  flat(320, 240, std(0x241d3f, { roughness: .95, metalness: 0 }), -.05, 0);

  const items = []; // tudo que passa e reaparece na frente
  const post = std(0x3b3760), bulb = std(0xffe2a8, { emissive: 0xffc46b, emissiveIntensity: 2.4 * DIM });
  const leaf = [std(0x2e8f7a, { roughness: .8 }), std(0x6b4fbf, { roughness: .8 })], crown = new THREE.IcosahedronGeometry(.9, 1);
  for (let i = 0; i < 16; i++) {
    const lamp = new THREE.Group(); lamp.position.z = -8.7; world.add(lamp);
    block(.18, 5.2, .18, post, 0, 2.6, 0, lamp); block(.12, .12, 1.3, post, 0, 5.2, .6, lamp); block(.5, .18, .55, bulb, 0, 5.05, 1.2, lamp);
    items.push({ o: lamp, base: i * 13, span: 208, own: 0 });
    const tree = new THREE.Group(); tree.position.z = -10.6; world.add(tree);
    block(.3, 1.2, .3, post, 0, .6, 0, tree); mesh(crown, leaf[i % 2], 0, 1.8, 0, tree).scale.set(1, 1.15, 1);
    items.push({ o: tree, base: i * 13 + 6.5, span: 208, own: 0 });
  }
  createSidewalks(8).forEach((o, i) => { world.add(o); items.push({ o, base: i * BLOCK, span: 8 * BLOCK, own: 0 }); });
  // carros da outra faixa, só de enfeite
  const traffic = [];
  [['van', 0x8338fc, 4.5], ['onibus', 0x3ad1ff, -3], ['van', 0xfda41d, 7], ['caminhao', 0xe8e4ff, -5]].forEach(([type, color, own], i) => {
    const g = build(type, color); g.position.set(0, VEHICLES[type].top, -5.3); g.scale.z = .9; world.add(g);
    const car = { o: g, base: i * 37, span: 150, own, speed: own, type, wheels: g.userData.wheels };
    items.push(car); traffic.push(car);
  });
  // cada carro olha o da frente: freia antes de chegar perto e nunca passa por dentro
  function drive(dt) {
    for (const car of traffic) {
      let lead = null, space = Infinity;
      for (const other of traffic) {
        if (other === car) continue;
        const ahead = (((other.base - car.base) % car.span) + car.span) % car.span;
        const free = ahead - front(car.type) - rear(other.type);
        if (ahead < car.span / 2 + 20 && free < space) { space = free; lead = other; }
      }
      let want = car.own;
      if (lead && space < 14) want = Math.min(want, lead.speed + (space - 4) * .8);
      car.speed += (want - car.speed) * Math.min(1, dt * 4);
      car.base += car.speed * dt;
      if (lead && space - (car.speed - lead.speed) * dt < GAP) { car.base -= Math.max(0, GAP - space); car.speed = Math.min(car.speed, lead.speed); }
    }
  }

  let travelled = 0;
  return {
    vehicle,
    world, traffic,
    get travelled() { return travelled; },
    update(dt, centerX, platforms) {
      travelled += SPEED * dt;
      drive(dt);
      roadTex.offset.x = ((centerX + travelled) / 8) % 1;
      world.position.x = centerX;
      for (const it of items) {
        it.o.position.x = (((it.base - travelled - centerX) % it.span) + it.span * 1.5) % it.span - it.span / 2;
        if (it.wheels) for (const w of it.wheels) w.rotation.z -= dt * 16;
      }
      for (const p of platforms) if (p.g.userData.wheels) for (const w of p.g.userData.wheels) w.rotation.z -= dt * SPEED / .52;
    },
  };
}
