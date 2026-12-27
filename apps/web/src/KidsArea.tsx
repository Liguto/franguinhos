import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Delete, Lock, X } from 'lucide-react';
import type { Game } from './defaultCatalog';
import { exitKids, kidsGames, type KidsMode } from './kids';
import './kids.css';

const newQuestion = () => ({ a: 12 + Math.floor(Math.random() * 8), b: 6 + Math.floor(Math.random() * 4) });

const AdultGate: React.FC<{ onCancel: () => void }> = ({ onCancel }) => {
  const [question, setQuestion] = useState(newQuestion);
  const [typed, setTyped] = useState('');
  const [errors, setErrors] = useState(() => Number(sessionStorage.getItem('kruuj_gate_errors') || 0));
  const [wait, setWait] = useState(() => Math.max(0, Math.ceil((Number(sessionStorage.getItem('kruuj_gate_until') || 0) - Date.now()) / 1000)));

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const confirm = () => {
    if (!typed || wait) return;
    if (Number(typed) === question.a * question.b) {
      sessionStorage.removeItem('kruuj_gate_errors');
      exitKids();
      return;
    }
    const total = errors + 1;
    setErrors(total);
    sessionStorage.setItem('kruuj_gate_errors', String(total));
    if (total % 3 === 0) {
      sessionStorage.setItem('kruuj_gate_until', String(Date.now() + 30000));
      setWait(30);
    }
    setTyped('');
    setQuestion(newQuestion());
  };

  return (
    <div className="ka-gate" role="dialog" aria-modal="true" aria-label="Saída para adultos">
      <div>
        <button type="button" className="ka-gate-close" onClick={onCancel} aria-label="Fechar"><X /></button>
        <h2>Só para adultos</h2>
        <p>Para sair da área infantil, resolva:</p>
        <strong>{question.a} × {question.b}</strong>
        <output>{typed || '?'}</output>
        <p className="ka-gate-msg">{wait ? `Espere ${wait} s para tentar de novo.` : errors ? 'Resposta errada. Tente esta.' : '\u00a0'}</p>
        <div className="ka-keys">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(n => (
            <button type="button" key={n} disabled={!!wait} onClick={() => setTyped(t => (t + n).slice(0, 3))}>{n}</button>
          ))}
          <button type="button" aria-label="Apagar" disabled={!!wait} onClick={() => setTyped(t => t.slice(0, -1))}><Delete /></button>
          <button type="button" disabled={!!wait} onClick={() => setTyped(t => (t + '0').slice(0, 3))}>0</button>
          <button type="button" className="ka-ok" disabled={!!wait} onClick={confirm}>OK</button>
        </div>
      </div>
    </div>
  );
};

export const KidsArea: React.FC<{ mode: KidsMode }> = ({ mode }) => {
  const games = useMemo(() => kidsGames(mode), [mode]);
  const [game, setGame] = useState<Game | null>(null);
  const [gate, setGate] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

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
    document.documentElement.requestFullscreen?.().catch(() => {});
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
    <div className={`ka ka-${mode}`}>
      <div className="ka-bar">
        {game
          ? <button type="button" className="ka-back" onClick={() => setGame(null)}><ArrowLeft /> Jogos</button>
          : <img src="/kruuj-logo.svg" alt="KRUUJ" />}
        <span>{mode === 'bebes' ? 'Área Baby' : 'Área Kids'}</span>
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

      {gate && <AdultGate onCancel={() => setGate(false)} />}
    </div>
  );
};
