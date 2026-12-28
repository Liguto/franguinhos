import { prisma } from '../prisma';

export type Vote = 'like' | 'dislike';
export interface Totals { likes: number; dislikes: number }

// SQL direto e idempotente, como em accountStore: não depende de migração no deploy.
export async function ensureVoteTable(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "GameVote" (
      "gameSlug" TEXT NOT NULL,
      "voterId" TEXT NOT NULL,
      "vote" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "GameVote_pkey" PRIMARY KEY ("gameSlug", "voterId"))`);
    // Sem RLS, o Supabase deixaria a tabela legível pela API pública dele.
    await prisma.$executeRawUnsafe('ALTER TABLE "GameVote" ENABLE ROW LEVEL SECURITY');
  } catch (error) {
    console.error('Não foi possível preparar a tabela GameVote:', error);
  }
}

const SELECT = `SELECT "gameSlug",
  COUNT(*) FILTER (WHERE "vote" = 'like')::int AS "likes",
  COUNT(*) FILTER (WHERE "vote" = 'dislike')::int AS "dislikes" FROM "GameVote"`;
type Row = Totals & { gameSlug: string };

export async function allTotals(): Promise<Record<string, Totals>> {
  const rows = await prisma.$queryRawUnsafe<Row[]>(`${SELECT} GROUP BY "gameSlug"`);
  return Object.fromEntries(rows.map(r => [r.gameSlug, { likes: r.likes, dislikes: r.dislikes }]));
}

export async function gameTotals(slug: string): Promise<Totals> {
  const rows = await prisma.$queryRawUnsafe<Row[]>(`${SELECT} WHERE "gameSlug" = $1 GROUP BY "gameSlug"`, slug);
  return { likes: rows[0]?.likes ?? 0, dislikes: rows[0]?.dislikes ?? 0 };
}

export async function setVote(slug: string, voterId: string, vote: Vote | null): Promise<void> {
  if (!vote) {
    await prisma.$executeRawUnsafe('DELETE FROM "GameVote" WHERE "gameSlug" = $1 AND "voterId" = $2', slug, voterId);
    return;
  }
  await prisma.$executeRawUnsafe(
    `INSERT INTO "GameVote" ("gameSlug", "voterId", "vote") VALUES ($1, $2, $3)
     ON CONFLICT ("gameSlug", "voterId") DO UPDATE SET "vote" = EXCLUDED."vote"`, slug, voterId, vote);
}
