// Leaderboard System
// Tracks player statistics and ranking

interface PlayerStats {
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

// RPC: Get player statistics
function rpcGetPlayerStats(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId } = request;

  if (!userId) {
    throw Error('User ID required');
  }

  try {
    const leaderboardData = nk.storageRead([
      {
        collection: 'leaderboard',
        key: `leaderboard:${userId}`,
        userId: ''
      }
    ]);

    let stats: any = {
      userId: userId,
      wins: 0,
      losses: 0,
      draws: 0,
      winStreak: 0,
      totalGames: 0,
      winRate: 0,
      rank: 0,
      lastGameTime: 0
    };

    if (leaderboardData.length > 0) {
      stats = JSON.parse(leaderboardData[0].value);
      stats.winRate = stats.totalGames > 0 ? (stats.wins / stats.totalGames) * 100 : 0;
    }

    // Get user account info
    try {
      const userAccount = nk.accountGetId(userId);
      stats.username = userAccount.user.username;
    } catch (e) {
      stats.username = 'Unknown';
    }

    return JSON.stringify({
      success: true,
      stats: stats
    });
  } catch (error) {
    logger.error(`Failed to get player stats: ${error}`);
    throw error;
  }
}

// RPC: Get global leaderboard (top N players)
function rpcGetLeaderboard(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { limit = 50, offset = 0 } = request;

  if (limit > 100 || limit < 1) {
    throw Error('Limit must be between 1 and 100');
  }

  try {
    const allStats = nk.storageRead([
      {
        collection: 'leaderboard',
        key: undefined,
        userId: ''
      }
    ]);

    let leaderboard: PlayerStats[] = allStats
      .map(item => {
        const stats = JSON.parse(item.value);
        stats.winRate = stats.totalGames > 0 ? (stats.wins / stats.totalGames) * 100 : 0;
        return stats;
      })
      .filter((stats: any) => stats.totalGames > 0)
      .sort((a: any, b: any) => {
        // Sort by wins first, then by win rate, then by win streak
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (b.winRate !== a.winRate) return b.winRate - a.winRate;
        return b.winStreak - a.winStreak;
      });

    // Add rank
    leaderboard = leaderboard.map((stats, index) => ({
      ...stats,
      rank: index + 1
    }));

    const paginatedLeaderboard = leaderboard.slice(offset, offset + limit);

    return JSON.stringify({
      success: true,
      leaderboard: paginatedLeaderboard,
      total: leaderboard.length,
      offset: offset,
      limit: limit
    });
  } catch (error) {
    logger.error(`Failed to get leaderboard: ${error}`);
    throw error;
  }
}

// RPC: Get player rank
function rpcGetPlayerRank(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { userId } = request;

  if (!userId) {
    throw Error('User ID required');
  }

  try {
    const allStats = nk.storageRead([
      {
        collection: 'leaderboard',
        key: undefined,
        userId: ''
      }
    ]);

    let leaderboard = allStats
      .map(item => JSON.parse(item.value))
      .filter((stats: any) => stats.totalGames > 0)
      .sort((a: any, b: any) => {
        if (b.wins !== a.wins) return b.wins - a.wins;
        return b.winRate - a.winRate;
      });

    const playerRank = leaderboard.findIndex((stats: any) => stats.userId === userId) + 1;

    const playerStats = leaderboard.find((stats: any) => stats.userId === userId);

    if (!playerStats) {
      return JSON.stringify({
        success: false,
        error: 'Player not found on leaderboard'
      });
    }

    playerStats.winRate = (playerStats.wins / playerStats.totalGames) * 100;
    playerStats.rank = playerRank;

    return JSON.stringify({
      success: true,
      rank: playerRank,
      stats: playerStats,
      totalPlayers: leaderboard.length
    });
  } catch (error) {
    logger.error(`Failed to get player rank: ${error}`);
    throw error;
  }
}

// RPC: Get leaderboard by game mode
function rpcGetLeaderboardByMode(context: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, payload: string): string {
  const request = JSON.parse(payload);
  const { gameMode = 'classic', limit = 50, offset = 0 } = request;

  if (limit > 100 || limit < 1) {
    throw Error('Limit must be between 1 and 100');
  }

  try {
    const allStats = nk.storageRead([
      {
        collection: 'leaderboard',
        key: undefined,
        userId: ''
      }
    ]);

    let leaderboard = allStats
      .map(item => JSON.parse(item.value))
      .filter((stats: any) => stats.totalGames > 0)
      .sort((a: any, b: any) => {
        if (b.wins !== a.wins) return b.wins - a.wins;
        if (b.winRate !== a.winRate) return b.winRate - a.winRate;
        return b.winStreak - a.winStreak;
      });

    leaderboard = leaderboard.map((stats, index) => ({
      ...stats,
      rank: index + 1,
      winRate: (stats.wins / stats.totalGames) * 100
    }));

    const paginatedLeaderboard = leaderboard.slice(offset, offset + limit);

    return JSON.stringify({
      success: true,
      leaderboard: paginatedLeaderboard,
      gameMode: gameMode,
      total: leaderboard.length,
      offset: offset,
      limit: limit
    });
  } catch (error) {
    logger.error(`Failed to get leaderboard by mode: ${error}`);
    throw error;
  }
}

export {
  rpcGetPlayerStats,
  rpcGetLeaderboard,
  rpcGetPlayerRank,
  rpcGetLeaderboardByMode,
  PlayerStats
};
