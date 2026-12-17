import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Mark = 'X' | 'O';
type CellValue = Mark | null;

interface RoomPlayer {
  clientId: string;
  name: string;
  mark: Mark;
}

interface GameRoom {
  code: string;
  createdAt: number;
  updatedAt: number;
  host: RoomPlayer;
  guest: RoomPlayer | null;
  board: CellValue[];
  currentTurn: Mark;
  status: 'waiting' | 'playing' | 'finished';
  winner: Mark | 'draw' | null;
  winLine: number[] | null;
  scores: {X: number; O: number; draw: number};
  starter: Mark;
}

interface LeaderboardPlayer {
  id: string;
  name: string;
  inviteCode: string;
  weeklyWins: number;
  weeklyDraws: number;
  weeklyLosses: number;
  weeklyRating: number;
  allWins: number;
  allDraws: number;
  allLosses: number;
  allRating: number;
  friendCodes: string[];
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: CellValue[]): {winner: Mark | 'draw'; line: number[] | null} | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {winner: board[a] as Mark, line};
    }
  }
  if (board.every((cell) => cell !== null)) {
    return {winner: 'draw', line: null};
  }
  return null;
}

const rooms = new Map<string, GameRoom>();

const players = new Map<string, LeaderboardPlayer>();

function seedLeaderboard() {
  const initialPlayers: LeaderboardPlayer[] = [
    {
      id: 'seed-brisk',
      name: 'BriskFalcon19',
      inviteCode: 'QT-1942',
      weeklyWins: 41,
      weeklyDraws: 6,
      weeklyLosses: 2,
      weeklyRating: 1685,
      allWins: 284,
      allDraws: 51,
      allLosses: 27,
      allRating: 1895,
      friendCodes: [],
    },
    {
      id: 'seed-calm',
      name: 'CalmPanda88',
      inviteCode: 'QT-8814',
      weeklyWins: 37,
      weeklyDraws: 9,
      weeklyLosses: 4,
      weeklyRating: 1610,
      allWins: 240,
      allDraws: 48,
      allLosses: 41,
      allRating: 1790,
      friendCodes: [],
    },
    {
      id: 'seed-swift',
      name: 'SwiftLynx04',
      inviteCode: 'QT-0433',
      weeklyWins: 34,
      weeklyDraws: 8,
      weeklyLosses: 6,
      weeklyRating: 1558,
      allWins: 195,
      allDraws: 40,
      allLosses: 45,
      allRating: 1712,
      friendCodes: [],
    },
    {
      id: 'seed-bright',
      name: 'BrightFox31',
      inviteCode: 'QT-3107',
      weeklyWins: 29,
      weeklyDraws: 11,
      weeklyLosses: 7,
      weeklyRating: 1492,
      allWins: 87,
      allDraws: 29,
      allLosses: 34,
      allRating: 1290,
      friendCodes: [],
    },
    {
      id: 'seed-gentle',
      name: 'GentleSeal62',
      inviteCode: 'QT-6250',
      weeklyWins: 27,
      weeklyDraws: 5,
      weeklyLosses: 8,
      weeklyRating: 1460,
      allWins: 144,
      allDraws: 36,
      allLosses: 38,
      allRating: 1540,
      friendCodes: [],
    },
    {
      id: 'seed-clever',
      name: 'CleverWren15',
      inviteCode: 'QT-1590',
      weeklyWins: 25,
      weeklyDraws: 9,
      weeklyLosses: 9,
      weeklyRating: 1418,
      allWins: 128,
      allDraws: 44,
      allLosses: 42,
      allRating: 1485,
      friendCodes: [],
    },
    {
      id: 'seed-steady',
      name: 'SteadyKoala73',
      inviteCode: 'QT-7328',
      weeklyWins: 22,
      weeklyDraws: 10,
      weeklyLosses: 8,
      weeklyRating: 1384,
      allWins: 119,
      allDraws: 33,
      allLosses: 40,
      allRating: 1430,
      friendCodes: [],
    },
    {
      id: 'seed-north',
      name: 'NorthStar09',
      inviteCode: 'QT-0911',
      weeklyWins: 21,
      weeklyDraws: 4,
      weeklyLosses: 5,
      weeklyRating: 1360,
      allWins: 312,
      allDraws: 44,
      allLosses: 19,
      allRating: 1940,
      friendCodes: [],
    },
    {
      id: 'seed-mellow',
      name: 'MellowBadger50',
      inviteCode: 'QT-5064',
      weeklyWins: 19,
      weeklyDraws: 6,
      weeklyLosses: 6,
      weeklyRating: 1320,
      allWins: 261,
      allDraws: 39,
      allLosses: 33,
      allRating: 1842,
      friendCodes: [],
    },
    {
      id: 'seed-sunny',
      name: 'SunnyFinch22',
      inviteCode: 'QT-2218',
      weeklyWins: 24,
      weeklyDraws: 5,
      weeklyLosses: 4,
      weeklyRating: 1390,
      allWins: 218,
      allDraws: 62,
      allLosses: 38,
      allRating: 1745,
      friendCodes: [],
    },
    {
      id: 'seed-kind',
      name: 'KindHeron11',
      inviteCode: 'QT-1188',
      weeklyWins: 16,
      weeklyDraws: 7,
      weeklyLosses: 7,
      weeklyRating: 1265,
      allWins: 182,
      allDraws: 55,
      allLosses: 49,
      allRating: 1688,
      friendCodes: [],
    },
    {
      id: 'seed-happy',
      name: 'HappyTurtle08',
      inviteCode: 'QT-0845',
      weeklyWins: 14,
      weeklyDraws: 9,
      weeklyLosses: 9,
      weeklyRating: 1185,
      allWins: 63,
      allDraws: 22,
      allLosses: 41,
      allRating: 1198,
      friendCodes: [],
    },
    {
      id: 'seed-crisp',
      name: 'CrispMaple64',
      inviteCode: 'QT-6492',
      weeklyWins: 11,
      weeklyDraws: 4,
      weeklyLosses: 10,
      weeklyRating: 1120,
      allWins: 48,
      allDraws: 18,
      allLosses: 37,
      allRating: 1142,
      friendCodes: [],
    },
  ];

  for (const p of initialPlayers) {
    players.set(p.id, p);
  }
}

