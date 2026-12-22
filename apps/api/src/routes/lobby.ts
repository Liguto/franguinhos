import { Router, Request, Response } from 'express';

interface PlayerInfo {
  name: string;
  char: number;
  ready: boolean;
  lastPing: number;
}

interface RoomEvent {
  id: number;
  from: number; // 0 = host, 1 = guest
  type: string;
  data: any;
  at: number;
}

interface LobbyRoom {
  code: string;
  game: string;
  selectedGameSlug?: string | null;
  status: 'waiting' | 'ready' | 'playing' | 'ended';
  host: PlayerInfo;
  guest: PlayerInfo | null;
  gameConfig: { lv: number; track: number; seed: number } | null;
  events: RoomEvent[];
  eventCounter: number;
  createdAt: number;
  updatedAt: number;
}

const rooms = new Map<string, LobbyRoom>();

// Limpeza de salas inativas a cada 5 minutos
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    // Remove salas sem atividade por mais de 30 minutos
    if (now - room.updatedAt > 30 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}, 5 * 60 * 1000);

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(): string {
  let code = '';
  let attempts = 0;
  do {
    code = '';
    for (let i = 0; i < 4; i++) {
      code += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
    }
    attempts++;
  } while (rooms.has(code) && attempts < 1000);
  return code;
}

export const lobbyRouter = Router();

// POST /api/lobby/create - Cria uma nova sala com código de 4 caracteres
lobbyRouter.post('/create', (req: Request, res: Response) => {
  try {
    const { hostName = 'JOGADOR 1', hostChar = 0, game = 'kruuj-aura', customCode } = req.body || {};

    let code = typeof customCode === 'string' ? customCode.trim().toUpperCase() : '';
    if (!code || code.length < 3 || code.length > 8 || rooms.has(code)) {
      code = generateRoomCode();
    }

    const cleanHostName = String(hostName).trim().slice(0, 12).toUpperCase() || 'HOST';

    const room: LobbyRoom = {
      code,
      game,
      status: 'waiting',
      host: {
        name: cleanHostName,
        char: Number(hostChar) || 0,
        ready: true,
        lastPing: Date.now()
      },
      guest: null,
      gameConfig: null,
      events: [],
      eventCounter: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    rooms.set(code, room);

    return res.json({
      success: true,
      code,
      room
    });
  } catch (error) {
    console.error('Erro ao criar sala de lobby:', error);
    return res.status(500).json({ success: false, error: 'Erro interno ao criar sala.' });
  }
});

// POST /api/lobby/join - Entra em uma sala existente através do código
lobbyRouter.post('/join', (req: Request, res: Response) => {
  try {
    const { code, guestName = 'RIVAL', guestChar = 1 } = req.body || {};

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ success: false, error: 'Código da sala é obrigatório.' });
    }

    const normalizedCode = code.trim().toUpperCase();
    const room = rooms.get(normalizedCode);

    if (!room || room.status === 'ended') {
      return res.status(404).json({ success: false, error: 'Sala não encontrada. Verifique o código.' });
    }

    const cleanGuestName = String(guestName).trim().slice(0, 12).toUpperCase() || 'RIVAL';

    // Se já tiver guest e não for reconexão
    if (room.guest && room.guest.name !== cleanGuestName && room.status === 'playing') {
      return res.status(400).json({ success: false, error: 'Esta sala já está cheia e em jogo (2/2 jogadores).' });
    }

    room.guest = {
      name: cleanGuestName,
      char: Number(guestChar) || 1,
      ready: true,
      lastPing: Date.now()
    };

    room.status = 'ready';
    room.updatedAt = Date.now();

    // Notifica que o rival entrou
    const joinEvent: RoomEvent = {
      id: ++room.eventCounter,
      from: 1,
      type: 'guest_joined',
      data: {
        name: cleanGuestName,
        char: room.guest.char
      },
      at: Date.now()
    };
    room.events.push(joinEvent);

    return res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Erro ao entrar na sala de lobby:', error);
    return res.status(500).json({ success: false, error: 'Erro interno ao entrar na sala.' });
  }
});

// GET /api/lobby/:code - Consulta o estado atual da sala
lobbyRouter.get('/:code', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      return res.status(404).json({ success: false, error: 'Sala não encontrada.' });
    }

    return res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Erro ao consultar sala:', error);
    return res.status(500).json({ success: false, error: 'Erro interno ao consultar sala.' });
  }
});

