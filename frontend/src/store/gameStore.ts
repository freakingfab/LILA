// Zustand Game State Store
// Centralized state management for the Tic-Tac-Toe game

import { create } from 'zustand';

export interface GameState {
  board: number[];
  currentPlayer: number;
  gameStatus: 'active' | 'finished' | 'waiting';
  winner: number | null;
  moveHistory: Array<{ position: number; player: number; timestamp: number }>;
  playerX: string;
  playerO: string | null;
  roomId: string;
  timedMode: boolean;
  timePerMove: number;
  playerXTimeRemaining: number;
  playerOTimeRemaining: number;
  lastMoveTime: number;
}

export interface AuthState {
  userId: string | null;
  username: string | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface MatchmakingState {
  isQueued: boolean;
  gameMode: 'classic' | 'timed' | null;
  matchFound: boolean;
  opponent: string | null;
}

export interface LeaderboardStats {
  userId: string;
  username: string;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  totalGames: number;
  winRate: number;
  rank: number;
  lastGameTime: number;
}

interface GameStore {
  // Game state
  game: GameState | null;
  setGame: (game: GameState) => void;
  updateGame: (game: Partial<GameState>) => void;
  resetGame: () => void;

  // Auth state
  auth: AuthState;
  setAuth: (auth: Partial<AuthState>) => void;
  logout: () => void;

  // Matchmaking state
  matchmaking: MatchmakingState;
  setMatchmaking: (matchmaking: Partial<MatchmakingState>) => void;
  resetMatchmaking: () => void;

  // Leaderboard
  leaderboard: LeaderboardStats[];
  playerStats: LeaderboardStats | null;
  setLeaderboard: (leaderboard: LeaderboardStats[]) => void;
  setPlayerStats: (stats: LeaderboardStats) => void;

  // UI state
  showGameBoard: boolean;
  showLeaderboard: boolean;
  showMatchmaking: boolean;
  setShowGameBoard: (show: boolean) => void;
  setShowLeaderboard: (show: boolean) => void;
  setShowMatchmaking: (show: boolean) => void;

  // Errors and notifications
  error: string | null;
  notification: string | null;
  setError: (error: string | null) => void;
  setNotification: (notification: string | null) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  // Game state
  game: null,
  setGame: (game) => set({ game }),
  updateGame: (updates) =>
    set((state) => ({
      game: state.game ? { ...state.game, ...updates } : null,
    })),
  resetGame: () => set({ game: null }),

  // Auth state
  auth: {
    userId: null,
    username: null,
    token: null,
    isAuthenticated: false,
  },
  setAuth: (authUpdates) =>
    set((state) => ({
      auth: { ...state.auth, ...authUpdates },
    })),
  logout: () =>
    set({
      auth: {
        userId: null,
        username: null,
        token: null,
        isAuthenticated: false,
      },
      game: null,
      matchmaking: {
        isQueued: false,
        gameMode: null,
        matchFound: false,
        opponent: null,
      },
    }),

  // Matchmaking state
  matchmaking: {
    isQueued: false,
    gameMode: null,
    matchFound: false,
    opponent: null,
  },
  setMatchmaking: (matchmakingUpdates) =>
    set((state) => ({
      matchmaking: { ...state.matchmaking, ...matchmakingUpdates },
    })),
  resetMatchmaking: () =>
    set({
      matchmaking: {
        isQueued: false,
        gameMode: null,
        matchFound: false,
        opponent: null,
      },
    }),

  // Leaderboard
  leaderboard: [],
  playerStats: null,
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setPlayerStats: (playerStats) => set({ playerStats }),

  // UI state
  showGameBoard: false,
  showLeaderboard: false,
  showMatchmaking: false,
  setShowGameBoard: (showGameBoard) => set({ showGameBoard }),
  setShowLeaderboard: (showLeaderboard) => set({ showLeaderboard }),
  setShowMatchmaking: (showMatchmaking) => set({ showMatchmaking }),

  // Errors and notifications
  error: null,
  notification: null,
  setError: (error) => set({ error }),
  setNotification: (notification) => set({ notification }),
}));

export default useGameStore;
