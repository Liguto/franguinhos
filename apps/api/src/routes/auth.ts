import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';
import { AuthenticatedRequest, requireAuth, JWT_SECRET } from '../middleware/auth';
import { findByUserId, findByEmail, findByGoogleId, saveAccount, markEmailVerified } from '../services/accountStore';
import { getAvatar, saveAvatar } from '../services/profileStore';
import { cleanUsername, usernameProblem, isAutoName, avatarProblem, profileXp } from '../services/profileRules';
import { canEmailUsers, sendPasswordResetEmail } from '../services/emailService';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Só estes endereços podem aparecer no link enviado por e-mail.
const SITES = ['https://www.kruuj.com.br', 'https://kruuj.com.br', 'https://kruuj-web.vercel.app', 'http://localhost:5173'];

const attempts = new Map<string, { n: number; until: number }>();
function tooMany(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (attempts.size > 5000) attempts.forEach((v, k) => { if (v.until < now) attempts.delete(k); });
  const a = attempts.get(key);
  if (!a || a.until < now) { attempts.set(key, { n: 1, until: now + windowMs }); return false; }
  a.n += 1;
  return a.n > max;
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const cleanEmail = (v: unknown) => str(v).trim().toLowerCase();
const passwordProblem = (p: string) =>
  p.length < 8 ? 'A senha deve ter pelo menos 8 caracteres.'
  : !/[A-Za-z]/.test(p) || !/\d/.test(p) ? 'A senha precisa ter letras e números.'
  : p.length > 72 ? 'A senha pode ter no máximo 72 caracteres.' : '';

async function userDto(user: any) {
  let email: string | null = null;
  try { email = (await findByUserId(user.id))?.email ?? null; } catch { /* tabela ainda não criada */ }
  let avatar: string | null = null;
  try { avatar = await getAvatar(user.id); } catch { /* tabela ainda não criada */ }
  const hasName = !isAutoName(user.username);
  return {
    avatar, hasName, xp: profileXp(hasName, Boolean(avatar)),
    id: user.id, username: user.username, role: user.role, status: user.status,
    agePreference: user.agePreference, createdAt: user.createdAt, updatedAt: user.updatedAt, email
  };
}

async function session(res: Response, user: any, status = 200) {
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  return res.status(status).json({ user: await userDto(user), token });
}

async function createUser(username: string, password: string, agePreference?: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  // Primeiro usuário se torna super_admin automaticamente para testes do MVP
  const role = (await prisma.user.count()) === 0 ? 'super_admin' : 'user';
  return prisma.user.create({
    data: { username, passwordHash, role, status: 'ativo', agePreference: agePreference || 'sem_preferencia' }
  });
}

// GET /api/auth/config  (o que o site deve oferecer)
router.get('/config', (_req, res) => {
  res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || null, passwordRecovery: canEmailUsers() });
});

// POST /api/auth/register  (e-mail opcional aqui para o site antigo continuar funcionando)
router.post('/register', async (req, res) => {
  const username = str(req.body.username).trim();
  const password = str(req.body.password);
  const email = cleanEmail(req.body.email);

  if (!username || !password) return res.status(400).json({ error: 'Nome de usuário e senha são obrigatórios.' });
  if (username.length < 3 || username.length > 24 || username.includes('@')) {
    return res.status(400).json({ error: 'O nome de usuário deve ter de 3 a 24 caracteres, sem @.' });
  }
  if (email && !EMAIL_RE.test(email)) return res.status(400).json({ error: 'E-mail inválido.' });
  const problem = email ? passwordProblem(password) : (password.length < 6 ? 'A senha deve ter pelo menos 6 caracteres.' : '');
  if (problem) return res.status(400).json({ error: problem });

  try {
    if (await prisma.user.findUnique({ where: { username } })) {
      return res.status(400).json({ error: 'Este nome de usuário já está em uso.' });
    }
    if (email && await findByEmail(email)) {
      return res.status(400).json({ error: 'Já existe uma conta com este e-mail.' });
    }
    const user = await createUser(username, password, req.body.agePreference);
    if (email) {
      try { await saveAccount(user.id, { email }); }
      catch (e) { await prisma.user.delete({ where: { id: user.id } }); throw e; }
    }
    return session(res, user, 201);
  } catch (error) {
    console.error('Erro no registro:', error);
    return res.status(500).json({ error: 'Erro interno ao criar a conta.' });
  }
});

