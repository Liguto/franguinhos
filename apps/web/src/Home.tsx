import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Gamepad2, Heart, Play, User } from 'lucide-react';
import type { Game } from './defaultCatalog';
import './home.css';

type Audience = 'geral' | 'educacional' | 'terceira_idade' | 'bebes' | 'family' | 'edu' | 'premium';

const CATEGORIES: { id: Audience; css: string; icon: string; title: string; sub: string }[] = [
  { id: 'bebes', css: 'baby', icon: 'baby', title: 'Baby', sub: '0 a 3 anos' },
  { id: 'educacional', css: 'kids', icon: 'kids', title: 'Kids', sub: '4 a 12 anos' },
  { id: 'geral', css: 'play', icon: 'play', title: 'Play', sub: 'Todas as idades' },
  { id: 'family', css: 'family', icon: 'family', title: 'Family', sub: 'Jogue junto' },
  { id: 'terceira_idade', css: 'senior', icon: 'senior', title: '60+', sub: 'Mente ativa' },
  { id: 'edu', css: 'edu', icon: 'edu', title: 'Edu', sub: 'Aprender jogando' },
];

export const HomeHero: React.FC<{ name?: string; audience: Audience; onSelect: (a: Audience) => void }> = ({ name, audience, onSelect }) => (
  <section className="kh-hero">
    <img className="kh-hero-owl" src="/kruuj-mascote.png" alt="" />
    <div className="kh-hero-text">
      <h1>Olá, <span>{name || 'Explorador'}!</span></h1>
      <h2>O que você quer jogar hoje?</h2>
      <p>A KRUUJ encontra o jogo certo para você.</p>
    </div>
    <div className="kh-cats">
      {CATEGORIES.map(c => (
        <button
          type="button"
          key={c.id}
          className={`kh-cat kh-cat-${c.css} ${audience === c.id ? 'active' : ''}`}
          aria-pressed={audience === c.id}
          onClick={() => onSelect(audience === c.id ? 'geral' : c.id)}
        >
          <img src={`/home/${c.icon}.webp`} alt="" />
          <strong>{c.title}</strong>
          <small>{c.sub}</small>
        </button>
      ))}
    </div>
  </section>
);

export interface Highlight { title: string; subtitle: string; slug: string; bannerUrl: string }

export const HomeSpotlight: React.FC<{ items: Highlight[]; playLabel: string; onPlay: (slug: string) => void }> = ({ items, playLabel, onPlay }) => {
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (hover) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % items.length), 7000);
    return () => clearInterval(timer);
  }, [hover, items.length, index]);
  const item = items[index % items.length];
  const move = (step: number) => (e: React.MouseEvent) => { e.stopPropagation(); setIndex(i => (i + step + items.length) % items.length); };
  return (
    <section className="kh-spot" onClick={() => onPlay(item.slug)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <img key={item.slug} className="kh-spot-art" src={item.bannerUrl} alt="" />
      <div className="kh-spot-body">
        <span className="kh-spot-tag">KRUUJ recomenda</span>
        <h3>{item.title}</h3>
        <p>{item.subtitle}</p>
        <button type="button" className="kh-spot-play" onClick={e => { e.stopPropagation(); onPlay(item.slug); }}>
          <Play className="w-4 h-4 fill-current" /> {playLabel}
        </button>
      </div>
      <button type="button" className="kh-arrow kh-arrow-left" aria-label="Anterior" onClick={move(-1)}><ChevronLeft className="w-5 h-5" /></button>
      <button type="button" className="kh-arrow kh-arrow-right" aria-label="Próximo" onClick={move(1)}><ChevronRight className="w-5 h-5" /></button>
    </section>
  );
};

export const HomeTrending: React.FC<{ games: Game[]; onPlay: (g: Game) => void; onSeeAll: () => void }> = ({ games, onPlay, onSeeAll }) => (
  <section>
    <div className="kh-row-head">
      <h3>🔥 Em alta agora</h3>
      <button type="button" onClick={onSeeAll}>Ver todos →</button>
    </div>
    <div className="kh-row">
      {games.map(g => (
        <button type="button" key={g.slug} className="kh-card" onClick={() => onPlay(g)}>
          <img src={g.iconUrl} alt="" loading="lazy" />
          <span>{g.title.replace(/^KRUUJ[:.]?\s+/i, '')}</span>
        </button>
      ))}
    </div>
  </section>
);

export const HomeSidebar: React.FC<{ view: string; onHome: () => void; onExplore: () => void; onFavorites: () => void; onProfile: () => void }> =
  ({ view, onHome, onExplore, onFavorites, onProfile }) => (
    <nav className="kh-side" aria-label="Menu principal">
      <button type="button" className={view === 'home' ? 'active' : ''} onClick={onHome}><Gamepad2 /> Início</button>
      <button type="button" onClick={onExplore}><Compass /> Explorar</button>
      <button type="button" className={view === 'favorites' ? 'active' : ''} onClick={onFavorites}><Heart /> Favoritos</button>
      <button type="button" className={view === 'profile' ? 'active' : ''} onClick={onProfile}><User /> Perfil</button>
    </nav>
  );
