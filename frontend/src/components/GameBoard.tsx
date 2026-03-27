// Game Board Component
// Displays the Tic-Tac-Toe board and handles player moves

import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { nakamaClient } from '../services/nakama';
import '../styles/GameBoard.css';

const PLAYER_X = 1;
const PLAYER_O = 2;
const EMPTY = 0;

interface GameBoardProps {
  onGameEnd?: (winner: string | null) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({ onGameEnd }) => {
  const { game, auth, setNotification, setError } = useGameStore();
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);

  const isPlayersTurn = () => {
    if (!game || !auth.userId) return false;
    if (game.currentPlayer === PLAYER_X) {
      return game.playerX === auth.userId;
    } else {
      return game.playerO === auth.userId;
    }
  };

  // Timer effect for timed mode
  useEffect(() => {
    if (!game || !game.timedMode) return;

    const interval = setInterval(() => {
      if (game.currentPlayer === PLAYER_X) {
        const elapsed = Date.now() - game.lastMoveTime;
        const remaining = Math.max(0, game.playerXTimeRemaining - elapsed);
        setTimer(Math.floor(remaining / 1000));

        if (remaining <= 0) {
          setError('Time expired! You lost.');
          onGameEnd?.('opponent');
        }
      } else {
        const elapsed = Date.now() - game.lastMoveTime;
        const remaining = Math.max(0, game.playerOTimeRemaining - elapsed);
        setTimer(Math.floor(remaining / 1000));

        if (remaining <= 0) {
          setError('Opponent time expired. You won!');
          onGameEnd?.('current');
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [game, onGameEnd, setError]);

  const handleCellClick = async (position: number) => {
    if (!game || !auth.userId || loading) return;

    // Check if position is already filled
    if (game.board[position] !== EMPTY) {
      setError('Position already occupied');
      return;
    }

    // Check if it's player's turn
    if (!isPlayersTurn()) {
      setError("It's not your turn");
      return;
    }

    setLoading(true);

    try {
      const result = await nakamaClient.makeMove(game.roomId, position);

      if (!result.success) {
        setError(result.error || 'Failed to make move');
        return;
      }

      const updatedGame = result.gameState;
      useGameStore.getState().setGame(updatedGame);

      if (result.gameStatus.isFinished) {
        setNotification(`Game finished! ${result.gameStatus.winner || 'Draw'}`);
        onGameEnd?.(result.gameStatus.winner);
      } else {
        setNotification('Move accepted');
      }
    } catch (error) {
      console.error('Error making move:', error);
      setError('Failed to make move. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!game) {
    return <div className="game-board-empty">No game in progress</div>;
  }

  const renderCell = (index: number) => {
    const cellValue = game.board[index];
    let cellContent = '';

    if (cellValue === PLAYER_X) {
      cellContent = 'X';
    } else if (cellValue === PLAYER_O) {
      cellContent = 'O';
    }

    return (
      <button
        key={index}
        className={`game-cell ${cellContent ? 'filled' : ''} ${
          cellValue === PLAYER_X ? 'player-x' : cellValue === PLAYER_O ? 'player-o' : ''
        }`}
        onClick={() => handleCellClick(index)}
        disabled={loading || game.gameStatus === 'finished' || !isPlayersTurn()}
      >
        {cellContent}
      </button>
    );
  };

  const currentPlayerName =
    game.currentPlayer === PLAYER_X ? game.playerX : game.playerO || 'Waiting...';
  const playerIsX = game.playerX === auth.userId;

  return (
    <div className="game-board-container">
      <div className="game-board-header">
        <h2>Tic-Tac-Toe Game</h2>
        <div className="game-info">
          <div className="player-info">
            <span className="player-x">
              {game.playerX} {playerIsX ? '(You)' : ''}
            </span>
            <span className="vs">vs</span>
            <span className="player-o">
              {game.playerO || 'Waiting...'} {!playerIsX ? '(You)' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="game-status">
        {game.gameStatus === 'finished' ? (
          <div className={`status-text ${game.winner ? 'finished' : 'draw'}`}>
            {game.winner === PLAYER_X
              ? `${game.playerX} wins!`
              : game.winner === PLAYER_O
              ? `${game.playerO} wins!`
              : 'Draw!'}
          </div>
        ) : (
          <div className={`status-text ${isPlayersTurn() ? 'active' : 'waiting'}`}>
            {isPlayersTurn() ? 'Your turn' : `${currentPlayerName}'s turn`}
          </div>
        )}

        {game.timedMode && (
          <div className="timer">
            {isPlayersTurn() ? (
              <>
                <span className="timer-label">Time remaining:</span>
                <span className={`timer-value ${timer !== null && timer <= 5 ? 'warning' : ''}`}>
                  {timer ?? '...'}s
                </span>
              </>
            ) : (
              <>
                <span className="timer-label">Opponent time:</span>
                <span className="timer-value">{timer ?? '...'}s</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="game-board">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => renderCell(index))}
      </div>

      <div className="game-history">
        <h3>Move History</h3>
        <ul>
          {game.moveHistory.map((move, idx) => (
            <li key={idx}>
              Move {idx + 1}: {move.player === PLAYER_X ? 'X' : 'O'} at position {move.position}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default GameBoard;
