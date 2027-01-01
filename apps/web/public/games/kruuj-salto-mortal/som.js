// Música de cada mapa (arquivos em ./musica) e som ambiente sintetizado na hora.
const rnd = (a, b) => a + Math.random() * (b - a);

// uma música por lugar (Pixabay, livres de royalties); só a que está tocando fica na memória
const SONGS = {
  title: './musica/menu.mp3', telhados: './musica/predios.mp3', avenida: './musica/ruas.mp3',
  porto: './musica/porto.mp3', obras: './musica/obras.mp3',
};
const CLICK = './musica/botao.mp3';

export function createSoundscape(context) {
  let ac = null, out, music, amb, noise, brown, scene = 'title', live = null, fx, click = null;
  const on = { music: true, amb: true, all: true };
  const LEVEL = { music: .252, amb: .1 };

  function start() {
    if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
    ac = context(); if (!ac) return;
    out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    music = ac.createGain(); amb = ac.createGain(); music.connect(out); amb.connect(out); levels();
    fx = ac.createGain(); fx.connect(ac.destination);
    load(CLICK).then(b => { click = b; }).catch(() => {});
    const make = brownish => {
      const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = brownish ? (last = (last + w * .02) / 1.02) * 3.4 : w; }
      return b;
    };
    noise = make(false); brown = make(true);
    enter(); setInterval(tick, 90);
  }
  function levels() {
    if (!ac) return;
    music.gain.setTargetAtTime(on.all && on.music ? LEVEL.music : 0, ac.currentTime, .1);
    amb.gain.setTargetAtTime(on.all && on.amb ? LEVEL.amb : 0, ac.currentTime, .1);
    for (const s of live ? live.music.sources : []) if (s.el) { s.el.volume = on.all && on.music ? LEVEL.music : 0; if (s.el.paused && !document.hidden) s.el.play().catch(() => {}); }
  }

  // no HTML de arquivo único a música vem embutida (data:) e é aberta na mão: visualizadores costumam barrar o fetch dela
  const bytes = url => url.startsWith('data:')
    ? Promise.resolve().then(() => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer)
    : fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); });
  const load = url => bytes(url).then(data => new Promise((ok, no) => ac.decodeAudioData(data, ok, no)));
  // plano B: se não der para decodificar, toca pelo elemento de áudio do navegador
  function element(target) {
    const el = new Audio(SONGS[scene]); el.loop = true; el.volume = on.all && on.music ? LEVEL.music : 0;
    target.music.sources.push({ el, stop: () => el.pause() });
    el.play().catch(() => {});
  }
  // carrega e repete sem emenda; se o mapa mudar enquanto baixa, a música velha é descartada
  function song(target) {
    load(SONGS[scene]).then(buffer => {
      if (target !== live) return;
      const s = ac.createBufferSource(); s.buffer = buffer; s.loop = true; s.connect(target.music); s.start(); target.music.sources.push(s);
    }).catch(() => { if (target === live) element(target); });
  }

  /* ---------- peças ---------- */
  function env(to, t, vol, attack, dur) {
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(to); return g;
  }
  function osc(to, t, f, dur, vol, type = 'sine', attack = .01, f2 = f, cut = 0) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    let dest = env(to, t, vol, attack, dur);
    if (cut) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; lp.connect(dest); dest = lp; }
    o.connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  function hiss(to, t, dur, vol, type, freq, q = 1, attack = .005, f2 = freq, buffer = noise) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = buffer; s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (f2 !== freq) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    s.connect(f).connect(env(to, t, vol, attack, dur)); s.start(t, Math.random() * 3); s.stop(t + dur + .05);
  }
  // ruído contínuo, com uma oscilação lenta de volume (ondas do mar, ronco da cidade)
  function bed(bus, freq, vol, rate = 0, depth = 0, buffer = brown, type = 'lowpass') {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buffer; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(bus); s.start(ac.currentTime, Math.random() * 3); bus.sources.push(s);
    if (rate) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = rate; a.gain.value = vol * depth; l.connect(a).connect(g.gain); l.start(); bus.sources.push(l); }
  }

  /* ---------- ambientes ---------- */
  const car = (b, t, v) => { const d = rnd(1.8, 3.6); hiss(b, t, d, v, 'bandpass', rnd(250, 500), .8, d * .5, rnd(120, 220)); };
  const horn = (b, t, v) => { const f = rnd(330, 440); for (let i = 0, n = Math.random() < .4 ? 2 : 1; i < n; i++) { osc(b, t + i * .28, f, .22, v, 'square', .02, f, 900); osc(b, t + i * .28, f * 1.26, .22, v * .7, 'square', .02, f * 1.26, 900); } };
  const AMBIENCE = {
    title: { beds: b => bed(b, 260, .5, .07, .25), events: [[3.5, (b, t) => car(b, t, .16)], [.9, (b, t) => { for (let i = 0; i < 3; i++) osc(b, t + i * .07, 4300, .05, .02); }]] },
    telhados: { beds: b => bed(b, 240, .55, .06, .25), events: [[3, (b, t) => car(b, t, .18)], [.8, (b, t) => { for (let i = 0; i < 3; i++) osc(b, t + i * .07, 4300, .05, .024); }], [11, (b, t) => horn(b, t, .025)]] },
    avenida: { beds: b => { bed(b, 420, .65, .11, .3); bed(b, 1400, .025, .2, .5, noise, 'bandpass'); }, events: [[1.1, (b, t) => car(b, t, .34)], [6, (b, t) => horn(b, t, .045)]] },
    porto: { beds: b => { bed(b, 420, .6, .13, .75); bed(b, 1100, .09, .19, .9, noise); bed(b, 2600, .03, .27, .9, noise); }, events: [[4, (b, t) => hiss(b, t, rnd(1.6, 2.8), .12, 'lowpass', 500, .7, .9, 2400)],
      [6, (b, t) => { for (let i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) { const f = rnd(1300, 1700); osc(b, t + i * .24, f, .2, .045, 'sawtooth', .04, f * .68, 2600); } }], [28, (b, t) => { osc(b, t, 110, 2.2, .1, 'sawtooth', .3, 108, 500); osc(b, t, 139, 2.2, .07, 'sawtooth', .3, 137, 500); }]] },
    obras: { beds: b => { bed(b, 180, .65, 7, .18); bed(b, 700, .07, .09, .6); }, events: [[2.6, (b, t) => { const f = rnd(700, 1100); for (let i = 0, n = 2 + (Math.random() * 4 | 0); i < n; i++) { osc(b, t + i * .42, f, .28, .05, 'sine', .002); osc(b, t + i * .42, f * 2.76, .14, .03, 'sine', .002); hiss(b, t + i * .42, .05, .1, 'highpass', 2500); } }],
      [13, (b, t) => { for (let i = 0; i < 4; i++) osc(b, t + i * .7, 1150, .32, .03, 'square', .01, 1150, 2000); }], [9, (b, t) => { const d = rnd(.5, 1.3); for (let k = 0; k < d; k += .055) hiss(b, t + k, .045, .11, 'bandpass', 900, 2); }], [7, (b, t) => car(b, t, .14)]] },
  };
  function enter() {
    if (!ac) return;
    const now = ac.currentTime;
    if (live) {
      const old = live; for (const g of [old.music, old.amb]) g.gain.setTargetAtTime(0, now, .25);
      setTimeout(() => { for (const s of [...old.amb.sources, ...old.music.sources]) s.stop(); old.music.disconnect(); old.amb.disconnect(); }, 1500);
    }
    const bus = to => { const g = ac.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 1.2); g.connect(to); g.sources = []; return g; };
    live = { music: bus(music), amb: bus(amb), events: AMBIENCE[scene].events.map(([every, play]) => ({ every, play, at: now + rnd(.3, every) })) };
    AMBIENCE[scene].beds(live.amb); song(live);
  }

  function tick() {
    if (!ac || ac.state !== 'running' || !on.all) return;
    const now = ac.currentTime;
    for (const e of live.events) if (now >= e.at) { if (on.amb) e.play(live.amb, now + .1); e.at = now + e.every * rnd(.6, 1.5); }
  }
  function press() { // estalo dos botões
    if (!ac || !click || !on.all) return;
    const s = ac.createBufferSource(); s.buffer = click; s.connect(fx); s.start();
  }

  return {
    start, press,
    scene(name) { if (name !== scene) { scene = name; enter(); } },
    set(key, value) { on[key] = value; levels(); },
    pause(paused) {
      if (!ac) return;
      paused ? ac.suspend() : ac.resume();
      for (const s of live ? live.music.sources : []) if (s.el) paused ? s.el.pause() : s.el.play().catch(() => {});
    },
    get state() { return { scene, ...on, running: ac && ac.state, songs: live ? live.music.sources.length : 0, click: !!click }; },
    context: () => ac,
  };
}
