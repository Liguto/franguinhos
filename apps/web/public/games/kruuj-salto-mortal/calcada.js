// Calçada procedural da Avenida: placas, meio-fio, mobiliário e lojinhas no pé dos prédios.
// Cada quarteirão vira só duas malhas (com e sem luz própria), para pesar pouco no celular.
import * as THREE from './vendor/three.module.min.js';

export const BLOCK = 26;
// tela de celular brilha mais: lá as luzes entram mais fracas
export const PHONE = matchMedia('(pointer: coarse)').matches;
export const DIM = PHONE ? .65 : 1;

export function createSidewalks(count) {
  const shapes = {
    box: new THREE.BoxGeometry(1, 1, 1).toNonIndexed(),
    tube: new THREE.CylinderGeometry(.5, .5, 1, 10).toNonIndexed(),
    ball: new THREE.IcosahedronGeometry(.5, 1),
  };
  const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: .05 });
  const lit = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: 1.1 * DIM });
  lit.onBeforeCompile = s => { // a luz usa a cor de cada vértice
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif');
  };
  lit.vertexColors = true;

  let seed = 1;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = list => list[Math.floor(random() * list.length)];

  function block(n) {
    seed = 977 + n * 131;
    const parts = { solid: { p: [], n: [], c: [] }, lit: { p: [], n: [], c: [] } };
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), color = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
    function add(shape, col, x, y, z, w, h, d, rx = 0, to = 'solid') {
      const g = shapes[shape], pos = g.attributes.position, nor = g.attributes.normal, out = parts[to];
      m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, 0, 0)), new THREE.Vector3(w, h, d)); nm.getNormalMatrix(m); color.set(col);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m); out.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); out.n.push(v.x, v.y, v.z);
        out.c.push(color.r, color.g, color.b);
      }
    }
    const box = (...a) => add('box', ...a), tube = (...a) => add('tube', ...a), ball = (...a) => add('ball', ...a);

    // placas de piso, uma a uma, com pequenas diferenças de cor e altura
    const pave = (z0, z1, rows) => {
      const depth = (z1 - z0) / rows, step = 1.3;
      for (let r = 0; r < rows; r++) for (let x = 0; x < BLOCK - .1; x += step) {
        const shift = r % 2 ? step / 2 : 0, h = .2 + random() * .025;
        box(pick([0x8f87b8, 0x827aaa, 0x9b93c2, 0x8881b2]), x + shift + step / 2, h / 2, z0 + depth * (r + .5), step - .07, h, depth - .07);
      }
    };
    pave(-12.6, -8.25, 4); pave(8.25, 11.4, 3);
    for (const [z, side] of [[-8.12, 1], [8.12, -1]]) {
      for (let x = 0; x < BLOCK; x += 2) box(x % 4 ? 0xd9d3f2 : 0xc3bce4, x + 1, .14, z, 1.94, .28, .28);
      for (const x of [7.5, 20.5]) for (let i = 0; i < 6; i++) box(0x15121f, x + i * .18, .02, z + side * .34, .09, .03, .42); // bueiro
    }
    for (const x of [4.5, 17]) { tube(0x565077, x, .235, -10.6, .95, .02, .95); tube(0x6d6793, x, .25, -10.6, .65, .02, .65); }

    const hydrant = (x, z) => {
      tube(0xff5a4a, x, .55, z, .36, .7, .36); tube(0xd9362c, x, .24, z, .52, .1, .52); tube(0xd9362c, x, .9, z, .46, .09, .46);
      ball(0xff5a4a, x, .97, z, .38, .34, .38); box(0xffc53d, x, .62, z, .62, .16, .18);
    };
    const bench = (x, z) => {
      for (const dx of [-.9, .9]) box(0x2e2a48, x + dx, .42, z, .12, .46, .66);
      for (const dz of [-.2, .02, .24]) box(0xc9793a, x, .68, z + dz, 2.2, .08, .18);
      for (const dy of [.95, 1.18]) box(0xc9793a, x, dy, z - .34, 2.2, .17, .08);
    };
    const bin = (x, z) => { tube(0x2f9c86, x, .62, z, .62, .82, .62); tube(0x1f6f60, x, 1.07, z, .72, .12, .72); box(0xfda41d, x, .72, z + .31, .28, .2, .04); };
    const planter = (x, z, w) => {
      box(0x5b4a8e, x, .45, z, w, .5, .8); box(0x7b68b8, x, .72, z, w + .12, .1, .92);
      for (let dx = -w / 2 + .3; dx <= w / 2 - .25; dx += .42) {
        const s = .44 + random() * .25; ball(pick([0x3fae7d, 0x2e8f7a, 0x55c28a]), x + dx, .9, z, s, s, s);
        if (random() < .7) ball(pick([0xff6fc8, 0xfda41d, 0xffffff]), x + dx + .1, .9 + s * .45, z + .12, .14, .14, .14);
      }
    };
    const mailbox = (x, z) => { box(0x2e2a48, x, .5, z, .16, .6, .16); box(0x289afd, x, 1.02, z, .7, .55, .5); tube(0x289afd, x, 1.3, z, .5, .7, .5, 0); box(0x12204a, x, 1.12, z + .26, .42, .07, .02); };
    const things = [hydrant, bench, bin, mailbox, (x, z) => planter(x, z, 2)];
    for (const x of [3, 9.5, 16, 22.5]) pick(things)(x, -10.9);
    for (let x = 1.5; x < BLOCK; x += 3.25) { tube(0x3b3760, x, .55, 8.55, .2, .7, .2); ball(0xfda41d, x, .94, 8.55, .24, .2, .24); }
    planter(5 + random() * 3, 10.4, 2.6); hydrant(18 + random() * 4, 9.6);

    // lojinhas no pé dos prédios
    let x = 0;
    while (x < BLOCK - .1) {
      let w = 4.4 + random() * 2.4; if (BLOCK - x - w < 3.8) w = BLOCK - x;
      const cx = x + w / 2, h = 3.1 + random() * 1.1, wall = pick([0x57479c, 0x7a3f86, 0x2f5f92, 0x93495f, 0x3f6f78]), awning = pick([0xfda41d, 0x8338fc, 0x289afd, 0xff5a6a]);
      box(wall, cx, h / 2, -13.6, w - .12, h, 1.9);
      box(0xcfc8ee, cx, h + .08, -13.55, w - .04, .18, 2.1);                    // cimalha
      box(0x2a2350, cx, .3, -12.62, w - .1, .5, .08);                           // rodapé
      const door = cx - w / 2 + .85;
      box(0xcfc8ee, door, 1.05, -12.63, 1.02, 2.1, .06); box(0x231c45, door, 1.0, -12.59, .82, 1.9, .06);
      box(0xffd27a, door, 1.55, -12.55, .5, .55, .03, 0, 'lit'); box(0xfda41d, door + .26, .95, -12.54, .08, .08, .05);
      box(0x9b93c2, door, .28, -12.35, 1.2, .16, .5);                           // degrau
      const vx = cx + .65, vw = w - 2.4, glow = pick([0xffc860, 0x8fdcff, 0xffa9d8]);
      box(0xcfc8ee, vx, 1.45, -12.63, vw + .18, 1.62, .06); box(glow, vx, 1.45, -12.59, vw, 1.44, .04, 0, 'lit');
      for (let dx = -vw / 2 + .9; dx < vw / 2 - .2; dx += .95) box(0x2a2350, vx + dx, 1.45, -12.55, .07, 1.44, .03);
      for (let dx = -vw / 2 + .35; dx < vw / 2 - .2; dx += .6) box(pick([0x4a2f7d, 0x7a3050, 0x1f4a66]), vx + dx, .98, -12.55, .32, .3 + random() * .35, .03); // vitrine
      const stripes = Math.max(3, Math.round((vw + .5) / .42)), sw = (vw + .5) / stripes;
      for (let i = 0; i < stripes; i++) {
        const sx = vx - (vw + .5) / 2 + sw * (i + .5), c = i % 2 ? 0xf4f1ff : awning;
        box(c, sx, 2.4, -12.2, sw, .08, .95, .42); box(c, sx, 2.12, -11.78, sw, .22, .05); // toldo listrado
      }
      box(0x1d1840, cx, h - .42, -12.62, w * .62, .5, .08);
      for (let dx = -w * .24; dx <= w * .24; dx += .4) box(awning, cx + dx, h - .42, -12.56, .24, .2 + random() * .12, .03, 0, 'lit'); // letreiro
      x += w;
    }

    const group = new THREE.Group();
    for (const [key, material] of [['solid', solid], ['lit', lit]]) {
      const g = new THREE.BufferGeometry(), d = parts[key];
      g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(d.c, 3));
      const mesh = new THREE.Mesh(g, material); mesh.receiveShadow = true; mesh.castShadow = key === 'solid'; group.add(mesh);
    }
    return group;
  }

  const kinds = [0, 1, 2, 3].map(block); // quatro quarteirões diferentes, repetidos ao longo da pista
  return Array.from({ length: count }, (_, i) => i < 4 ? kinds[i] : kinds[i % 4].clone());
}