// POST /api/auth/login  (nome de usuário ou e-mail)
router.post('/login', async (req, res) => {
  const identifier = str(req.body.username).trim();
  const password = str(req.body.password);
  if (!identifier || !password) return res.status(400).json({ error: 'Preencha usuário e senha.' });
  if (tooMany(`login:${identifier.toLowerCase()}`, 10, 10 * 60_000)) {
    return res.status(429).json({ error: 'Muitas tentativas. Espere alguns minutos.' });
  }

  try {
    let user = await prisma.user.findUnique({ where: { username: identifier } });
    if (!user && identifier.includes('@')) {
      const account = await findByEmail(identifier.toLowerCase());
      if (account) user = await prisma.user.findUnique({ where: { id: account.userId } });
    }
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Usuário ou senha incorretos.' });
    }
    if (user.status === 'suspenso') return res.status(403).json({ error: 'Esta conta foi suspensa temporariamente.' });
    attempts.delete(`login:${identifier.toLowerCase()}`);
    return session(res, user);
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro interno ao processar o login.' });
  }
});

// POST /api/auth/google  (ID token do botão "Entrar com Google")
router.post('/google', async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const credential = str(req.body.credential);
  if (!clientId) return res.status(503).json({ error: 'Login com Google ainda não está ativado.' });
  if (!credential) return res.status(400).json({ error: 'Credencial ausente.' });

  try {
    // O próprio Google valida assinatura e validade do token.
    const check = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    const info: any = check.ok ? await check.json() : null;
    if (!info || info.aud !== clientId || String(info.email_verified) !== 'true' || !info.sub || !info.email) {
      return res.status(401).json({ error: 'Não foi possível confirmar sua conta Google.' });
    }
    const email = cleanEmail(info.email);

    let account = await findByGoogleId(info.sub);
    let user = account ? await prisma.user.findUnique({ where: { id: account.userId } }) : null;

    if (!user) {
      account = await findByEmail(email);
      if (account) {
        user = await prisma.user.findUnique({ where: { id: account.userId } });
        // E-mail nunca confirmado: quem o cadastrou pode não ser o dono, então a senha antiga deixa de valer.
        if (user && !account.emailVerified) {
          const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
          user = await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
        }
      }
      if (!user) {
        // Apelido neutro: não expõe o nome real (pode ser de uma criança) no jogo em grupo.
        let username = '';
        do { username = `Coruja${crypto.randomInt(10000, 999999)}`; }
        while (await prisma.user.findUnique({ where: { username } }));
        user = await createUser(username, crypto.randomBytes(32).toString('hex'));
      }
      await saveAccount(user.id, { email, googleId: info.sub, emailVerified: true });
    }

    if (user.status === 'suspenso') return res.status(403).json({ error: 'Esta conta foi suspensa temporariamente.' });
    return session(res, user);
  } catch (error) {
    console.error('Erro no login com Google:', error);
    return res.status(500).json({ error: 'Erro interno no login com Google.' });
  }
});

// Link de redefinição: assinado com o hash atual, então deixa de valer assim que a senha muda.
const resetKey = (passwordHash: string) => `${JWT_SECRET}:${passwordHash}`;

