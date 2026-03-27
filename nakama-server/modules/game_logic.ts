// Tic-Tac-Toe Game Logic Module
// Server-authoritative game state management

const BOARD_SIZE = 3;
const EMPTY = 0;
const PLAYER_X = 1;
const PLAYER_O = 2;
const WIN_PATTERNS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]              // diagonals
];

interface GameState {
  board: number[];
  currentPlayer: number;
  gameStatus: 'active' | 'finished' | 'waiting';
  winner: number | null;
  createdAt: number;
  updatedAt: number;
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

// Initialize new game state
function initializeGameState(playerX: string, roomId: string, timedMode: boolean = false, timePerMove: number = 30): GameState {
  const now = Date.now();
  return {
    board: Array(BOARD_SIZE * BOARD_SIZE).fill(EMPTY),
    currentPlayer: PLAYER_X,
    gameStatus: 'waiting',
    winner: null,
    createdAt: now,
    updatedAt: now,
    moveHistory: [],
    playerX: playerX,
    playerO: null,
    roomId: roomId,
    timedMode: timedMode,
    timePerMove: timePerMove,
    playerXTimeRemaining: timedMode ? timePerMove * 1000 : -1,
    playerOTimeRemaining: timedMode ? timePerMove * 1000 : -1,
    lastMoveTime: now
  };
}

// Validate and apply move
function makeMove(gameState: GameState, playerId: string, position: number): { valid: boolean; error?: string; newState?: GameState } {
  // Validation checks
  if (gameState.gameStatus !== 'active') {
    return { valid: false, error: 'Game is not active' };
  }

  if (position < 0 || position >= BOARD_SIZE * BOARD_SIZE) {
    return { valid: false, error: 'Invalid position' };
  }

  if (gameState.board[position] !== EMPTY) {
    return { valid: false, error: 'Position already occupied' };
  }

  // Determine which player is making the move
  let playerValue: number;
  if (playerId === gameState.playerX) {
    playerValue = PLAYER_X;
  } else if (playerId === gameState.playerO) {
    playerValue = PLAYER_O;
  } else {
    return { valid: false, error: 'Player not in this game' };
  }

  if (gameState.currentPlayer !== playerValue) {
    return { valid: false, error: 'Not your turn' };
  }

  // Check time if in timed mode
  if (gameState.timedMode) {
    const now = Date.now();
    const timeSinceLastMove = now - gameState.lastMoveTime;
    
    if (playerValue === PLAYER_X) {
      gameState.playerXTimeRemaining -= timeSinceLastMove;
      if (gameState.playerXTimeRemaining <= 0) {
        return { valid: false, error: 'Time expired for player X' };
      }
    } else {
      gameState.playerOTimeRemaining -= timeSinceLastMove;
      if (gameState.playerOTimeRemaining <= 0) {
        return { valid: false, error: 'Time expired for player O' };
      }
    }
  }

  // Apply move
  const newState = JSON.parse(JSON.stringify(gameState)) as GameState;
  newState.board[position] = playerValue;
  newState.lastMoveTime = Date.now();
  newState.updatedAt = Date.now();
  
  newState.moveHistory.push({
    position: position,
    player: playerValue,
    timestamp: newState.updatedAt
  });

  // Check for winner
  const winner = checkWinner(newState.board);
  if (winner !== null) {
    newState.gameStatus = 'finished';
    newState.winner = winner;
  } else if (newState.board.every(cell => cell !== EMPTY)) {
    // Check for draw
    newState.gameStatus = 'finished';
    newState.winner = 0; // 0 indicates draw
  } else {
    // Switch player
    newState.currentPlayer = playerValue === PLAYER_X ? PLAYER_O : PLAYER_X;
  }

  return { valid: true, newState };
}

// Check for winner
function checkWinner(board: number[]): number | null {
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern;
    if (board[a] !== EMPTY && board[a] === board[b] && board[b] === board[c]) {
      return board[a];
    }
  }
  return null;
}

// Check if board is full
function isBoardFull(board: number[]): boolean {
  return board.every(cell => cell !== EMPTY);
}

// Get game status
function getGameStatus(gameState: GameState): {
  status: string;
  winner: string | null;
  isFinished: boolean;
  currentPlayerTurn: string | null;
} {
  let currentPlayerTurn = null;
  if (gameState.gameStatus === 'active') {
    currentPlayerTurn = gameState.currentPlayer === PLAYER_X ? gameState.playerX : gameState.playerO;
  }

  let winner = null;
  if (gameState.winner === PLAYER_X) {
    winner = gameState.playerX;
  } else if (gameState.winner === PLAYER_O) {
    winner = gameState.playerO;
  } else if (gameState.winner === 0) {
    winner = 'draw';
  }

  return {
    status: gameState.gameStatus,
    winner: winner,
    isFinished: gameState.gameStatus === 'finished',
    currentPlayerTurn: currentPlayerTurn
  };
}

export {
  GameState,
  initializeGameState,
  makeMove,
  checkWinner,
  isBoardFull,
  getGameStatus,
  PLAYER_X,
  PLAYER_O,
  EMPTY
};
