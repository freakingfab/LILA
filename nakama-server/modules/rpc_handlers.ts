// RPC Handlers for Tic-Tac-Toe Game
// Handles game creation, moves, matchmaking, and leaderboard

import {
  GameState,
  initializeGameState,
  makeMove,
  getGameStatus,
  PLAYER_X,
  PLAYER_O
} from './game_logic';

// RPC: Create a new game room
function rpcCreateGame(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId, gameMode, timePerMove = 30 } = request;

  if (!userId) {
    throw Error('User ID required');
  }

  const roomId = nk.uuidv4();
  const timedMode = gameMode === 'timed';
  
  const gameState = initializeGameState(userId, roomId, timedMode, timePerMove);
  
  // Store game state in storage
  const key = `game:${roomId}`;
  const storageData = {
    roomId: gameState.roomId,
    gameState: JSON.stringify(gameState),
    createdAt: gameState.createdAt
  };

  try {
    nk.storageWrite([
      {
        collection: 'games',
        key: key,
        userId: '',
        value: JSON.stringify(storageData),
        permissionRead: 2,
        permissionWrite: 0
      }
    ]);

    logger.info(`Game created: ${roomId} by player ${userId}`);
    
    return JSON.stringify({
      success: true,
      roomId: roomId,
      gameMode: gameMode,
      message: 'Game room created successfully'
    });
  } catch (error) {
    logger.error(`Failed to create game: ${error}`);
    throw error;
  }
}

// RPC: Join an existing game room
function rpcJoinGame(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId, roomId } = request;

  if (!userId || !roomId) {
    throw Error('User ID and Room ID required');
  }

  try {
    const result = nk.storageRead([
      {
        collection: 'games',
        key: `game:${roomId}`,
        userId: ''
      }
    ]);

    if (result.length === 0) {
      throw Error('Game room not found');
    }

    const storageData = JSON.parse(result[0].value);
    const gameState: GameState = JSON.parse(storageData.gameState);

    if (gameState.playerO !== null) {
      throw Error('Game room is full');
    }

    if (gameState.gameStatus !== 'waiting') {
      throw Error('Game already in progress');
    }

    // Update game state
    gameState.playerO = userId;
    gameState.gameStatus = 'active';
    gameState.updatedAt = Date.now();

    // Update storage
    storageData.gameState = JSON.stringify(gameState);
    nk.storageWrite([
      {
        collection: 'games',
        key: `game:${roomId}`,
        userId: '',
        value: JSON.stringify(storageData),
        permissionRead: 2,
        permissionWrite: 0
      }
    ]);

    logger.info(`Player ${userId} joined game ${roomId}`);

    return JSON.stringify({
      success: true,
      roomId: roomId,
      gameState: gameState,
      message: 'Successfully joined game'
    });
  } catch (error) {
    logger.error(`Failed to join game: ${error}`);
    throw error;
  }
}

// RPC: Make a move in the game
function rpcMakeMove(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId, roomId, position } = request;

  if (!userId || !roomId || position === undefined) {
    throw Error('User ID, Room ID, and position required');
  }

  try {
    const result = nk.storageRead([
      {
        collection: 'games',
        key: `game:${roomId}`,
        userId: ''
      }
    ]);

    if (result.length === 0) {
      throw Error('Game room not found');
    }

    const storageData = JSON.parse(result[0].value);
    let gameState: GameState = JSON.parse(storageData.gameState);

    // Validate and apply move (server-authoritative)
    const moveResult = makeMove(gameState, userId, position);

    if (!moveResult.valid) {
      return JSON.stringify({
        success: false,
        error: moveResult.error,
        gameState: gameState
      });
    }

    gameState = moveResult.newState;

    // Update storage
    storageData.gameState = JSON.stringify(gameState);
    nk.storageWrite([
      {
        collection: 'games',
        key: `game:${roomId}`,
        userId: '',
        value: JSON.stringify(storageData),
        permissionRead: 2,
        permissionWrite: 0
      }
    ]);

    // If game is finished, update leaderboard
    if (gameState.gameStatus === 'finished') {
      updateLeaderboard(nk, logger, gameState);
    }

    logger.info(`Move made in game ${roomId}: player ${userId} at position ${position}`);

    return JSON.stringify({
      success: true,
      gameState: gameState,
      gameStatus: getGameStatus(gameState),
      message: 'Move validated and applied'
    });
  } catch (error) {
    logger.error(`Failed to make move: ${error}`);
    throw error;
  }
}