// POST /api/auth/forgot  (resposta igual exista ou não a conta)
router.post('/forgot', async (req, res) => {
  const email = cleanEmail(req.body.email);
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'E-mail inválido.' });
  if (!canEmailUsers()) return res.status(503).json({ error: 'A recuperação por e-mail ainda não está ativada. Fale com kruujgames@gmail.com.' });
  if (tooMany(`forgot:${email}`, 3, 60 * 60_000)) return res.json({ ok: true });

  try {
    const account = await findByEmail(email);
    const user = account ? await prisma.user.findUnique({ where: { id: account.userId } }) : null;
    if (user) {
      const token = jwt.sign({ sub: user.id, purpose: 'reset' }, resetKey(user.passwordHash), { expiresIn: '30m' });
      const origin = str(req.headers.origin);
      const site = SITES.includes(origin) ? origin : SITES[0];
      // sem await: o tempo de resposta não revela se a conta existe
      void sendPasswordResetEmail(email, user.username, `${site}/?redefinir=${token}`);
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error('Erro na recuperação de senha:', error);
    return res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
});

// POST /api/auth/reset
router.post('/reset', async (req, res) => {
  const token = str(req.body.token);
  const password = str(req.body.password);
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ error: problem });
  const invalid = () => res.status(400).json({ error: 'Este link expirou ou já foi usado. Peça um novo.' });

  try {
    const id = (jwt.decode(token) as any)?.sub;
    if (typeof id !== 'string') return invalid();
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return invalid();
    try {
      const data = jwt.verify(token, resetKey(user.passwordHash)) as any;
      if (data.purpose !== 'reset') return invalid();
    } catch { return invalid(); }
    await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
    await markEmailVerified(id);
    attempts.clear();
    return res.json({ ok: true });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    return res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
});

// POST /api/auth/account  (logado: trocar senha e/ou e-mail, confirmando a senha atual)
router.post('/account', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const current = str(req.body.currentPassword);
  const password = str(req.body.newPassword);
  const email = cleanEmail(req.body.email);
  if (tooMany(`account:${req.user!.id}`, 10, 10 * 60_000)) return res.status(429).json({ error: 'Muitas tentativas. Espere alguns minutos.' });
  if (email && !EMAIL_RE.test(email)) return res.status(400).json({ error: 'E-mail inválido.' });
  if (password && passwordProblem(password)) return res.status(400).json({ error: passwordProblem(password) });

  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    if (!(await bcrypt.compare(current, user.passwordHash))) return res.status(400).json({ error: 'A senha atual está incorreta.' });

    if (email) {
      const mine = await findByUserId(user.id);
      if (mine?.email !== email) {
        const other = await findByEmail(email);
        if (other && other.userId !== user.id) return res.status(400).json({ error: 'Já existe uma conta com este e-mail.' });
        await saveAccount(user.id, { email });
      }
    }
    if (password) await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
    return res.json({ user: await userDto(user) });
  } catch (error) {
    console.error('Erro ao atualizar a conta:', error);
    return res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
});

// POST /api/auth/profile  (logado: escolher nome de usuário e/ou avatar)
router.post('/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (tooMany(`profile:${req.user!.id}`, 20, 10 * 60_000)) return res.status(429).json({ error: 'Muitas tentativas. Espere alguns minutos.' });
  const username = cleanUsername(req.body.username);
  const avatar = str(req.body.avatar);
  if (avatar && avatarProblem(avatar)) return res.status(400).json({ error: avatarProblem(avatar) });

  try {
    let user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    if (username && username !== user.username) {
      const problem = usernameProblem(username);
      if (problem) return res.status(400).json({ error: problem });
      const taken = await prisma.$queryRawUnsafe<{ id: string }[]>(
        'SELECT "id" FROM "User" WHERE LOWER("username") = LOWER($1) AND "id" <> $2 LIMIT 1', username, user.id);
      if (taken.length) return res.status(400).json({ error: 'Este nome de usuário já está em uso.' });
      user = await prisma.user.update({ where: { id: user.id }, data: { username } });
    }
    if (avatar) await saveAvatar(user.id, avatar);
    return session(res, user); // o token leva o nome, então sai um novo
  } catch (error) {
    console.error('Erro ao salvar o perfil:', error);
    return res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Não autenticado.' });
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    return res.json({ user: await userDto(user) });
  } catch (error) {
    console.error('Erro no perfil:', error);
    return res.status(500).json({ error: 'Erro interno ao recuperar perfil.' });
  }
});

export default router;
export { router as authRouter };
