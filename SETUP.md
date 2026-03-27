# 🔧 Setup & Installation Guide

Complete guide for setting up and deploying the Tic-Tac-Toe game.

## Prerequisites

### System Requirements
- **OS**: macOS, Linux, or Windows with WSL2
- **Docker**: 20.10+ and Docker Compose 2.0+
- **Node.js**: 18+ (for local frontend development)
- **RAM**: Minimum 2GB (4GB+ recommended)
- **Disk Space**: 3GB+ for Docker images

### Install Docker Desktop
- **macOS**: https://docs.docker.com/desktop/install/mac-install/
- **Linux**: https://docs.docker.com/engine/install/
- **Windows**: https://docs.docker.com/desktop/install/windows-install/

## Quick Start (5 minutes)

### 1. Clone and Navigate
```bash
cd /Users/dakshnahar/code/lila
```

### 2. Start All Services
```bash
docker-compose up -d
```

### 3. Wait for Services
```bash
# Monitor startup (Ctrl+C to exit)
docker-compose logs -f
```

Once you see "Tic-Tac-Toe Game Server ready!", all services are running.

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Nakama Console**: http://localhost:7352 (defaultkey)
- **Nakama HTTP API**: http://localhost:7350
- **Nakama Socket**: ws://localhost:7351

## Detailed Setup

### Backend Setup (Nakama)

#### Understanding the Architecture
```
┌─────────────────────┐
│   React Frontend    │
│   (Port 3000)       │
└──────────┬──────────┘
           │
           │ HTTP/WebSocket
           ↓
┌─────────────────────┐
│  Nakama Server      │
│  (Port 7350/7351)   │
└──────────┬──────────┘
           │
           │ Database Connection
           ↓
┌─────────────────────┐
│   PostgreSQL        │
│   (Port 5432)       │
└─────────────────────┘
```

#### Nakama Configuration Files

**nakama.yml** - Server configuration
```yaml
server:
  http_port: 7350          # HTTP API port
  socket_port: 7351        # WebSocket port
  grpc_port: 7349          # gRPC port
  console.port: 7352       # Admin console

database:
  primary_conn:
    max_open_conns: 25     # Connection pool size
```

**modules/main.ts** - RPC Endpoint Registration
All game, matchmaking, and leaderboard RPCs are registered here.

#### Custom Modules Structure

```
modules/
├── main.ts                 # Entry point - Registers all RPCs
├── game_logic.ts          # Core Tic-Tac-Toe logic
│   ├── initializeGameState()
│   ├── makeMove()
│   ├── checkWinner()
│   └── getGameStatus()
├── rpc_handlers.ts        # Game RPC endpoints
│   ├── rpcCreateGame()
│   ├── rpcJoinGame()
│   ├── rpcMakeMove()
│   └── rpcGetGameState()
├── matchmaking.ts         # Matchmaking system
│   ├── rpcQueueForMatchmaking()
│   ├── rpcCancelMatchmaking()
│   └── rpcGetAvailableGames()
└── leaderboard.ts         # Leaderboard system
    ├── rpcGetPlayerStats()
    ├── rpcGetLeaderboard()
    ├── rpcGetPlayerRank()
    └── rpcGetLeaderboardByMode()
```

#### Game State Storage

Game states are stored in Nakama's storage system:
```
Collection: "games"
Key: "game:{roomId}"
Value: {
  roomId: string
  gameState: GameState (JSON serialized)
  createdAt: number
}
```

Leaderboard data:
```
Collection: "leaderboard"
Key: "leaderboard:{userId}"
Value: {
  userId: string
  wins: number
  losses: number
  draws: number
  winStreak: number
  totalGames: number
}
```

### Frontend Setup (React)

#### Project Structure
```
frontend/
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
├── vite.config.ts        # Vite build configuration
├── index.html            # HTML entry point
└── src/
    ├── main.tsx          # React entry point
    ├── App.tsx           # Main app orchestrator
    ├── components/       # Reusable components
    ├── services/         # API and external services
    ├── store/            # Zustand state management
    ├── styles/           # CSS stylesheets
    ├── types/            # TypeScript types
    └── hooks/            # Custom React hooks
```

#### State Management (Zustand)

The application uses Zustand for state management with slices for:
- **Auth**: User authentication, login state
- **Game**: Current game state, board, players
- **Matchmaking**: Queue status, opponent info
- **Leaderboard**: Global rankings, player stats
- **UI**: Modal/view visibility, notifications

Example store access:
```typescript
const { game, auth, setGame, makeMove } = useGameStore();
```

#### API Client (Nakama Service)

The `nakama.ts` service provides:
```typescript
// Authentication
authenticate(username, password)

// Game operations
createGame(gameMode, timePerMove)
joinGame(roomId)
makeMove(roomId, position)
getGameState(roomId)

// Matchmaking
queueForMatchmaking(gameMode, timePerMove)
cancelMatchmaking(gameMode, timePerMove)
getAvailableGames()

// Leaderboard
getPlayerStats(userId)
getLeaderboard(limit, offset)
getPlayerRank(userId)
getLeaderboardByMode(gameMode, limit, offset)
```

