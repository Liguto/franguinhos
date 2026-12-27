import { defaultGamesCatalog, type Game } from './defaultCatalog';

// Área infantil trancada: enquanto a chave existir, o site abre só com os jogos da faixa escolhida.
export type KidsMode = 'bebes' | 'educacional';
const KEY = 'kruuj_kids_area';

export function getKidsMode(): KidsMode | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'bebes' || value === 'educacional' ? value : null;
  } catch { return null; }
}

/** Recarrega a página já trancada (sem o resto do site e sem anúncios). Devolve false se o navegador não deixa guardar o modo. */
export function enterKids(mode: KidsMode): boolean {
  try { localStorage.setItem(KEY, mode); } catch { return false; }
  window.location.assign('/');
  return true;
}

export function exitKids() {
  try { localStorage.removeItem(KEY); } catch { /* nada a limpar */ }
  window.location.assign('/');
}

export function kidsGames(mode: KidsMode): Game[] {
  const has = (g: Game, list: string[]) => g.tags.some(t => list.includes(t.toLowerCase()));
  return defaultGamesCatalog.filter(g => g.statusEditorial === 'publicado' && (mode === 'bebes'
    ? g.category === 'Bebês' || has(g, ['bebes', 'bebe', 'baby'])
    : ['Educacional', 'Infantil', 'Memória'].includes(g.category) || has(g, ['kids', 'infantil', 'desenho', 'crianca', 'cores']) || g.slug === 'math-run' || g.slug === 'memory-match'));
}
