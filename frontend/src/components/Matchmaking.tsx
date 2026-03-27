// Matchmaking Component
// Handles game mode selection and matchmaking queue

import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { nakamaClient } from '../services/nakama';
import '../styles/Matchmaking.css';

interface MatchmakingProps {
  onGameFound?: (roomId: string) => void;
}

export const Matchmaking: React.FC<MatchmakingProps> = ({ onGameFound }) => {
  const { auth, matchmaking, setMatchmaking, setNotification, setError, setGame } = useGameStore();
  const [gameMode, setGameMode] = useState<'classic' | 'timed'>('classic');
  const [timePerMove, setTimePerMove] = useState(30);
  const [loading, setLoading] = useState(false);
  const [availableGames, setAvailableGames] = useState<any[]>([]);

  // Polling for available games
  useEffect(() => {
    const pollGames = async () => {
      try {
        const result = await nakamaClient.getAvailableGames();
        if (result.success) {
          setAvailableGames(result.games);
        }
      } catch (error) {
        console.error('Error fetching available games:', error);
      }
    };

    const interval = setInterval(pollGames, 2000);
    return () => clearInterval(interval);
  }, []);

  // Polling for matchmaking result
  useEffect(() => {
    if (!matchmaking.isQueued || matchmaking.matchFound) return;

    const pollMatchmaking = async () => {
      try {
        const result = await nakamaClient.queueForMatchmaking(gameMode, timePerMove);
        
        if (result.matched && result.roomId) {
          setMatchmaking({
            matchFound: true,
            opponent: result.opponent,
          });

          // Fetch game state
          const gameState = await nakamaClient.getGameState(result.roomId);
          setGame(gameState.gameState);
          onGameFound?.(result.roomId);
          setNotification('Match found! Starting game...');
        }
      } catch (error) {
        console.error('Error during matchmaking:', error);
      }
    };

    const interval = setInterval(pollMatchmaking, 1000);
    return () => clearInterval(interval);
  }, [matchmaking.isQueued, matchmaking.matchFound, gameMode, timePerMove, onGameFound, setMatchmaking, setGame, setNotification]);

  const handleQueueForMatchmaking = async () => {
    if (!auth.userId) {
      setError('Please log in first');
      return;
    }

    setLoading(true);
    try {
      const result = await nakamaClient.queueForMatchmaking(gameMode, timePerMove);

      if (result.matched && result.roomId) {
        // Instant match found
        setMatchmaking({
          isQueued: true,
          gameMode,
          matchFound: true,
          opponent: result.opponent,
        });

        const gameState = await nakamaClient.getGameState(result.roomId);
        setGame(gameState.gameState);
        onGameFound?.(result.roomId);
        setNotification('Match found! Starting game...');
      } else {
        // Waiting for match
        setMatchmaking({
          isQueued: true,
          gameMode,
          matchFound: false,
          opponent: null,
        });
        setNotification('Queued for matchmaking. Waiting for opponent...');
      }
    } catch (error) {
      console.error('Error queuing for matchmaking:', error);
      setError('Failed to queue for matchmaking');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelMatchmaking = async () => {
    setLoading(true);
    try {
      await nakamaClient.cancelMatchmaking(gameMode, timePerMove);
      setMatchmaking({
        isQueued: false,
        gameMode: null,
        matchFound: false,
        opponent: null,
      });
      setNotification('Cancelled matchmaking');
    } catch (error) {
      console.error('Error cancelling matchmaking:', error);
      setError('Failed to cancel matchmaking');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinAvailableGame = async (roomId: string) => {
    setLoading(true);
    try {
      const result = await nakamaClient.joinGame(roomId);
      
      if (result.success) {
        setGame(result.gameState);
        onGameFound?.(roomId);
        setNotification('Joined game successfully!');
      } else {
        setError(result.error || 'Failed to join game');
      }
    } catch (error) {
      console.error('Error joining game:', error);
      setError('Failed to join game');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGame = async () => {
    if (!auth.userId) {
      setError('Please log in first');
      return;
    }

    setLoading(true);
    try {
      const result = await nakamaClient.createGame(gameMode, timePerMove);

      if (result.success) {
        setNotification('Game created! Waiting for opponent...');
        // Fetch game state after creating
        const gameState = await nakamaClient.getGameState(result.roomId);
        setGame(gameState.gameState);
        setMatchmaking({
          isQueued: true,
          gameMode,
          matchFound: false,
          opponent: null,
        });
      } else {
        setError('Failed to create game');
      }
    } catch (error) {
      console.error('Error creating game:', error);
      setError('Failed to create game');
    } finally {
      setLoading(false);
    }
  };

  if (matchmaking.isQueued && matchmaking.matchFound) {
    return (
      <div className="matchmaking-container">
        <div className="match-found">
          <h2>Match Found! 🎮</h2>
          <p>Opponent: {matchmaking.opponent}</p>
          <p>Starting game...</p>
        </div>
      </div>
    );
  }

  if (matchmaking.isQueued) {
    return (
      <div className="matchmaking-container">
        <div className="queued-status">
          <h2>Searching for Opponent...</h2>
          <div className="spinner"></div>
          <p>Game Mode: {matchmaking.gameMode === 'timed' ? `Timed (${timePerMove}s per move)` : 'Classic'}</p>
          <button
            className="btn btn-secondary"
            onClick={handleCancelMatchmaking}
            disabled={loading}
          >
            Cancel Queue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="matchmaking-container">
      <div className="matchmaking-section">
        <h2>Play Tic-Tac-Toe</h2>

        {/* Game Mode Selection */}
        <div className="game-mode-selector">
          <h3>Select Game Mode</h3>
          <div className="mode-options">
            <label className={`mode-option ${gameMode === 'classic' ? 'active' : ''}`}>
              <input
                type="radio"
                value="classic"
                checked={gameMode === 'classic'}
                onChange={(e) => setGameMode(e.target.value as 'classic' | 'timed')}
                disabled={loading}
              />
              <span className="mode-name">Classic</span>
              <span className="mode-description">No time limit</span>
            </label>

            <label className={`mode-option ${gameMode === 'timed' ? 'active' : ''}`}>
              <input
                type="radio"
                value="timed"
                checked={gameMode === 'timed'}
                onChange={(e) => setGameMode(e.target.value as 'classic' | 'timed')}
                disabled={loading}
              />
              <span className="mode-name">Timed</span>
              <span className="mode-description">
                {timePerMove}s per move
              </span>
            </label>
          </div>

          {gameMode === 'timed' && (
            <div className="time-selector">
              <label>
                Time per move:
                <select
                  value={timePerMove}
                  onChange={(e) => setTimePerMove(parseInt(e.target.value))}
                  disabled={loading}
                >
                  <option value={15}>15 seconds</option>
                  <option value={30}>30 seconds</option>
                  <option value={60}>60 seconds</option>
                  <option value={120}>2 minutes</option>
                </select>
              </label>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button
            className="btn btn-primary"
            onClick={handleQueueForMatchmaking}
            disabled={loading}
          >
            {loading ? 'Processing...' : 'Find Match (Matchmaking)'}
          </button>

          <button
            className="btn btn-secondary"
            onClick={handleCreateGame}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Game Room'}
          </button>
        </div>

        {/* Available Games */}
        {availableGames.length > 0 && (
          <div className="available-games">
            <h3>Available Games to Join</h3>
            <div className="games-list">
              {availableGames.map((game) => (
                <div key={game.roomId} className="game-card">
                  <div className="game-card-info">
                    <p className="creator">Created by: {game.createdBy}</p>
                    <p className="mode">
                      Mode: {game.gameMode === 'timed' ? `Timed (${game.timePerMove}s)` : 'Classic'}
                    </p>
                  </div>
                  <button
                    className="btn btn-small"
                    onClick={() => handleJoinAvailableGame(game.roomId)}
                    disabled={loading}
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Matchmaking;
