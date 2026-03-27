# 📡 API Reference - Tic-Tac-Toe Game

Complete API documentation for all Nakama RPC endpoints.

## Base Information

- **Base URL**: `http://localhost:7350`
- **WebSocket URL**: `ws://localhost:7351`
- **Content-Type**: `application/json`
- **Authentication**: Session token in `Authorization` header

## Authentication Endpoints

### Register / Login
**Endpoint**: `POST /v2/account/authenticate/email`

**Request**:
```json
{
  "email": "user@example.com",
  "password": "secure_password",
  "create": true
}
```

**Response** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "user": {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "username": "user@example.com",
    "display_name": "User",
    "avatar_url": "",
    "lang_tag": "en",
    "location": "",
    "timezone": "",
    "metadata": {},
    "email": "user@example.com",
    "facebook_id": "",
    "google_id": "",
    "gamecenter_id": "",
    "steam_id": "",
    "custom_id": "",
    "created_at": 1703001234567,
    "updated_at": 1703001234567,
    "online": true,
    "verified": true
  }
}
```

**Errors**:
- `400`: Invalid email/password format
- `401`: Invalid credentials
- `500`: Server error

---

## Game RPC Endpoints

### Create Game
**Endpoint**: `POST /v2/rpc/create_game`

Creates a new game room waiting for an opponent.

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "gameMode": "classic",
  "timePerMove": 30
}
```

**Parameters**:
- `userId` (required): Player's user ID
- `gameMode` (required): `"classic"` or `"timed"`
- `timePerMove` (optional): Time limit per move in seconds (15, 30, 60, 120). Default: 30

**Response** (200 OK):
```json
{
  "success": true,
  "roomId": "room-uuid-12345",
  "gameMode": "classic",
  "message": "Game room created successfully"
}
```

**Errors**:
- `400`: Missing required parameters
- `401`: User not authenticated

---

### Join Game
**Endpoint**: `POST /v2/rpc/join_game`

Join an existing game room as the second player.

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "roomId": "room-uuid-12345"
}
```

**Parameters**:
- `userId` (required): Joining player's user ID
- `roomId` (required): Room ID to join

**Response** (200 OK):
```json
{
  "success": true,
  "roomId": "room-uuid-12345",
  "gameState": {
    "board": [0, 0, 0, 0, 0, 0, 0, 0, 0],
    "currentPlayer": 1,
    "gameStatus": "active",
    "winner": null,
    "createdAt": 1703001234567,
    "updatedAt": 1703001234567,
    "moveHistory": [],
    "playerX": "user-id-1",
    "playerO": "user-id-2",
    "roomId": "room-uuid-12345",
    "timedMode": false,
    "timePerMove": 30,
    "playerXTimeRemaining": -1,
    "playerOTimeRemaining": -1,
    "lastMoveTime": 1703001234567
  },
  "message": "Successfully joined game"
}
```

**Errors**:
- `400`: Invalid room ID
- `400`: Room full (already has 2 players)
- `400`: Game already started
- `404`: Room not found

---

### Make Move
**Endpoint**: `POST /v2/rpc/make_move`

Make a move in the game (server-validated).

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "roomId": "room-uuid-12345",
  "position": 4
}
```

**Parameters**:
- `userId` (required): Player making the move
- `roomId` (required): Room ID
- `position` (required): Board position (0-8):
  ```
  0 | 1 | 2
  ---------
  3 | 4 | 5
  ---------
  6 | 7 | 8
  ```

**Response** (200 OK):
```json
{
  "success": true,
  "gameState": {
    "board": [0, 0, 0, 0, 1, 0, 0, 0, 0],
    "currentPlayer": 2,
    "gameStatus": "active",
    "winner": null,
    "moveHistory": [
      {
        "position": 4,
        "player": 1,
        "timestamp": 1703001235000
      }
    ],
    "playerX": "user-id-1",
    "playerO": "user-id-2",
    "roomId": "room-uuid-12345"
  },
  "gameStatus": {
    "status": "active",
    "winner": null,
    "isFinished": false,
    "currentPlayerTurn": "user-id-2"
  },
  "message": "Move validated and applied"
}
```

**Error Responses**:
```json
{
  "success": false,
  "error": "Position already occupied",
  "gameState": {...}
}
```

**Possible Errors**:
- `400`: Invalid position
- `400`: Position already occupied
- `400`: Not your turn
- `400`: Time expired (timed mode)
- `400`: Game not active
- `404`: Game not found

---

### Get Game State
**Endpoint**: `POST /v2/rpc/get_game_state`

Retrieve current game state.

**Request**:
```json
{
  "roomId": "room-uuid-12345"
}
```