seedLeaderboard();

function getOrCreatePlayer(clientId: string, name?: string): LeaderboardPlayer {
  const existing = players.get(clientId);
  if (existing) {
    if (name && name.trim()) {
      existing.name = name.trim().slice(0, 24);
    }
    return existing;
  }
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const created: LeaderboardPlayer = {
    id: clientId,
    name: (name && name.trim().slice(0, 24)) || 'QuietOtter42',
    inviteCode: `QT-${suffix}`,
    weeklyWins: 18,
    weeklyDraws: 7,
    weeklyLosses: 5,
    weeklyRating: 1240,
    allWins: 94,
    allDraws: 31,
    allLosses: 28,
    allRating: 1315,
    friendCodes: ['QT-2218', 'QT-3107', 'QT-0845', 'QT-6492'],
  };
  players.set(clientId, created);
  return created;
}

function generateRoomCode(): string {
  for (let i = 0; i < 20; i++) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-6);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Clean up rooms older than 2 hours
  setInterval(() => {
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    for (const [code, room] of rooms.entries()) {
      if (room.updatedAt < cutoff) {
        rooms.delete(code);
      }
    }
  }, 15 * 60 * 1000);

  // Create Online Room
  app.post('/api/rooms', (req, res) => {
    const {clientId, name, mark} = req.body ?? {};
    if (!clientId || typeof clientId !== 'string') {
      res.status(400).json({error: 'clientId is required'});
      return;
    }
    const hostMark: Mark = mark === 'O' ? 'O' : 'X';
    const code = generateRoomCode();
    const now = Date.now();
    const room: GameRoom = {
      code,
      createdAt: now,
      updatedAt: now,
      host: {
        clientId,
        name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 24) : 'QuietOtter42',
        mark: hostMark,
      },
      guest: null,
      board: Array(9).fill(null),
      currentTurn: 'X',
      status: 'waiting',
      winner: null,
      winLine: null,
      scores: {X: 0, O: 0, draw: 0},
      starter: 'X',
    };
    rooms.set(code, room);
    res.json({room});
  });

  // Join Online Room
  app.post('/api/rooms/:code/join', (req, res) => {
    const code = String(req.params.code || '').trim();
    const {clientId, name} = req.body ?? {};
    if (!clientId || typeof clientId !== 'string') {
      res.status(400).json({error: 'clientId is required'});
      return;
    }
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({error: 'Room not found. Check the 6-digit code and try again.'});
      return;
    }
    if (room.host.clientId === clientId) {
      res.json({room});
      return;
    }
    if (room.guest && room.guest.clientId !== clientId) {
      res.status(409).json({error: 'This room already has two players.'});
      return;
    }
    if (!room.guest) {
      const guestMark: Mark = room.host.mark === 'X' ? 'O' : 'X';
      room.guest = {
        clientId,
        name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 24) : 'GuestPlayer',
        mark: guestMark,
      };
      room.status = 'playing';
      room.updatedAt = Date.now();
    }
    res.json({room});
  });

  // Get Room State
  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({error: 'Room not found'});
      return;
    }
    res.json({room});
  });

  // Place Mark in Room
  app.post('/api/rooms/:code/move', (req, res) => {
    const code = String(req.params.code || '').trim();
    const {clientId, index} = req.body ?? {};
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({error: 'Room not found'});
      return;
    }
    if (room.status !== 'playing') {
      res.status(400).json({error: 'Game is not active'});
      return;
    }
    if (typeof index !== 'number' || index < 0 || index > 8 || !Number.isInteger(index)) {
      res.status(400).json({error: 'Invalid cell index'});
      return;
    }
    const player =
      room.host.clientId === clientId
        ? room.host
        : room.guest?.clientId === clientId
          ? room.guest
          : null;
    if (!player) {
      res.status(403).json({error: 'You are not a player in this room'});
      return;
    }
    if (player.mark !== room.currentTurn) {
      res.status(400).json({error: 'Not your turn'});
      return;
    }
    if (room.board[index] !== null) {
      res.status(400).json({error: 'Cell is already occupied'});
      return;
    }

    room.board[index] = player.mark;
    room.updatedAt = Date.now();

    const result = checkWinner(room.board);
    if (result) {
      room.status = 'finished';
      room.winner = result.winner;
      room.winLine = result.line;
      if (result.winner === 'draw') {
        room.scores.draw += 1;
      } else {
        room.scores[result.winner] += 1;
      }
    } else {
      room.currentTurn = room.currentTurn === 'X' ? 'O' : 'X';
    }

    res.json({room});
  });

  // Rematch in Room
  app.post('/api/rooms/:code/rematch', (req, res) => {
    const code = String(req.params.code || '').trim();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({error: 'Room not found'});
      return;
    }
    room.board = Array(9).fill(null);
    room.winner = null;
    room.winLine = null;
    room.starter = room.starter === 'X' ? 'O' : 'X';
    room.currentTurn = room.starter;
    room.status = room.guest ? 'playing' : 'waiting';
    room.updatedAt = Date.now();
    res.json({room});
  });

  // Leaderboard GET
  app.get('/api/leaderboard', (req, res) => {
    const clientId = String(req.query.clientId || 'local-guest');
    const name = typeof req.query.name === 'string' ? req.query.name : undefined;
    const scope = req.query.scope === 'friends' ? 'friends' : 'global';
    const period = req.query.period === 'all' ? 'all' : 'weekly';

    const me = getOrCreatePlayer(clientId, name);
    const allPlayers = Array.from(players.values());

    let pool: LeaderboardPlayer[];
    if (scope === 'friends') {
      pool = allPlayers.filter(
        (p) => p.id === me.id || me.friendCodes.includes(p.inviteCode)
      );
    } else {
      pool = allPlayers;
    }

    const sorted = [...pool].sort((a, b) => {
      const ra = period === 'weekly' ? a.weeklyRating : a.allRating;
      const rb = period === 'weekly' ? b.weeklyRating : b.allRating;
      return rb - ra;
    });

    const myIndex = sorted.findIndex((p) => p.id === me.id);
    const myRankNum = myIndex >= 0 ? myIndex + 1 : sorted.length + 1;

    const topRows = sorted.slice(0, 10).map((p, idx) => {
      const rank = idx + 1;
      const wins = period === 'weekly' ? p.weeklyWins : p.allWins;
      const draws = period === 'weekly' ? p.weeklyDraws : p.allDraws;
      const losses = period === 'weekly' ? p.weeklyLosses : p.allLosses;
      const rating = period === 'weekly' ? p.weeklyRating : p.allRating;
      return {
        id: p.id,
        rank,
        name: p.name,
        inviteCode: p.inviteCode,
        record: `${wins}W · ${draws}D · ${losses}L`,
        rating,
        isMe: p.id === me.id,
      };
    });

    const myWins = period === 'weekly' ? me.weeklyWins : me.allWins;
    const myDraws = period === 'weekly' ? me.weeklyDraws : me.allDraws;
    const myLosses = period === 'weekly' ? me.weeklyLosses : me.allLosses;
    const myRating = period === 'weekly' ? me.weeklyRating : me.allRating;

    res.json({
      note:
        period === 'weekly'
          ? 'Resets Sunday 00:00'
          : scope === 'friends'
            ? 'All-time friend group'
            : 'All-time online standings',
      me: {
        id: me.id,
        name: me.name,
        inviteCode: me.inviteCode,
        rank: `#${myRankNum}`,
        rating: myRating,
        record: `${myWins}W · ${myDraws}D · ${myLosses}L`,
      },
      rows: topRows,
    });
  });

  // Record a match result toward leaderboard rating
  app.post('/api/leaderboard/match', (req, res) => {
    const {clientId, name, outcome, mode} = req.body ?? {};
    if (!clientId || typeof clientId !== 'string') {
      res.status(400).json({error: 'clientId is required'});
      return;
    }
    const me = getOrCreatePlayer(clientId, name);
    const countsForRating = mode === 'online' || mode === 'tournament';
    const deltaWin = countsForRating ? 24 : 8;
    const deltaDraw = countsForRating ? 4 : 1;
    const deltaLoss = countsForRating ? -14 : -4;

    if (outcome === 'win') {
      me.weeklyWins += 1;
      me.allWins += 1;
      me.weeklyRating += deltaWin;
      me.allRating += deltaWin;
    } else if (outcome === 'draw') {
      me.weeklyDraws += 1;
      me.allDraws += 1;
      me.weeklyRating += deltaDraw;
      me.allRating += deltaDraw;
    } else if (outcome === 'loss') {
      me.weeklyLosses += 1;
      me.allLosses += 1;
      me.weeklyRating = Math.max(800, me.weeklyRating + deltaLoss);
      me.allRating = Math.max(800, me.allRating + deltaLoss);
    }

    res.json({me});
  });

  // Add friend by invite code
  app.post('/api/leaderboard/friends', (req, res) => {
    const {clientId, name, inviteCode} = req.body ?? {};
    if (!clientId || typeof clientId !== 'string' || !inviteCode || typeof inviteCode !== 'string') {
      res.status(400).json({error: 'clientId and inviteCode are required'});
      return;
    }
    const me = getOrCreatePlayer(clientId, name);
    const normalized = inviteCode.trim().toUpperCase();
    const target = Array.from(players.values()).find(
      (p) => p.inviteCode.toUpperCase() === normalized || p.name.toLowerCase() === inviteCode.trim().toLowerCase()
    );
    if (!target) {
      res.status(404).json({error: 'No player found with that invite code or handle.'});
      return;
    }
    if (target.id === me.id) {
      res.status(400).json({error: 'That is your own invite code!'});
      return;
    }
    if (!me.friendCodes.includes(target.inviteCode)) {
      me.friendCodes.push(target.inviteCode);
    }
    res.json({added: {name: target.name, inviteCode: target.inviteCode}});
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`QuickTac server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
