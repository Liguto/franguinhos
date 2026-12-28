import { useEffect, useRef, useState } from 'react';

export type Vote = 'like' | 'dislike';
type Totals = { likes: number; dislikes: number };

// Chave nova: os votos antigos ficavam só no navegador e não entram na contagem real.
const VOTES_KEY = 'kruuj_votes_v2';
const VOTER_KEY = 'kruuj_voter_id';

function voterId(): string {
  try {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(VOTER_KEY, id);
    }
    return id;
  } catch {
    return '';
  }
}

function savedVotes(): Record<string, Vote> {
  try {
    return JSON.parse(localStorage.getItem(VOTES_KEY) || '{}');
  } catch {
    return {};
  }
}

async function api(path: string, init: RequestInit = {}): Promise<any> {
  const token = localStorage.getItem('arcade_token');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  let res = await fetch(path, { ...init, headers: token ? { ...headers, Authorization: `Bearer ${token}` } : headers });
  if (res.status === 401 && token) res = await fetch(path, { ...init, headers }); // sessão vencida: vota como visitante
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export function useGameVotes() {
  const [totals, setTotals] = useState<Record<string, Totals>>({});
  const [myVotes, setMyVotes] = useState<Record<string, Vote>>(savedVotes);
  const votes = useRef(myVotes);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    api('/api/votes')
      .then(data => setTotals(prev => ({ ...data.totals, ...prev })))
      .catch(() => {});
  }, []);

  const getGameVotes = (slug: string): Totals =>
    totals[slug] ?? { likes: myVotes[slug] === 'like' ? 1 : 0, dislikes: myVotes[slug] === 'dislike' ? 1 : 0 };

  const voteGame = (slug: string, type: Vote) => {
    const before = votes.current[slug];
    const after = before === type ? null : type;
    const next = { ...votes.current };
    if (after) next[slug] = after;
    else delete next[slug];
    votes.current = next;
    setMyVotes(next);
    try { localStorage.setItem(VOTES_KEY, JSON.stringify(next)); } catch { /* sem armazenamento */ }

    const now = getGameVotes(slug);
    const count = (current: number, v: Vote) => Math.max(0, current + (after === v ? 1 : 0) - (before === v ? 1 : 0));
    setTotals(prev => ({ ...prev, [slug]: { likes: count(now.likes, 'like'), dislikes: count(now.dislikes, 'dislike') } }));

    // Em fila, para cliques rápidos chegarem na ordem certa.
    queue.current = queue.current
      .then(() => api(`/api/votes/${slug}`, { method: 'POST', body: JSON.stringify({ vote: after, voterId: voterId() }) }))
      .then(data => {
        if (votes.current[slug] === (after ?? undefined)) setTotals(prev => ({ ...prev, [slug]: data.totals }));
      })
      .catch(() => {});
  };

  return { getGameVotes, myVotes, voteGame };
}
