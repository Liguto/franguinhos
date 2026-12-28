import { prisma } from '../prisma';

// SQL direto e idempotente, como em accountStore: não depende de migração no deploy.
export async function ensureProfileTable(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "UserProfile" (
      "userId" TEXT NOT NULL,
      "avatar" TEXT,
      CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("userId"))`);
    // Sem RLS, o Supabase deixaria a tabela legível pela API pública dele.
    await prisma.$executeRawUnsafe('ALTER TABLE "UserProfile" ENABLE ROW LEVEL SECURITY');
  } catch (error) {
    console.error('Não foi possível preparar a tabela UserProfile:', error);
  }
}

export async function getAvatar(userId: string): Promise<string | null> {
  const rows = await prisma.$queryRawUnsafe<{ avatar: string | null }[]>('SELECT "avatar" FROM "UserProfile" WHERE "userId" = $1', userId);
  return rows[0]?.avatar ?? null;
}

export async function saveAvatar(userId: string, avatar: string): Promise<void> {
  await prisma.$executeRawUnsafe(
    `INSERT INTO "UserProfile" ("userId", "avatar") VALUES ($1, $2)
     ON CONFLICT ("userId") DO UPDATE SET "avatar" = EXCLUDED."avatar"`, userId, avatar);
}