**Parameters**:
- `roomId` (required): Game room ID

**Response** (200 OK):
```json
{
  "success": true,
  "gameState": {
    "board": [1, 2, 0, 0, 1, 0, 0, 0, 0],
    "currentPlayer": 2,
    "gameStatus": "active",
    "winner": null,
    "moveHistory": [...],
    "playerX": "user-id-1",
    "playerO": "user-id-2",
    "roomId": "room-uuid-12345",
    "timedMode": true,
    "timePerMove": 30,
    "playerXTimeRemaining": 28500,
    "playerOTimeRemaining": 30000,
    "lastMoveTime": 1703001235000
  },
  "gameStatus": {
    "status": "active",
    "winner": null,
    "isFinished": false,
    "currentPlayerTurn": "user-id-2"
  }
}
```

**Errors**:
- `404`: Game room not found

---

## Matchmaking RPC Endpoints

### Queue for Matchmaking
**Endpoint**: `POST /v2/rpc/queue_matchmaking`

Join the matchmaking queue to find an opponent automatically.

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "gameMode": "timed",
  "timePerMove": 60
}
```

**Parameters**:
- `userId` (required): Player's user ID
- `gameMode` (required): `"classic"` or `"timed"`
- `timePerMove` (optional): Time per move in seconds. Default: 30

**Response - Instant Match** (200 OK):
```json
{
  "success": true,
  "matched": true,
  "roomId": "room-uuid-98765",
  "opponent": "opponent-user-id",
  "gameMode": "timed",
  "message": "Match found!"
}
```

**Response - Queued** (200 OK):
```json
{
  "success": true,
  "matched": false,
  "message": "Queued for matchmaking, waiting for opponent..."
}
```

**Notes**:
- Poll this endpoint every 1-2 seconds to check for match
- When `matched: true`, use the `roomId` to get game state

---

### Cancel Matchmaking
**Endpoint**: `POST /v2/rpc/cancel_matchmaking`

Remove player from matchmaking queue.

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "gameMode": "timed",
  "timePerMove": 60
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "message": "Cancelled matchmaking"
}
```

---

### Get Available Games
**Endpoint**: `POST /v2/rpc/get_available_games`

List all game rooms waiting for a second player.

**Request**:
```json
{}
```

**Response** (200 OK):
```json
{
  "success": true,
  "games": [
    {
      "roomId": "room-uuid-11111",
      "createdBy": "user-id-1",
      "gameMode": "classic",
      "timePerMove": null,
      "status": "waiting",
      "players": ["user-id-1"],
      "playersCount": 1
    },
    {
      "roomId": "room-uuid-22222",
      "createdBy": "user-id-3",
      "gameMode": "timed",
      "timePerMove": 30,
      "status": "waiting",
      "players": ["user-id-3"],
      "playersCount": 1
    }
  ],
  "count": 2
}
```

---

## Leaderboard RPC Endpoints

### Get Player Statistics
**Endpoint**: `POST /v2/rpc/get_player_stats`

Get detailed statistics for a specific player.

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "stats": {
    "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "username": "john_doe",
    "wins": 15,
    "losses": 3,
    "draws": 2,
    "winStreak": 5,
    "totalGames": 20,
    "winRate": 75.0,
    "rank": 0,
    "lastGameTime": 1703001234567
  }
}
```

**Response - New Player** (200 OK):
```json
{
  "success": true,
  "stats": {
    "userId": "new-user-id",
    "username": "new_player",
    "wins": 0,
    "losses": 0,
    "draws": 0,
    "winStreak": 0,
    "totalGames": 0,
    "winRate": 0,
    "rank": 0,
    "lastGameTime": 0
  }
}
```

---

### Get Global Leaderboard
**Endpoint**: `POST /v2/rpc/get_leaderboard`

Get the global leaderboard with top players.

**Request**:
```json
{
  "limit": 50,
  "offset": 0
}
```

**Parameters**:
- `limit` (optional): Number of results (1-100). Default: 50
- `offset` (optional): Pagination offset. Default: 0

**Response** (200 OK):
```json
{
  "success": true,
  "leaderboard": [
    {
      "userId": "user-1",
      "username": "champion",
      "wins": 150,
      "losses": 10,
      "draws": 5,
      "winStreak": 12,
      "totalGames": 165,
      "winRate": 90.9,
      "rank": 1
    },
    {
      "userId": "user-2",
      "username": "pro_player",
      "wins": 120,
      "losses": 20,
      "draws": 8,
      "winStreak": 8,
      "totalGames": 148,
      "winRate": 81.1,
      "rank": 2
    }
  ],
  "total": 150,
  "offset": 0,
  "limit": 50
}
```

---

### Get Player Rank
**Endpoint**: `POST /v2/rpc/get_player_rank`

Get a specific player's rank and comparison stats.

**Request**:
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "rank": 5,
  "stats": {
    "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "username": "john_doe",
    "wins": 85,
    "losses": 15,
    "draws": 5,
    "winStreak": 7,
    "totalGames": 105,
    "winRate": 81.0,
    "rank": 5
  },
  "totalPlayers": 250
}
```

