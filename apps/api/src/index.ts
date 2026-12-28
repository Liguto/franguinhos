import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { authMiddleware } from './middleware/auth';
import { authRouter } from './routes/auth';
import { gamesRouter } from './routes/games';
import { adminRouter } from './routes/admin';
import { analyticsRouter } from './routes/analytics';
import { userRouter } from './routes/user';
import { lobbyRouter } from './routes/lobby';
import { votesRouter } from './routes/votes';
import { syncDatabaseWithCatalog } from './catalogSync';
import { ensureAccountTable } from './services/accountStore';
import { ensureVoteTable } from './services/voteStore';
import { ensureProfileTable } from './services/profileStore';

// Carregar variáveis de ambiente
dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Configurar CORS para permitir acessos locais do portal e do admin
app.use(cors({
  origin: '*', // Em produção, restringir para os domínios reais
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Injetar middleware global de autenticação
app.use(authMiddleware);

// Rota de Health Check (acessível via /health ou /api/health)
const healthHandler = (req: express.Request, res: express.Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    service: 'Portal de Jogos API',
    version: '1.0.0'
  });
};

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// Servir arquivos estáticos de builds e uploads
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Registrar rotas da API
app.use('/api/auth', authRouter);
app.use('/api/games', gamesRouter);
app.use('/api/user', userRouter);
app.use('/api/admin', adminRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/lobby', lobbyRouter);
app.use('/api/votes', votesRouter);

// Handler global de erros
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Erro global não tratado:', err);
  res.status(500).json({ error: 'Erro interno no servidor.' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor da API rodando com sucesso em http://localhost:${PORT}`);
  console.log(`   Health check disponível em http://localhost:${PORT}/health`);
  // Sincroniza jogos oficiais no Supabase PostgreSQL de forma idempotente e segura
  syncDatabaseWithCatalog();
  ensureAccountTable();
  ensureVoteTable();
  ensureProfileTable();
});
