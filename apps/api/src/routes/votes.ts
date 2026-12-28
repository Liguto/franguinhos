import { Router } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { allTotals, gameTotals, setVote } from '../services/voteStore';

const router = Router();

// Freio contra votos em massa: 60 por IP a cada 10 minutos.
const attempts = new Map<string, { n: number; until: number }>();
function tooMany(key: string): boolean {
  const now = Date.now();
  if (attempts.size > 5000) attempts.forEach((v, k) => { if (v.until < now) attempts.delete(k); });
  const a = attempts.get(key);
  if (!a || a.until < now) { attempts.set(key, { n: 1, until: now + 10 * 60_000 }); return false; }
  a.n += 1;
  return a.n > 60;
}

// GET /api/votes  (totais de todos os jogos)
router.get('/', async (_req, res) => {
  try {
    res.json({ totals: await allTotals() });
  } catch (error) {
    console.error('Erro ao buscar curtidas:', error);
    res.status(500).json({ error: 'Erro ao carregar curtidas.' });
  }
});

// POST /api/votes/:slug  { vote: 'like' | 'dislike' | null, voterId }
router.post('/:slug', async (req: AuthenticatedRequest, res) => {
  const { slug } = req.params;
  const { vote, voterId } = req.body || {};
  const guest = typeof voterId === 'string' && /^[a-f0-9]{32}$/.test(voterId) ? `g:${voterId}` : null;
  const voter = req.user ? `u:${req.user.id}` : guest;

  if (vote !== 'like' && vote !== 'dislike' && vote !== null) return res.status(400).json({ error: 'Voto inválido.' });
  if (!voter) return res.status(400).json({ error: 'Identificação ausente.' });
  const ip = String(req.headers['x-forwarded-for'] || req.ip).split(',')[0].trim();
  if (tooMany(ip)) return res.status(429).json({ error: 'Muitos votos em pouco tempo.' });

  try {
    if (!await prisma.game.findUnique({ where: { slug }, select: { id: true } })) {
      return res.status(404).json({ error: 'Jogo não encontrado.' });
    }
    // Quem votou como visitante e depois entrou na conta continua valendo 1 voto.
    if (req.user && guest) await setVote(slug, guest, null);
    await setVote(slug, voter, vote);
    res.json({ totals: await gameTotals(slug) });
  } catch (error) {
    console.error('Erro ao registrar curtida:', error);
    res.status(500).json({ error: 'Erro ao salvar curtida.' });
  }
});

export const votesRouter = router;
