# 👨‍💻 Development Guide

Guidelines for developing and contributing to the Tic-Tac-Toe game.

## Development Environment Setup

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git
- Code editor (VS Code recommended)

### Initial Setup
```bash
# Clone repository
cd /Users/dakshnahar/code/lila

# Install frontend dependencies
cd frontend
npm install

# Start development servers
# Terminal 1: Backend
cd .. && docker-compose up -d

# Terminal 2: Frontend
cd frontend && npm run dev
```

## Project Architecture

### Frontend Architecture

```
┌─────────────────────────────────┐
│          App Component          │
│    (Main orchestrator)          │
└──────────────┬──────────────────┘
               │
       ┌───────┼───────┐
       │       │       │
       ▼       ▼       ▼
    ┌──────┐ ┌──────┐ ┌──────┐
    │ Auth │ │ Game │ │Leaderboard
    │      │ │  UI  │ │
    └──────┘ └──────┘ └──────┘
       │       │       │
       └───────┴───────┘
               │
       ┌───────▼────────┐
       │  Zustand Store │
       │  (State Mgmt)  │
       └────────┬───────┘
               │
       ┌───────▼────────┐
       │ Nakama Service │
       │  (API Client)  │
       └────────┬───────┘
               │
               ▼
        Nakama Backend
```

### Backend Architecture

```
┌────────────────────────────────────┐
│      Nakama RPC Dispatcher         │
└──────────────┬─────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
    ▼          ▼          ▼
┌─────────┐ ┌────────┐ ┌─────────────┐
│  Game   │ │Matching│ │ Leaderboard │
│ Logic   │ │making  │ │   System    │
└────┬────┘ └────┬───┘ └──────┬──────┘
     │           │            │
     └───────────┼────────────┘
                 │
         ┌───────▼────────┐
         │ PostgreSQL DB  │
         │ (Persistence)  │
         └────────────────┘
```

## Code Organization

### Frontend Components

#### Auth Component (`src/components/Auth.tsx`)
- Login/registration form
- Email/password authentication
- Error handling and validation
- Sets auth state in store

#### GameBoard Component (`src/components/GameBoard.tsx`)
- 3x3 grid display
- Click handlers for moves
- Real-time timer for timed mode
- Move history tracking
- Game status display

#### Matchmaking Component (`src/components/Matchmaking.tsx`)
- Game mode selection (classic/timed)
- Queue management
- Available games listing
- Auto-match polling

#### Leaderboard Component (`src/components/Leaderboard.tsx`)
- Global rankings display
- Player statistics
- Pagination
- Stat tabs

### State Management (Zustand)

Store slices:
```typescript
// Auth state
auth: {
  userId: string | null
  username: string | null
  token: string | null
  isAuthenticated: boolean
}

// Game state
game: GameState | null

// Matchmaking state
matchmaking: {
  isQueued: boolean
  gameMode: 'classic' | 'timed' | null
  matchFound: boolean
  opponent: string | null
}

// Leaderboard state
leaderboard: PlayerStats[]
playerStats: PlayerStats | null

// UI state
showGameBoard: boolean
showLeaderboard: boolean
showMatchmaking: boolean

// Notifications
error: string | null
notification: string | null
```

### Backend Modules

#### game_logic.ts
- Core Tic-Tac-Toe logic
- Move validation
- Win condition checking
- Game state initialization

Key functions:
```typescript
initializeGameState(playerX, roomId, timedMode, timePerMove)
makeMove(gameState, playerId, position)
checkWinner(board)
getGameStatus(gameState)
```

#### rpc_handlers.ts
- RPC endpoints for game operations
- Move application and validation
- Leaderboard updates
- Game state storage

Key RPCs:
```typescript
rpcCreateGame()
rpcJoinGame()
rpcMakeMove()
rpcGetGameState()
```

#### matchmaking.ts
- Player queue management
- Automatic pairing logic
- Available games listing

Key RPCs:
```typescript
rpcQueueForMatchmaking()
rpcCancelMatchmaking()
rpcGetAvailableGames()
```

#### leaderboard.ts
- Player statistics tracking
- Ranking calculations
- Global leaderboard retrieval

Key RPCs:
```typescript
rpcGetPlayerStats()
rpcGetLeaderboard()
rpcGetPlayerRank()
rpcGetLeaderboardByMode()
```

## Development Workflow

### Adding a New Game Feature

1. **Define types** in `types/` directory
2. **Implement backend logic** in appropriate Nakama module
3. **Create RPC endpoint** in `rpc_handlers.ts` or specialized module
4. **Add API client method** in `services/nakama.ts`
5. **Create React component** in `components/`
6. **Update store** if new state needed
7. **Add styles** in `styles/`
8. **Test thoroughly**

### Adding a New Page

1. Create component in `src/pages/PageName.tsx`
2. Add route in `App.tsx`
3. Create corresponding CSS in `src/styles/PageName.css`
4. Add navigation in header

