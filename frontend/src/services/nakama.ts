// Nakama API Client Service
// Handles all communication with the Nakama backend

import axios, { AxiosInstance } from 'axios';

interface NakamaConfig {
  host: string;
  port: number;
  useSSL: boolean;
  serverKey: string;
}

class NakamaClient {
  private api: AxiosInstance;
  private sessionToken: string | null = null;
  private userId: string | null = null;

  constructor(config: NakamaConfig) {
    const protocol = config.useSSL ? 'https' : 'http';
    const baseURL = `${protocol}://${config.host}:${config.port}`;

    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      }
    });
  }

  // Authentication
  async authenticate(username: string, password: string): Promise<any> {
    try {
      const response = await this.api.post('/v2/account/authenticate/email', {
        email: username,
        password: password,
        create: true
      });

      this.sessionToken = response.data.token;
      this.userId = response.data.user_id;
      this.setAuthHeader();

      return {
        success: true,
        userId: this.userId,
        token: this.sessionToken,
        user: response.data
      };
    } catch (error) {
      console.error('Authentication failed:', error);
      throw error;
    }
  }

  // Set session token in headers
  private setAuthHeader(): void {
    if (this.sessionToken) {
      this.api.defaults.headers.common['Authorization'] = `Bearer ${this.sessionToken}`;
    }
  }

  // Game RPC calls
  async createGame(gameMode: 'classic' | 'timed', timePerMove: number = 30): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/create_game', {
        userId: this.userId,
        gameMode,
        timePerMove
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to create game:', error);
      throw error;
    }
  }

  async joinGame(roomId: string): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/join_game', {
        userId: this.userId,
        roomId
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to join game:', error);
      throw error;
    }
  }

  async makeMove(roomId: string, position: number): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/make_move', {
        userId: this.userId,
        roomId,
        position
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to make move:', error);
      throw error;
    }
  }

  async getGameState(roomId: string): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/get_game_state', {
        roomId
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to get game state:', error);
      throw error;
    }
  }

  // Matchmaking RPC calls
  async queueForMatchmaking(gameMode: 'classic' | 'timed', timePerMove: number = 30): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/queue_matchmaking', {
        userId: this.userId,
        gameMode,
        timePerMove
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to queue for matchmaking:', error);
      throw error;
    }
  }

  async cancelMatchmaking(gameMode: 'classic' | 'timed', timePerMove: number = 30): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/cancel_matchmaking', {
        userId: this.userId,
        gameMode,
        timePerMove
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to cancel matchmaking:', error);
      throw error;
    }
  }

  async getAvailableGames(): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/get_available_games', {});
      return response.data.payload;
    } catch (error) {
      console.error('Failed to get available games:', error);
      throw error;
    }
  }

  // Leaderboard RPC calls
  async getPlayerStats(userId?: string): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/get_player_stats', {
        userId: userId || this.userId
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to get player stats:', error);
      throw error;
    }
  }

  async getLeaderboard(limit: number = 50, offset: number = 0): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/get_leaderboard', {
        limit,
        offset
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to get leaderboard:', error);
      throw error;
    }
  }

  async getPlayerRank(userId?: string): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/get_player_rank', {
        userId: userId || this.userId
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to get player rank:', error);
      throw error;
    }
  }

  async getLeaderboardByMode(gameMode: string, limit: number = 50, offset: number = 0): Promise<any> {
    try {
      const response = await this.api.post('/v2/rpc/get_leaderboard_by_mode', {
        gameMode,
        limit,
        offset
      });
      return response.data.payload;
    } catch (error) {
      console.error('Failed to get leaderboard by mode:', error);
      throw error;
    }
  }

  // Utility methods
  setSessionToken(token: string): void {
    this.sessionToken = token;
    this.setAuthHeader();
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  getSessionToken(): string | null {
    return this.sessionToken;
  }

  getUserId(): string | null {
    return this.userId;
  }

  isAuthenticated(): boolean {
    return this.sessionToken !== null && this.userId !== null;
  }
}

// Export singleton instance
export const nakamaClient = new NakamaClient({
  host: 'localhost',
  port: 7350,
  useSSL: false,
  serverKey: 'defaultkey'
});

export default NakamaClient;
