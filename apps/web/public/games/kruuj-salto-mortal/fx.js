// Pós-processamento: céu procedural, névoa de distância, oclusão de ambiente, motion blur e granulação.
import * as THREE from './vendor/three.module.min.js';

const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// ruído que se repete sem emendas, calculado uma vez só
export function noiseTexture(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const lattice = n => Float32Array.from({ length: n * n }, Math.random);
  const octaves = [4, 8, 16, 32, 64].map(n => [n, lattice(n)]);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let v = 0, amp = .5, total = 0;
    for (const [n, l] of octaves) {
      const fx = x / size * n, fy = y / size * n, ix = Math.floor(fx), iy = Math.floor(fy);
      let u = fx - ix, w = fy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
      const at = (i, j) => l[(j % n) * n + (i % n)];
      const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * u, bottom = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * u;
      v += (top + (bottom - top) * w) * amp; total += amp; amp *= .5;
    }
    const k = (y * size + x) * 4;
    data[k] = data[k + 1] = data[k + 2] = v / total * 255; data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

const fragmentShader = /* glsl */`
  uniform sampler2D tColor, tDepth, tNoise;
  uniform mat4 proj, invProj, camWorld, prevViewProj;
  uniform vec2 res, heroUv, heroPrev;
  uniform float time, focus, scroll, heroSpin, heroDepth, heroSize, shutter, quality, bloom, threshold;
  uniform vec3 zenith, horizon, glow;
  uniform float moonOn, starsOn;
  uniform vec2 moonAt;
  varying vec2 vUv;

  // ruído de ordenação fixo: não pisca e quebra as faixas do degradê
  float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float aspect() { return res.x / res.y; }

  vec3 skyBase(vec2 uv) {
    vec3 c = mix(horizon, zenith, smoothstep(0.5, 1.05, uv.y));
    c += glow * 0.16 * exp(-pow((uv.y - 0.7) / 0.24, 2.0));        // clarão suave da cidade
    vec2 q = vec2(uv.x * aspect() * 0.55 + scroll + time * 0.0025, uv.y * 1.25);
    float warp = texture2D(tNoise, q * 0.6).r - 0.5;
    float n = texture2D(tNoise, q + warp * 0.35).r;
    float cloud = smoothstep(0.42, 0.78, n) * smoothstep(0.55, 0.85, uv.y);
    return mix(c, horizon * 1.15 + glow * 0.14 + vec3(0.05, 0.06, 0.1), cloud * 0.55);
  }
  vec3 stars(vec2 uv) {
    vec2 p = uv * res / max(res.y / 420.0, 1.0) / 3.0, i = floor(p);
    float h = hash(i);
    if (h < 0.992) return vec3(0.0);
    float tw = 0.75 + 0.25 * sin(time * 1.5 + h * 900.0);
    return vec3(0.9, 0.93, 1.0) * smoothstep(0.45, 0.05, length(fract(p) - 0.5)) * tw * smoothstep(0.7, 0.92, uv.y);
  }

  vec3 moon(vec3 c, vec2 uv) {
    float r = aspect() < 1.0 ? 0.055 : 0.105;
    vec2 m = (uv - moonAt) * vec2(aspect(), 1.0);
    float d = length(m);
    c += vec3(0.3, 0.38, 0.75) * exp(-d * 7.0) * 0.6;
    float n = texture2D(tNoise, m / r * 0.23 + 0.37).r;
    vec3 face = vec3(0.86, 0.9, 1.08) * (0.55 + 0.75 * smoothstep(0.3, 0.7, n));
    return mix(c, face, smoothstep(r, r - 2.0 / res.y, d));
  }

  vec3 viewPos(vec2 uv) {
    vec4 p = invProj * vec4(uv * 2.0 - 1.0, texture2D(tDepth, uv).r * 2.0 - 1.0, 1.0);
    return p.xyz / p.w;
  }

  void main() {
    vec2 uv = vUv;
    float depth = texture2D(tDepth, uv).r;
    vec3 p = viewPos(uv);
    vec3 n = normalize(cross(dFdx(p), dFdy(p)));
    bool sky = depth > 0.99999;

    // desfoque de movimento: da câmera, e do boneco girando
    vec4 world = camWorld * vec4(p, 1.0);
    vec4 old = prevViewProj * world;
    vec2 prev = old.xy / old.w * 0.5 + 0.5;
    vec2 a = vec2(aspect(), 1.0), off = (uv - heroUv) * a;
    if (!sky && length(off) < heroSize && abs(-p.z - heroDepth) < 1.3) {
      float s = sin(-heroSpin), c = cos(-heroSpin);
      prev = heroPrev + vec2(c * off.x - s * off.y, s * off.x + c * off.y) / a;
    }
    vec2 vel = (uv - prev) * shutter;
    float len = length(vel);
    if (len > 0.018) vel *= 0.018 / len;

    vec3 col = texture2D(tColor, uv).rgb;
    float dither = ign(gl_FragCoord.xy);
    if (quality > 0.5 && !sky && len * res.y > 0.8) {
      col = vec3(0.0);
      for (int i = 0; i < 8; i++) col += texture2D(tColor, clamp(uv + vel * ((float(i) + dither) / 8.0 - 0.5), 0.001, 0.999)).rgb;
      col /= 8.0;
    }

    // oclusão de ambiente: escurece cantos e frestas
    if (quality > 0.5 && !sky) {
      const float R = 1.3;
      float radius = R * proj[1][1] / -p.z * 0.5, turn = dither * 6.283, ao = 0.0;
      for (int i = 0; i < 12; i++) {
        float f = (float(i) + 0.5) / 12.0, ang = float(i) * 2.39996 + turn;
        vec2 q = uv + vec2(cos(ang), sin(ang)) / a * radius * sqrt(f);
        vec3 v = viewPos(q) - p;
        float l = length(v);
        ao += max(0.0, dot(n, v) / (l + 0.001) - 0.12) * smoothstep(R * 1.8, R * 0.3, l);
      }
      col *= 1.0 - clamp(ao / 12.0 * 2.1, 0.0, 0.7);
    }

    // brilho em volta das luzes (janelas, vitrines e faróis)
    if (quality > 0.5 && !sky) {
      vec3 shine = vec3(0.0);
      for (int i = 0; i < 16; i++) {
        float r = (float(i) + 0.5) / 16.0, ang = float(i) * 2.39996 + dither * 6.283;
        vec4 s = texture2D(tColor, uv + vec2(cos(ang), sin(ang)) / a * sqrt(r) * 0.022 * min(1.0, aspect()));
        shine += max(s.rgb - threshold, 0.0) * (1.0 - r * 0.6) * s.a;
      }
      col += shine * bloom;
    }

    // névoa: o que está longe (e lá embaixo) se desfaz no céu
    if (sky) col = mix(skyBase(uv) + stars(uv) * starsOn, moon(skyBase(uv) + stars(uv), uv), moonOn);
    else {
      col *= 1.0 + (dither - 0.5) * 0.05;                     // granulação só na cidade
      col = mix(col, skyBase(uv), smoothstep(focus + 12.0, focus + 92.0, -p.z) * 0.95);
    }

    col *= 1.0 - 0.28 * pow(length(uv - 0.5) * 1.25, 3.0);   // vinheta
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb += (ign(gl_FragCoord.xy + 17.0) - 0.5) * (2.0 / 255.0);
  }`;

export function createFx(renderer, camera) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  target.depthTexture = new THREE.DepthTexture(4, 4);
  const u = {
    tNoise: { value: noiseTexture() }, tColor: { value: target.texture }, tDepth: { value: target.depthTexture },
    proj: { value: camera.projectionMatrix }, invProj: { value: camera.projectionMatrixInverse },
    camWorld: { value: camera.matrixWorld }, prevViewProj: { value: new THREE.Matrix4() },
    res: { value: new THREE.Vector2(4, 4) }, heroUv: { value: new THREE.Vector2() }, heroPrev: { value: new THREE.Vector2() },
    time: { value: 0 }, focus: { value: 30 }, scroll: { value: 0 }, heroSpin: { value: 0 }, heroDepth: { value: 30 },
    heroSize: { value: 0 }, shutter: { value: 0 }, quality: { value: 1 }, bloom: { value: .11 }, threshold: { value: .72 },
    moonOn: { value: 0 }, starsOn: { value: 1 }, moonAt: { value: new THREE.Vector2(.2, .8) }, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, glow: { value: new THREE.Color() },
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, depthTest: false, depthWrite: false }));
  const screen = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  screen.add(quad);
  const v = new THREE.Vector3(), last = new THREE.Vector2();
  let spin = 0, first = true;
  return {
    uniforms: u,
    resize() {
      const s = renderer.getDrawingBufferSize(u.res.value);
      target.setSize(s.x, s.y); first = true;
    },
    render(scene, hero, dt) {
      u.time.value += dt;
      camera.updateMatrixWorld();
      v.copy(hero.position).project(camera);
      u.heroUv.value.set(v.x * .5 + .5, v.y * .5 + .5);
      v.copy(hero.position).applyMatrix4(camera.matrixWorldInverse);
      u.heroDepth.value = -v.z;
      u.heroSize.value = 1.5 / (-v.z * Math.tan(camera.fov * Math.PI / 360) * 2);
      u.heroPrev.value.copy(first ? u.heroUv.value : last);
      let turn = hero.rotation.z - spin;
      u.heroSpin.value = first || Math.abs(turn) > 1 ? 0 : turn;
      if (first) u.prevViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      // o tempo de obturador não depende da taxa de quadros
      u.shutter.value = dt > 0 ? Math.min(1.6, 1 / 55 / dt) : 0;
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(screen, flat);
      // brilhos, poeira e textos vão por cima da imagem pronta
      renderer.autoClear = false; camera.layers.set(1); renderer.render(scene, camera);
      camera.layers.set(0); renderer.autoClear = true;
      u.prevViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      last.copy(u.heroUv.value); spin = hero.rotation.z; first = false;
    },
  };
}