// RPC: Get game state
function rpcGetGameState(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { roomId } = request;

  if (!roomId) {
    throw Error('Room ID required');
  }

  try {
    const result = nk.storageRead([
      {
        collection: 'games',
        key: `game:${roomId}`,
        userId: ''
      }
    ]);

    if (result.length === 0) {
      throw Error('Game room not found');
    }

    const storageData = JSON.parse(result[0].value);
    const gameState: GameState = JSON.parse(storageData.gameState);

    return JSON.stringify({
      success: true,
      gameState: gameState,
      gameStatus: getGameStatus(gameState)
    });
  } catch (error) {
    logger.error(`Failed to get game state: ${error}`);
    throw error;
  }
}

// Helper function to update leaderboard
function updateLeaderboard(nk: nkruntime.Nakama, logger: nkruntime.Logger, gameState: GameState): void {
  try {
    const winnerPlayerId = gameState.winner === 1 ? gameState.playerX : gameState.winner === 2 ? gameState.playerO : null;
    const loserPlayerId = gameState.winner === 1 ? gameState.playerO : gameState.winner === 2 ? gameState.playerX : null;

    if (winnerPlayerId) {
      // Increment winner's win count and streak
      const leaderboardKey = `leaderboard:${winnerPlayerId}`;
      const leaderboardData = nk.storageRead([
        {
          collection: 'leaderboard',
          key: leaderboardKey,
          userId: ''
        }
      ]);

      let stats = {
        userId: winnerPlayerId,
        wins: 1,
        losses: 0,
        draws: 0,
        winStreak: 1,
        totalGames: 1
      };

      if (leaderboardData.length > 0) {
        stats = JSON.parse(leaderboardData[0].value);
        stats.wins++;
        stats.winStreak++;
        stats.totalGames++;
      }

      nk.storageWrite([
        {
          collection: 'leaderboard',
          key: leaderboardKey,
          userId: '',
          value: JSON.stringify(stats),
          permissionRead: 2,
          permissionWrite: 0
        }
      ]);

      logger.info(`Updated leaderboard for winner: ${winnerPlayerId}`);
    }

    if (loserPlayerId && gameState.winner !== 0) {
      // Increment loser's loss count, reset streak
      const leaderboardKey = `leaderboard:${loserPlayerId}`;
      const leaderboardData = nk.storageRead([
        {
          collection: 'leaderboard',
          key: leaderboardKey,
          userId: ''
        }
      ]);

      let stats = {
        userId: loserPlayerId,
        wins: 0,
        losses: 1,
        draws: 0,
        winStreak: 0,
        totalGames: 1
      };

      if (leaderboardData.length > 0) {
        stats = JSON.parse(leaderboardData[0].value);
        stats.losses++;
        stats.winStreak = 0;
        stats.totalGames++;
      }

      nk.storageWrite([
        {
          collection: 'leaderboard',
          key: leaderboardKey,
          userId: '',
          value: JSON.stringify(stats),
          permissionRead: 2,
          permissionWrite: 0
        }
      ]);
    }

    // Handle draws
    if (gameState.winner === 0) {
      [gameState.playerX, gameState.playerO].forEach(playerId => {
        if (playerId) {
          const leaderboardKey = `leaderboard:${playerId}`;
          const leaderboardData = nk.storageRead([
            {
              collection: 'leaderboard',
              key: leaderboardKey,
              userId: ''
            }
          ]);

          let stats = {
            userId: playerId,
            wins: 0,
            losses: 0,
            draws: 1,
            winStreak: 0,
            totalGames: 1
          };

          if (leaderboardData.length > 0) {
            stats = JSON.parse(leaderboardData[0].value);
            stats.draws++;
            stats.winStreak = 0;
            stats.totalGames++;
          }

          nk.storageWrite([
            {
              collection: 'leaderboard',
              key: leaderboardKey,
              userId: '',
              value: JSON.stringify(stats),
              permissionRead: 2,
              permissionWrite: 0
            }
          ]);
        }
      });
    }
  } catch (error) {
    logger.error(`Failed to update leaderboard: ${error}`);
  }
}

export {
  rpcCreateGame,
  rpcJoinGame,
  rpcMakeMove,
  rpcGetGameState
};
