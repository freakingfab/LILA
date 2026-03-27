// Main Nakama Module Initialization
// Registers all RPC handlers and sets up the game server

import {
  rpcCreateGame,
  rpcJoinGame,
  rpcMakeMove,
  rpcGetGameState
} from './rpc_handlers';

import {
  rpcQueueForMatchmaking,
  rpcCancelMatchmaking,
  rpcGetAvailableGames
} from './matchmaking';

import {
  rpcGetPlayerStats,
  rpcGetLeaderboard,
  rpcGetPlayerRank,
  rpcGetLeaderboardByMode
} from './leaderboard';

// Initialize the Nakama module
function InitModule(ctx: nkruntime.Context, logger: nkruntime.Logger, nk: nkruntime.Nakama, initializer: nkruntime.Initializer): void {
  logger.info('Initializing Tic-Tac-Toe Game Server...');

  // Register game RPC handlers
  initializer.registerRpc('create_game', rpcCreateGame);
  initializer.registerRpc('join_game', rpcJoinGame);
  initializer.registerRpc('make_move', rpcMakeMove);
  initializer.registerRpc('get_game_state', rpcGetGameState);

  // Register matchmaking RPC handlers
  initializer.registerRpc('queue_matchmaking', rpcQueueForMatchmaking);
  initializer.registerRpc('cancel_matchmaking', rpcCancelMatchmaking);
  initializer.registerRpc('get_available_games', rpcGetAvailableGames);

  // Register leaderboard RPC handlers
  initializer.registerRpc('get_player_stats', rpcGetPlayerStats);
  initializer.registerRpc('get_leaderboard', rpcGetLeaderboard);
  initializer.registerRpc('get_player_rank', rpcGetPlayerRank);
  initializer.registerRpc('get_leaderboard_by_mode', rpcGetLeaderboardByMode);

  logger.info('✓ Game RPC handlers registered');
  logger.info('✓ Matchmaking RPC handlers registered');
  logger.info('✓ Leaderboard RPC handlers registered');
  logger.info('Tic-Tac-Toe Game Server ready!');
}

// Export initialization function
export const InitModule_ENDPOINT = InitModule;
