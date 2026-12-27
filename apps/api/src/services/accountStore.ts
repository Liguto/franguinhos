import { prisma } from '../prisma';

export interface Account { userId: string; email: string | null; googleId: string | null; emailVerified: boolean }

// SQL direto e idempotente: não depende de migração no deploy e não toca na tabela User.
export async function ensureAccountTable(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "UserAccount" (
      "userId" TEXT NOT NULL,
      "email" TEXT,
      "googleId" TEXT,
      "emailVerified" BOOLEAN NOT NULL DEFAULT false,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "UserAccount_pkey" PRIMARY KEY ("userId"))`);
    await prisma.$executeRawUnsafe('CREATE UNIQUE INDEX IF NOT EXISTS "UserAccount_email_key" ON "UserAccount"("email")');
    await prisma.$executeRawUnsafe('CREATE UNIQUE INDEX IF NOT EXISTS "UserAccount_googleId_key" ON "UserAccount"("googleId")');
    // Sem RLS, o Supabase deixaria a tabela legível pela API pública dele.
    await prisma.$executeRawUnsafe('ALTER TABLE "UserAccount" ENABLE ROW LEVEL SECURITY');
  } catch (error) {
    console.error('Não foi possível preparar a tabela UserAccount:', error);
  }
}

async function findBy(column: 'userId' | 'email' | 'googleId', value: string): Promise<Account | null> {
  const rows = await prisma.$queryRawUnsafe<Account[]>(
    `SELECT a."userId", a."email", a."googleId", a."emailVerified" FROM "UserAccount" a
     JOIN "User" u ON u."id" = a."userId" WHERE a."${column}" = $1 LIMIT 1`, value);
  return rows[0] || null;
}
export const findByUserId = (id: string) => findBy('userId', id);
export const findByEmail = (email: string) => findBy('email', email);
export const findByGoogleId = (id: string) => findBy('googleId', id);

export async function saveAccount(userId: string, data: { email: string; googleId?: string | null; emailVerified?: boolean }): Promise<void> {
  // remove registros órfãos (usuário apagado) que prenderiam o e-mail
  await prisma.$executeRawUnsafe(
    'DELETE FROM "UserAccount" a WHERE a."email" = $1 AND NOT EXISTS (SELECT 1 FROM "User" u WHERE u."id" = a."userId")', data.email);
  await prisma.$executeRawUnsafe(
    `INSERT INTO "UserAccount" ("userId", "email", "googleId", "emailVerified") VALUES ($1, $2, $3, $4)
     ON CONFLICT ("userId") DO UPDATE SET "email" = EXCLUDED."email",
       "googleId" = COALESCE(EXCLUDED."googleId", "UserAccount"."googleId"), "emailVerified" = EXCLUDED."emailVerified"`,
    userId, data.email, data.googleId ?? null, data.emailVerified ?? false);
}

export async function markEmailVerified(userId: string): Promise<void> {
  await prisma.$executeRawUnsafe('UPDATE "UserAccount" SET "emailVerified" = true WHERE "userId" = $1', userId);
}
