import { defaultGamesCatalog, type Game } from './defaultCatalog';

// Faixas: Baby 2 a 5 anos (área trancada) e Kids 6 a 12 anos (categoria comum do site).
export const isBabyGame = (g: Game) => g.category === 'Bebês' || g.tags.some(t => ['bebes', 'bebe', 'baby'].includes(t.toLowerCase()));

const KEY = 'kruuj_kids_area';

export function isBabyLocked(): boolean {
  try { return localStorage.getItem(KEY) === 'bebes'; } catch { return false; }
}

/** Recarrega a página já trancada (sem o resto do site e sem anúncios). Devolve false se o navegador não deixa guardar o modo. */
export function enterBabyArea(): boolean {
  try { localStorage.setItem(KEY, 'bebes'); } catch { return false; }
  window.location.assign('/');
  return true;
}

export function exitBabyArea() {
  try { localStorage.removeItem(KEY); } catch { /* nada a limpar */ }
  window.location.assign('/');
}

export const babyGames = (): Game[] => defaultGamesCatalog.filter(g => g.statusEditorial === 'publicado' && isBabyGame(g));