#### Build Process

```bash
npm run build
```

This triggers:
1. TypeScript compilation
2. Vite bundling
3. Code minification
4. Asset optimization
5. Output to `dist/` directory

### Environment Configuration

#### Frontend Environment Variables
Create `.env` file in `frontend/`:
```env
VITE_NAKAMA_HOST=localhost
VITE_NAKAMA_PORT=7350
VITE_NAKAMA_USE_SSL=false
VITE_API_TIMEOUT=30000
```

#### Backend Environment Variables
Nakama uses `nakama.yml` for configuration. Key settings:
```yaml
logger:
  level: "info"              # Log level: debug, info, warn, error
  
database:
  primary_conn:
    log_query: false         # SQL query logging
    log_exec_time_ms: 0      # Query execution time logging

runtime:
  event_queue_size: 65536    # Event processing queue
```

## Database Management

### PostgreSQL Access

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U nakama -d nakama

# Useful commands
\dt                          # List tables
\du                          # List users
SELECT * FROM users;         # Query users
```

### Backup Database

```bash
# Create backup
docker-compose exec postgres pg_dump -U nakama nakama > backup.sql

# Restore from backup
docker-compose exec -T postgres psql -U nakama nakama < backup.sql
```

### Reset Database

```bash
# Stop services
docker-compose down

# Remove database volume
docker volume rm lila_postgres_data

# Restart services
docker-compose up -d
```

## Development Workflow

### Local Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start development server (with hot reload)
npm run dev

# Access at http://localhost:3000
```

### Local Nakama Development

For modifying Nakama modules:

1. Edit files in `nakama-server/modules/`
2. Rebuild Docker image:
   ```bash
   docker-compose up --build nakama
   ```
3. Restart Nakama:
   ```bash
   docker-compose restart nakama
   ```

### Hot Reload for Frontend

Vite provides instant hot module reload (HMR) for frontend changes.

### Debugging

#### Frontend Debugging
```bash
# Browser DevTools
Open Chrome DevTools (F12)
- Console: See logs and errors
- Network: Monitor API calls
- Sources: Debug TypeScript
```

#### Backend Logging

```bash
# View Nakama logs
docker-compose logs -f nakama

# Follow specific log lines
docker-compose logs -f nakama | grep "ERROR\|WARN"
```

#### Database Debugging

```bash
# Check game states
docker-compose exec postgres psql -U nakama nakama -c "SELECT * FROM storage LIMIT 5;"
```

## Performance Tuning

### Database Connection Pool
Adjust in `nakama.yml`:
```yaml
database:
  primary_conn:
    max_open_conns: 50      # Increase for higher load
    max_idle_conns: 10
```

### Nakama Memory Settings
Add to docker-compose.yml:
```yaml
nakama:
  environment:
    - JVM_HEAPSIZE=2g       # Increase if OutOfMemory errors
```

### Frontend Build Optimization
```bash
npm run build                # Produces optimized dist/
```

## Monitoring

### Health Checks

```bash
# Nakama health
curl http://localhost:7350/health

# PostgreSQL health
docker-compose exec postgres pg_isready -U nakama

# Frontend health
curl http://localhost:3000
```

### Metrics and Logging

View detailed logs:
```bash
# All services
docker-compose logs

# Specific service
docker-compose logs nakama

# Real-time logs
docker-compose logs -f
```

## Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose logs

# Reset everything
docker-compose down -v
docker-compose up -d
```

### Port conflicts
```bash
# Check if ports are in use
lsof -i :7350
lsof -i :3000

# Change ports in docker-compose.yml or locally available ports
```

### Database connection errors
```bash
# Verify PostgreSQL is running
docker-compose exec postgres pg_isready

# Check database exists
docker-compose exec postgres psql -U nakama -l
```

### Module compilation errors
- Check syntax in TypeScript files
- Verify imports are correct
- Restart Nakama service

## Deployment Checklist

- [ ] Verify all services start correctly
- [ ] Test authentication flow
- [ ] Test game creation and joining
- [ ] Verify leaderboard updates
- [ ] Test matchmaking queue
- [ ] Test timed game mode
- [ ] Check database backups
- [ ] Monitor resource usage
- [ ] Set up log aggregation
- [ ] Configure SSL/TLS certificates

## Production Deployment

### Using Docker Compose
```bash
# Build and start
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Using Kubernetes
See `k8s/` directory for Kubernetes deployment manifests.

### Cloud Deployment Guides
- **AWS**: See `docs/aws-deployment.md`
- **Google Cloud**: See `docs/gcp-deployment.md`
- **Azure**: See `docs/azure-deployment.md`

## Next Steps

1. ✅ Setup complete - Application running
2. 📖 Read `API.md` for API reference
3. 🎮 Play the game and test features
4. 🔧 Check `DEVELOPMENT.md` for development guidelines
5. 📊 Monitor performance and optimize as needed

