import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Lock, X } from 'lucide-react';
import type { Game } from './defaultCatalog';
import { babyGames, canFullscreen, exitBabyArea, goFullscreen, inFullscreen } from './kids';
import './kids.css';

// Tabuada até 5: fácil para o adulto, e o botão certo precisa ficar pressionado.
const HOLD_MS = 2000;
const newQuestion = () => {
  const a = 2 + Math.floor(Math.random() * 4);
  const b = 2 + Math.floor(Math.random() * 4);
  const wrong = [a * b + a, a * b - a, a * b + b, a * b - b, a + b]
    .filter((n, i, all) => n > 0 && n !== a * b && all.indexOf(n) === i)
    .sort(() => Math.random() - 0.5).slice(0, 2);
  return { a, b, options: [a * b, ...wrong].sort(() => Math.random() - 0.5) };
};

const AdultGate: React.FC<{ onCancel: () => void }> = ({ onCancel }) => {
  const [question, setQuestion] = useState(newQuestion);
  const [holding, setHolding] = useState<number | null>(null);
  const [errors, setErrors] = useState(() => Number(sessionStorage.getItem('kruuj_gate_errors') || 0));
  const [wait, setWait] = useState(() => Math.max(0, Math.ceil((Number(sessionStorage.getItem('kruuj_gate_until') || 0) - Date.now()) / 1000)));
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!wait) return;
    const tick = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(tick);
  }, [wait]);

  const release = () => { window.clearTimeout(timer.current); setHolding(null); };

  const press = (value: number) => {
    if (wait) return;
    release();
    if (value !== question.a * question.b) {
      const total = errors + 1;
      setErrors(total);
      sessionStorage.setItem('kruuj_gate_errors', String(total));
      if (total % 3 === 0) {
        sessionStorage.setItem('kruuj_gate_until', String(Date.now() + 30000));
        setWait(30);
      }
      setQuestion(newQuestion());
      return;
    }
    setHolding(value);
    timer.current = window.setTimeout(() => {
      sessionStorage.removeItem('kruuj_gate_errors');
      exitBabyArea();
    }, HOLD_MS);
  };

  return (
    <div className="ka-gate" role="dialog" aria-modal="true" aria-label="Saída para adultos">
      <div>
        <button type="button" className="ka-gate-close" onClick={onCancel} aria-label="Fechar"><X /></button>
        <h2>Só para adultos</h2>
        <p>Segure a resposta certa até o círculo fechar.</p>
        <strong>{question.a} × {question.b}</strong>
        <div className="ka-answers">
          {question.options.map(value => (
            <button type="button" key={value} disabled={!!wait} className={holding === value ? 'holding' : ''}
              onPointerDown={e => { if (e.button === 0) press(value); }}
              onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(value); } }}
              onKeyUp={release} onBlur={() => { if (holding === value) release(); }} onContextMenu={e => e.preventDefault()}>
              <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" /><circle className="ka-ring" cx="50" cy="50" r="45" pathLength="100" /></svg>
              <span>{value}</span>
            </button>
          ))}
        </div>
        <p className="ka-gate-msg">{wait ? `Espere ${wait} s para tentar de novo.` : errors ? 'Resposta errada. Tente esta.' : '\u00a0'}</p>
      </div>
    </div>
  );
};

export const KidsArea: React.FC = () => {
  const games = useMemo(babyGames, []);
  const [game, setGame] = useState<Game | null>(null);
  const [gate, setGate] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const [full, setFull] = useState(inFullscreen);
  const [refused, setRefused] = useState(false);

  // Se a tela cheia cair (Esc, gesto de voltar, página reaberta), cobre tudo até tocar de novo.
  useEffect(() => {
    const update = () => setFull(inFullscreen());
    update();
    document.addEventListener('fullscreenchange', update);
    document.addEventListener('webkitfullscreenchange', update);
    return () => {
      document.removeEventListener('fullscreenchange', update);
      document.removeEventListener('webkitfullscreenchange', update);
    };
  }, []);
  const resume = async () => {
    if (!await goFullscreen()) setRefused(true); // navegador não deixa: não prende a criança numa tela parada
    frame.current?.focus();
  };
  const covered = canFullscreen() && !full && !refused;

  // O botão "voltar" do aparelho volta para a lista, nunca para o resto do site.
  useEffect(() => {
    const trap = () => window.history.pushState(null, '', '/');
    trap();
    const back = () => { setGame(null); trap(); };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  // Responde ao SDK dos jogos (sem anúncios nesta área).
  useEffect(() => {
    const reply = (event: MessageEvent) => {
      const data = event.data;
      if (data?.source === 'KRUUJ_SDK' && event.source === frame.current?.contentWindow) {
        frame.current?.contentWindow?.postMessage({ source: 'KRUUJ_PORTAL', id: data.id, success: true }, '*');
      }
    };
    window.addEventListener('message', reply);
    return () => window.removeEventListener('message', reply);
  }, []);

  const open = (next: Game) => {
    setGame(next);
    void goFullscreen();
  };

  const loaded = () => {
    const win = frame.current?.contentWindow;
    try {
      // Se o jogo tentar abrir outra página do site, volta para a lista.
      if (win && !win.location.pathname.startsWith('/games/')) { setGame(null); return; }
    } catch { setGame(null); return; }
    win?.postMessage({ type: 'KRUUJ_RESUME_AUDIO' }, '*');
    win?.postMessage('resize', '*');
    frame.current?.focus();
  };

  return (
    <div className="ka">
      <div className="ka-bar">
        {game
          ? <button type="button" className="ka-back" onClick={() => setGame(null)}><ArrowLeft /> Jogos</button>
          : <img src="/kruuj-logo.svg" alt="KRUUJ" />}
        <span>Área Baby</span>
        <button type="button" className="ka-exit" onClick={() => setGate(true)}><Lock /> Sair</button>
      </div>

      {game ? (
        <iframe ref={frame} key={game.slug} title={game.title} src={`${game.prefixUrl}index.html`} onLoad={loaded}
          allow="autoplay" sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-modals" />
      ) : (
        <main>
          <div className="ka-hello">
            <img src="/auth/coruja-joga.webp" alt="" />
            <h1>Vamos brincar!</h1>
          </div>
          <div className="ka-grid">
            {games.map(g => (
              <button type="button" key={g.slug} onClick={() => open(g)}>
                <img src={g.iconUrl} alt="" />
                <span>{g.title.replace(/^KRUUJ[:.]?\s+/i, '')}</span>
              </button>
            ))}
          </div>
        </main>
      )}

      {covered && (
        <div className="ka-cover">
          <button type="button" className="ka-cover-play" onClick={resume}>
            <img src="/auth/coruja-joga.webp" alt="" />
            <span>Toque para brincar</span>
          </button>
          <button type="button" className="ka-cover-exit" onClick={() => setGate(true)}><Lock /> Sair</button>
        </div>
      )}

      {gate && <AdultGate onCancel={() => setGate(false)} />}
    </div>
  );
};
