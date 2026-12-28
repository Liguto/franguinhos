import React from 'react';
import { X } from 'lucide-react';
import './search.css';

// Espaços de anúncio. Até o AdSense ser aprovado mostram chamadas da própria KRUUJ, para não ficarem vazios.
export const PromoSlot: React.FC<{ size: 'tall' | 'small'; icon: string; title: string; text: string; action: string; onClick: () => void }> =
  ({ size, icon, title, text, action, onClick }) => (
    <button type="button" className={`sr-promo sr-promo-${size}`} onClick={onClick}>
      <span aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <small>{text}</small>
      <em>{action}</em>
    </button>
  );

interface SearchGame { id: string; category: string; tags: string[] }

// Jogos parecidos com os encontrados primeiro (mesma categoria ou etiquetas), depois os demais.
export function suggestGames<T extends SearchGame>(results: T[], pool: T[], max = 18): T[] {
  const found = new Set(results.map(g => g.id));
  const categories = new Set(results.map(g => g.category));
  const tags = new Set(results.flatMap(g => g.tags || []));
  const score = (g: T) => (categories.has(g.category) ? 3 : 0) + (g.tags || []).filter(t => tags.has(t)).length;
  return pool.filter(g => !found.has(g.id)).sort((a, b) => score(b) - score(a)).slice(0, max);
}

export function SearchPage<T extends SearchGame>({ query, results, suggestions, renderCard, onClear, aside }: {
  query: string;
  results: T[];
  suggestions: T[];
  renderCard: (game: T) => React.ReactNode;
  onClear: () => void;
  aside?: React.ReactNode;
}) {
  return (
    <div className={`sr ${aside ? 'sr-with-aside' : ''}`}>
      <div className="sr-main">
        <div className="sr-head">
          <h2>Resultados para "{query}" <span>{results.length}</span></h2>
          <button type="button" className="sr-clear" onClick={onClear}><X /> Limpar busca</button>
        </div>
        {results.length
          ? <div className="sr-grid">{results.map(renderCard)}</div>
          : <p className="sr-empty">🦉 Não achei nenhum jogo com esse nome. Que tal um destes?</p>}
        {suggestions.length > 0 && (
          <>
            <h3>Experimente esses jogos também</h3>
            <div className="sr-grid">{suggestions.map(renderCard)}</div>
          </>
        )}
      </div>
      {aside && <aside className="sr-aside">{aside}</aside>}
    </div>
  );
}
