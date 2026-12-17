export type Mark = 'X' | 'O';
export type CellValue = Mark | null;
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'ai' | '2p' | 'online' | 'tournament';
export type ScreenView = 'home' | 'game' | 'leaderboard' | 'tournament';

export type ThemeId = 'classic-light' | 'midnight-dark' | 'emerald-club' | 'sunset-amber';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  previewBg: string;
  previewX: string;
  previewO: string;
  xColorClass: string;
  oColorClass: string;
}

export interface GuestProfile {
  clientId: string;
  name: string;
  inviteCode: string;
  wins: number;
  draws: number;
  losses: number;
  rating: number;
  streak: number;
  bestStreak: number;
  soundEnabled: boolean;
  themeId: ThemeId;
}

export interface GameConfig {
  mode: GameMode;
  difficulty: Difficulty;
  humanMark: Mark;
  roomCode?: string;
  tournamentMatchId?: string;
  playerXName?: string;
  playerOName?: string;
  playerOIsAi?: boolean;
}

export interface RoomPlayer {
  clientId: string;
  name: string;
  mark: Mark;
}

export interface OnlineRoom {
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

export interface TournamentMatch {
  id: string;
  round: number; // 0 = quarterfinal/semifinal, etc.
  roundLabel: string;
  player1: string | null;
  player2: string | null;
  winner: string | null;
  isDrawRematchCount: number;
  nextMatchId: string | null;
  nextSlot: 'player1' | 'player2' | null;
}

export interface TournamentState {
  id: string;
  title: string;
  size: 4 | 8;
  players: string[];
  matches: TournamentMatch[];
  champion: string | null;
}

export interface LeaderboardRow {
  id: string;
  rank: number;
  name: string;
  inviteCode?: string;
  record: string;
  rating: number;
  isMe?: boolean;
}

export interface LeaderboardPayload {
  note: string;
  me: {
    id: string;
    name: string;
    inviteCode: string;
    rank: string;
    rating: number;
    record: string;
  };
  rows: LeaderboardRow[];
}
