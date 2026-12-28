import { defaultGamesCatalog, type Game } from './defaultCatalog';

// Faixas: Baby 2 a 5 anos (área trancada) e Kids 6 a 12 anos (categoria comum do site).
export const isBabyGame = (g: Game) => g.category === 'Bebês' || g.tags.some(t => ['bebes', 'bebe', 'baby'].includes(t.toLowerCase()));

const KEY = 'kruuj_kids_area';

export function isBabyLocked(): boolean {
  try { return localStorage.getItem(KEY) === 'bebes'; } catch { return false; }
}

export const BABY_EVENT = 'kruuj-baby';

// Tela cheia: iPad usa o nome antigo (webkit) e o iPhone não permite em páginas.
export const canFullscreen = () => {
  const root = document.documentElement as any;
  return Boolean(root.requestFullscreen || root.webkitRequestFullscreen);
};
export const inFullscreen = () => Boolean(document.fullscreenElement || (document as any).webkitFullscreenElement);

/** Precisa ser chamada dentro de um toque ou clique. Devolve false se o navegador recusar. */
export async function goFullscreen(): Promise<boolean> {
  if (inFullscreen()) return true;
  const root = document.documentElement as any;
  try {
    if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' });
    else root.webkitRequestFullscreen?.();
    // No Chrome do computador, faz o Esc exigir que a tecla fique pressionada.
    (navigator as any).keyboard?.lock?.(['Escape'])?.catch?.(() => {});
    return true;
  } catch {
    return false;
  }
}

/** Tranca sem recarregar (recarregar impediria a tela cheia). Devolve false se o navegador não deixa guardar o modo. */
export function enterBabyArea(): boolean {
  try { localStorage.setItem(KEY, 'bebes'); } catch { return false; }
  // Sem anúncios na área Baby, inclusive os que já estavam na página.
  const ads = ((window as any).adsbygoogle = (window as any).adsbygoogle || []);
  ads.pauseAdRequests = 1;
  document.querySelectorAll('ins.adsbygoogle').forEach(node => node.remove());
  window.history.replaceState(null, '', '/');
  void goFullscreen();
  window.dispatchEvent(new Event(BABY_EVENT));
  return true;
}

export function exitBabyArea() {
  try { localStorage.removeItem(KEY); } catch { /* nada a limpar */ }
  window.location.assign('/');
}

export const babyGames = (): Game[] => defaultGamesCatalog.filter(g => g.statusEditorial === 'publicado' && isBabyGame(g));