---

### Get Leaderboard by Game Mode
**Endpoint**: `POST /v2/rpc/get_leaderboard_by_mode`

Get leaderboard for a specific game mode.

**Request**:
```json
{
  "gameMode": "timed",
  "limit": 50,
  "offset": 0
}
```

**Parameters**:
- `gameMode` (optional): `"classic"` or `"timed"`. Default: `"classic"`
- `limit` (optional): Number of results (1-100). Default: 50
- `offset` (optional): Pagination offset. Default: 0

**Response** (200 OK):
```json
{
  "success": true,
  "leaderboard": [...],
  "gameMode": "timed",
  "total": 120,
  "offset": 0,
  "limit": 50
}
```

---

## Data Models

### GameState
```typescript
interface GameState {
  board: number[];                    // 0=empty, 1=X, 2=O
  currentPlayer: number;              // 1 or 2
  gameStatus: 'active' | 'finished' | 'waiting';
  winner: number | null;              // 1, 2, 0=draw, null=ongoing
  createdAt: number;                  // Timestamp
  updatedAt: number;                  // Timestamp
  moveHistory: Array<{
    position: number;
    player: number;
    timestamp: number;
  }>;
  playerX: string;                    // User ID
  playerO: string | null;             // User ID
  roomId: string;
  timedMode: boolean;
  timePerMove: number;                // Seconds
  playerXTimeRemaining: number;        // Milliseconds (-1 if infinite)
  playerOTimeRemaining: number;        // Milliseconds (-1 if infinite)
  lastMoveTime: number;               // Timestamp
}
```

### PlayerStats
```typescript
interface PlayerStats {
  userId: string;
  username: string;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  totalGames: number;
  winRate: number;                    // Percentage (0-100)
  rank: number;
  lastGameTime: number;               // Timestamp
}
```

### GameInfo
```typescript
interface GameInfo {
  roomId: string;
  createdBy: string;
  gameMode: 'classic' | 'timed';
  timePerMove: number | null;
  status: 'waiting' | 'active' | 'finished';
  players: string[];                  // Array of user IDs
  playersCount: number;               // 1 or 2
}
```

---

## Error Codes

| Code | Message | Cause |
|------|---------|-------|
| 400 | Invalid position | Position is out of range (0-8) |
| 400 | Position already occupied | Cell is not empty |
| 400 | Not your turn | Move made by wrong player |
| 400 | Time expired | Timed mode timeout |
| 400 | Game is not active | Game finished or waiting |
| 400 | Game room is full | 2 players already joined |
| 400 | Game already in progress | Cannot join active game |
| 401 | User not authenticated | Missing/invalid token |
| 404 | Game room not found | Invalid room ID |
| 500 | Server error | Unexpected error |

---

## Rate Limits

- **Authentication**: 5 requests per minute per IP
- **RPC Calls**: 100 requests per minute per user
- **Leaderboard**: 10 requests per minute per user

---

## Examples

### Complete Game Flow

```javascript
// 1. Authenticate
const auth = await fetch('http://localhost:7350/v2/account/authenticate/email', {
  method: 'POST',
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123',
    create: true
  })
}).then(r => r.json());

const token = auth.token;
const userId = auth.user_id;

// 2. Create a game
const game = await fetch('http://localhost:7350/v2/rpc/create_game', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    userId: userId,
    gameMode: 'classic'
  })
}).then(r => r.json());

const roomId = game.roomId;

// 3. Make a move
const move = await fetch('http://localhost:7350/v2/rpc/make_move', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` },
  body: JSON.stringify({
    userId: userId,
    roomId: roomId,
    position: 4
  })
}).then(r => r.json());

if (move.success) {
  console.log('Move accepted!', move.gameState);
}
```

---

## Testing with cURL

```bash
# Authenticate
curl -X POST http://localhost:7350/v2/account/authenticate/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "create": true
  }'

# Create game
curl -X POST http://localhost:7350/v2/rpc/create_game \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "YOUR_USER_ID",
    "gameMode": "classic"
  }'

# Make move
curl -X POST http://localhost:7350/v2/rpc/make_move \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "YOUR_USER_ID",
    "roomId": "ROOM_ID",
    "position": 4
  }'
```

