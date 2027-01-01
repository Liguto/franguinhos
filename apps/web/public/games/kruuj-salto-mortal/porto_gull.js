// Gaivota redondinha: corpo liso, cabeça com olhos e bico, rabo em leque e asas curvas em duas partes.
import * as THREE from './vendor/three.module.min.js';

const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: .75, metalness: 0, emissive: color, emissiveIntensity: .12, ...o });
const white = std(0xffffff), gray = std(0x9fb0c8), tip = std(0x2b3150), orange = std(0xffa21f), eye = std(0x14162a, { roughness: .2, emissiveIntensity: 0 });
const ball = new THREE.SphereGeometry(1, 20, 14), cone = new THREE.ConeGeometry(1, 1, 14);
// asa plana com borda arredondada; z vai do ombro para a ponta
function wing(points) {
  const s = new THREE.Shape(); s.moveTo(...points[0]); for (let i = 1; i < points.length; i += 2) s.quadraticCurveTo(...points[i], ...points[i + 1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .025, bevelThickness: .02, bevelSegments: 2, curveSegments: 10 }); g.rotateX(Math.PI / 2); return g;
}
const inner = wing([[.2, 0], [.26, .3], [.13, .55], [-.13, .55], [-.2, .55], [-.26, .25], [-.18, 0]]);
const outer = wing([[.13, 0], [.1, .34], [-.12, .66], [-.17, .3], [-.13, 0]]);
const end = wing([[0, .4], [-.03, .55], [-.12, .66], [-.15, .52], [-.155, .4]]);

export function createGull() {
  const g = new THREE.Group();
  const part = (geo, mat, x, y, z, sx, sy, sz, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  part(ball, white, 0, 0, 0, .42, .21, .2);
  part(ball, white, .36, .12, 0, .16, .155, .15);
  part(cone, orange, .57, .09, 0, .05, .18, .05).rotation.z = -Math.PI / 2;
  for (const s of [-1, 1]) part(ball, eye, .45, .17, s * .11, .028, .033, .028);
  part(cone, white, -.47, .02, 0, .14, .34, .035).rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  const wings = [-1, 1].map(s => {
    const root = new THREE.Group(), side = new THREE.Group(), elbow = new THREE.Group();
    root.position.set(.02, .06, s * .13); side.scale.z = s; root.add(side); g.add(root);
    part(inner, gray, 0, 0, 0, 1, 1, 1, side);
    elbow.position.set(0, 0, .53); side.add(elbow);
    part(outer, gray, 0, 0, 0, 1, 1, 1, elbow); part(end, tip, 0, .004, 0, 1.02, 1.1, 1, elbow);
    return { root, elbow, s };
  });
  g.scale.setScalar(1.35);
  return { g, flap(t) { for (const w of wings) { w.root.rotation.x = -w.s * (Math.sin(t) * .5 + .1); w.elbow.rotation.x = -Math.sin(t - 1) * .45 + .12; } } };
}