### Backend Module Development

1. Write TypeScript logic
2. Export functions
3. Import in `main.ts`
4. Register RPC in initializer
5. Test with curl or Postman

## Testing

### Frontend Testing
```bash
cd frontend

# Run tests
npm test

# Test specific component
npm test -- GameBoard.tsx

# Test with coverage
npm test -- --coverage
```

### Manual Testing Flow
1. **Auth**: Register → Login → Check token stored
2. **Create Game**: Create room → Verify roomId returned
3. **Join Game**: Join room → Verify game state
4. **Make Move**: Make move → Verify board updated
5. **Matchmaking**: Queue → Wait → Find match
6. **Leaderboard**: Play game → Check stats updated
7. **Timed Mode**: Play timed game → Verify timer works

### API Testing with cURL
```bash
# Test game creation
curl -X POST http://localhost:7350/v2/rpc/create_game \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"USER_ID","gameMode":"classic"}'

# Test make move
curl -X POST http://localhost:7350/v2/rpc/make_move \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"userId":"USER_ID","roomId":"ROOM_ID","position":4}'
```

## Debugging

### Frontend Debugging
```typescript
// Use React DevTools
// Browser console for logs
console.log('Debug info:', state);

// Zustand store inspection
const state = useGameStore();
console.log('Store:', state);
```

### Backend Logging
```typescript
// In Nakama modules
logger.info(`Game created: ${roomId}`);
logger.error(`Error: ${error.message}`);
logger.warn(`Warning message`);
```

### Check Docker Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f nakama
docker-compose logs -f postgres

# Last 100 lines
docker-compose logs --tail 100 nakama
```

## Code Style Guidelines

### TypeScript
- Use strict mode
- Define interfaces for data structures
- Avoid `any` type
- Use meaningful variable names

```typescript
// Good
interface GameMove {
  position: number;
  playerId: string;
  timestamp: number;
}

// Avoid
interface Move {
  p: number;
  id: any;
  t: number;
}
```

### React Components
- Use functional components with hooks
- Keep components focused and reusable
- Extract logic to custom hooks
- Use TypeScript for props

```typescript
// Good
interface GameBoardProps {
  gameState: GameState;
  onMove: (position: number) => Promise<void>;
}

export const GameBoard: React.FC<GameBoardProps> = ({ gameState, onMove }) => {
  // Component logic
};

// Components should be under 200 lines
// Extract larger logic to hooks
```

### Naming Conventions
- Components: PascalCase (`GameBoard.tsx`)
- Functions: camelCase (`makeMove()`)
- Constants: UPPER_SNAKE_CASE (`BOARD_SIZE = 3`)
- Files: match component names

### Comments
```typescript
// Comment complex logic
const moveDelta = Math.max(0, timeRemaining - elapsedTime);

// Avoid obvious comments
const x = y + 1; // Add 1 to y  ❌
```

## Performance Optimization

### Frontend
- Use `React.memo()` for expensive components
- Implement proper dependency arrays in hooks
- Lazy load routes with `React.lazy()`
- Optimize images and assets
- Use production build for deployment

### Backend
- Index frequently queried fields
- Cache leaderboard data
- Batch database updates
- Monitor connection pool usage

## Common Tasks

### Update Game Rules
1. Edit `game_logic.ts`
2. Update win condition logic in `checkWinner()`
3. Test thoroughly
4. Restart Nakama service

### Add New Game Mode
1. Add mode to `GameState` interface
2. Update `rpcMakeMove()` validation
3. Create new matchmaking queue
4. Update frontend mode selector
5. Add leaderboard tracking

### Modify Leaderboard Ranking
1. Edit `leaderboard.ts` sorting logic
2. Update `getLeaderboard()` function
3. Test with sample data
4. Update frontend display if needed

## Troubleshooting Development

### Frontend won't start
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### TypeScript errors
```bash
# Check for type errors
npx tsc --noEmit

# Fix import paths
# Ensure all imports are correct
```

### Nakama modules won't compile
```bash
# Check Nakama logs
docker-compose logs nakama

# Verify TypeScript syntax
# Check module imports
```

### Database issues
```bash
# Reset database
docker-compose down -v
docker-compose up -d

# Check database state
docker-compose exec postgres psql -U nakama nakama
```

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes
git add .
git commit -m "Add new feature"

# Push and create PR
git push origin feature/new-feature
```

## Production Checklist

- [ ] All tests passing
- [ ] No console errors/warnings
- [ ] Code reviewed
- [ ] Performance tested
- [ ] Security validated
- [ ] Documentation updated
- [ ] Version bumped
- [ ] Build verified
- [ ] Deployment tested

## Resources

- Nakama Docs: https://heroiclabs.com/docs/
- React Docs: https://react.dev/
- Zustand Docs: https://github.com/pmndrs/zustand
- TypeScript Docs: https://www.typescriptlang.org/