// POST /api/lobby/:code/start - Host inicia a partida
lobbyRouter.post('/:code/start', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      return res.status(404).json({ success: false, error: 'Sala não encontrada.' });
    }

    if (!room.guest) {
      return res.status(400).json({ success: false, error: 'Aguarde o Rival entrar na sala antes de iniciar.' });
    }

    const { lv = 0, track = 1, seed = Date.now() } = req.body || {};

    room.status = 'playing';
    room.gameConfig = {
      lv: Number(lv) || 0,
      track: Number(track) || 1,
      seed: Number(seed) || Date.now()
    };
    room.updatedAt = Date.now();

    const startEvent: RoomEvent = {
      id: ++room.eventCounter,
      from: 0,
      type: 'game_start',
      data: room.gameConfig,
      at: Date.now()
    };
    room.events.push(startEvent);

    return res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Erro ao iniciar partida:', error);
    return res.status(500).json({ success: false, error: 'Erro interno ao iniciar partida.' });
  }
});

// POST /api/lobby/:code/select-game - Host escolhe o jogo para ambos jogarem juntos no portal
lobbyRouter.post('/:code/select-game', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const { gameSlug } = req.body || {};
    const room = rooms.get(code);

    if (!room) {
      return res.status(404).json({ success: false, error: 'Sala não encontrada.' });
    }

    room.game = gameSlug || room.game;
    room.selectedGameSlug = gameSlug || null;
    room.updatedAt = Date.now();

    const selectEvent: RoomEvent = {
      id: ++room.eventCounter,
      from: 0,
      type: 'game_selected',
      data: { gameSlug },
      at: Date.now()
    };
    room.events.push(selectEvent);

    return res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Erro ao selecionar jogo na sala:', error);
    return res.status(500).json({ success: false, error: 'Erro interno ao selecionar jogo.' });
  }
});

// POST /api/lobby/:code/event - Envia um evento de jogo (inputs, passos, sincronização de aura)
lobbyRouter.post('/:code/event', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      return res.status(404).json({ success: false, error: 'Sala não encontrada.' });
    }

    const { from = 0, type = 'in', data = {} } = req.body || {};

    const newEvent: RoomEvent = {
      id: ++room.eventCounter,
      from: Number(from),
      type: String(type),
      data,
      at: Date.now()
    };

    room.events.push(newEvent);
    // Limita histórico em memória
    if (room.events.length > 100) {
      room.events = room.events.slice(-80);
    }
    room.updatedAt = Date.now();

    return res.json({
      success: true,
      eventId: newEvent.id
    });
  } catch (error) {
    console.error('Erro ao enviar evento:', error);
    return res.status(500).json({ success: false, error: 'Erro ao registrar evento.' });
  }
});

// GET /api/lobby/:code/events - Busca novos eventos a partir do id `since`
lobbyRouter.get('/:code/events', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      return res.status(404).json({ success: false, error: 'Sala não encontrada.' });
    }

    const since = Number(req.query.since) || 0;
    const newEvents = room.events.filter(e => e.id > since);

    return res.json({
      success: true,
      events: newEvents,
      status: room.status,
      room: {
        code: room.code,
        status: room.status,
        host: room.host,
        guest: room.guest,
        gameConfig: room.gameConfig
      }
    });
  } catch (error) {
    console.error('Erro ao buscar eventos:', error);
    return res.status(500).json({ success: false, error: 'Erro ao buscar eventos.' });
  }
});

// POST /api/lobby/:code/rematch - Solicita ou aceita revanche
lobbyRouter.post('/:code/rematch', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      return res.status(404).json({ success: false, error: 'Sala não encontrada.' });
    }

    const { from = 0, lv = 0, track = 1 } = req.body || {};

    room.status = 'playing';
    room.gameConfig = {
      lv: Number(lv) || 0,
      track: Number(track) || 1,
      seed: Date.now()
    };
    room.updatedAt = Date.now();

    const rematchEvent: RoomEvent = {
      id: ++room.eventCounter,
      from: Number(from),
      type: 'rematch_start',
      data: room.gameConfig,
      at: Date.now()
    };
    room.events.push(rematchEvent);

    return res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Erro ao solicitar revanche:', error);
    return res.status(500).json({ success: false, error: 'Erro interno ao reiniciar.' });
  }
});

// POST /api/lobby/:code/leave - Jogador sai da sala
lobbyRouter.post('/:code/leave', (req: Request, res: Response) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      return res.json({ success: true, message: 'Sala já encerrada.' });
    }

    const { from = 0 } = req.body || {};

    if (Number(from) === 0) {
      // Host saiu: encerra a sala
      room.status = 'ended';
      rooms.delete(code);
    } else {
      // Guest saiu: volta para aguardando
      room.guest = null;
      room.status = 'waiting';
      room.updatedAt = Date.now();
      room.events.push({
        id: ++room.eventCounter,
        from: 1,
        type: 'guest_left',
        data: {},
        at: Date.now()
      });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Erro ao sair da sala:', error);
    return res.status(500).json({ success: false, error: 'Erro ao sair da sala.' });
  }
});
