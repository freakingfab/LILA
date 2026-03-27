// Matchmaking System
// Handles player pairing and automatic game creation

interface MatchmakingRequest {
  userId: string;
  gameMode: 'classic' | 'timed';
  timePerMove?: number;
}

interface MatchmakingPool {
  classicPlayers: string[];
  timedPlayers: Map<number, string[]>;
  createdAt: number;
}

// RPC: Queue for matchmaking
function rpcQueueForMatchmaking(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId, gameMode, timePerMove = 30 } = request;

  if (!userId || !gameMode) {
    throw Error('User ID and game mode required');
  }

  try {
    // Get or create matchmaking pool
    let poolData = nk.storageRead([
      {
        collection: 'matchmaking',
        key: `pool:${gameMode}:${timePerMove}`,
        userId: ''
      }
    ]);

    let pool: MatchmakingPool;
    
    if (poolData.length === 0) {
      pool = {
        classicPlayers: [],
        timedPlayers: new Map(),
        createdAt: Date.now()
      };
    } else {
      pool = JSON.parse(poolData[0].value);
    }

    // Add player to appropriate pool
    if (gameMode === 'classic') {
      if (!pool.classicPlayers.includes(userId)) {
        pool.classicPlayers.push(userId);
      }
    } else if (gameMode === 'timed') {
      if (!pool.timedPlayers[timePerMove]) {
        pool.timedPlayers[timePerMove] = [];
      }
      if (!pool.timedPlayers[timePerMove].includes(userId)) {
        pool.timedPlayers[timePerMove].push(userId);
      }
    }

    // Check if we can create a match
    let opponentId = null;
    if (gameMode === 'classic' && pool.classicPlayers.length >= 2) {
      opponentId = pool.classicPlayers.shift();
    } else if (gameMode === 'timed' && pool.timedPlayers[timePerMove] && pool.timedPlayers[timePerMove].length >= 2) {
      opponentId = pool.timedPlayers[timePerMove].shift();
    }

    // Save updated pool
    nk.storageWrite([
      {
        collection: 'matchmaking',
        key: `pool:${gameMode}:${timePerMove}`,
        userId: '',
        value: JSON.stringify(pool),
        permissionRead: 2,
        permissionWrite: 0
      }
    ]);

    if (opponentId) {
      // Create game room with both players
      const roomId = nk.uuidv4();
      const gameState = {
        roomId: roomId,
        playerX: userId,
        playerO: opponentId,
        board: Array(9).fill(0),
        currentPlayer: 1,
        gameStatus: 'active',
        winner: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        moveHistory: [],
        timedMode: gameMode === 'timed',
        timePerMove: timePerMove,
        playerXTimeRemaining: gameMode === 'timed' ? timePerMove * 1000 : -1,
        playerOTimeRemaining: gameMode === 'timed' ? timePerMove * 1000 : -1,
        lastMoveTime: Date.now()
      };

      const storageData = {
        roomId: roomId,
        gameState: JSON.stringify(gameState),
        createdAt: Date.now()
      };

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

      logger.info(`Match created: ${roomId} between ${userId} and ${opponentId}`);

      return JSON.stringify({
        success: true,
        matched: true,
        roomId: roomId,
        opponent: opponentId,
        gameMode: gameMode,
        message: 'Match found!'
      });
    } else {
      logger.info(`Player ${userId} queued for ${gameMode} matchmaking`);

      return JSON.stringify({
        success: true,
        matched: false,
        message: 'Queued for matchmaking, waiting for opponent...'
      });
    }
  } catch (error) {
    logger.error(`Matchmaking error: ${error}`);
    throw error;
  }
}

// RPC: Cancel matchmaking queue
function rpcCancelMatchmaking(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId, gameMode, timePerMove = 30 } = request;

  if (!userId || !gameMode) {
    throw Error('User ID and game mode required');
  }

  try {
    const poolData = nk.storageRead([
      {
        collection: 'matchmaking',
        key: `pool:${gameMode}:${timePerMove}`,
        userId: ''
      }
    ]);

    if (poolData.length > 0) {
      let pool = JSON.parse(poolData[0].value);

      if (gameMode === 'classic') {
        pool.classicPlayers = pool.classicPlayers.filter((id: string) => id !== userId);
      } else if (gameMode === 'timed' && pool.timedPlayers[timePerMove]) {
        pool.timedPlayers[timePerMove] = pool.timedPlayers[timePerMove].filter((id: string) => id !== userId);
      }

      nk.storageWrite([
        {
          collection: 'matchmaking',
          key: `pool:${gameMode}:${timePerMove}`,
          userId: '',
          value: JSON.stringify(pool),
          permissionRead: 2,
          permissionWrite: 0
        }
      ]);

      logger.info(`Player ${userId} cancelled matchmaking queue`);
    }

    return JSON.stringify({
      success: true,
      message: 'Cancelled matchmaking'
    });
  } catch (error) {
    logger.error(`Failed to cancel matchmaking: ${error}`);
    throw error;
  }
}

// RPC: Get available games to join
function rpcGetAvailableGames(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  try {
    const gameList = nk.storageRead([
      {
        collection: 'games',
        key: undefined,
        userId: ''
      }
    ]);

    const availableGames = gameList
      .map(item => {
        const data = JSON.parse(item.value);
        const gameState = JSON.parse(data.gameState);
        return {
          roomId: gameState.roomId,
          createdBy: gameState.playerX,
          gameMode: gameState.timedMode ? 'timed' : 'classic',
          timePerMove: gameState.timedMode ? gameState.timePerMove : null,
          status: gameState.gameStatus,
          players: [gameState.playerX, gameState.playerO].filter(p => p !== null),
          playersCount: gameState.playerO ? 2 : 1
        };
      })
      .filter(game => game.status === 'waiting' && game.playersCount === 1);

    return JSON.stringify({
      success: true,
      games: availableGames,
      count: availableGames.length
    });
  } catch (error) {
    logger.error(`Failed to get available games: ${error}`);
    throw error;
  }
}

export {
  rpcQueueForMatchmaking,
  rpcCancelMatchmaking,
  rpcGetAvailableGames,
  MatchmakingRequest,
  MatchmakingPool
};
