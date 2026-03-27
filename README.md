# 🎮 Production-Ready Multiplayer Tic-Tac-Toe Game

A fully-featured, production-ready multiplayer Tic-Tac-Toe game built with **Nakama backend** and **React frontend**. Features server-authoritative game logic, real-time matchmaking, timed game modes, and a comprehensive leaderboard system.

## 🚀 Key Features

### Backend (Nakama)
- ✅ **Server-Authoritative Architecture**: All game logic runs on the server, preventing client-side cheating
- ✅ **Move Validation**: Every move is validated server-side before being applied
- ✅ **Real-time Game State Broadcasting**: Players receive instant updates
- ✅ **Matchmaking System**: Automatic player pairing with game room discovery
- ✅ **Timed Game Mode**: Optional time limits (15s, 30s, 60s, 2min per move)
- ✅ **Leaderboard System**: Global rankings with win/loss tracking and win streaks
- ✅ **Session Management**: Secure authentication and session handling

### Frontend (React)
- ✅ **Responsive UI**: Optimized for desktop, tablet, and mobile devices
- ✅ **Real-time Updates**: Live game state synchronization with countdown timers
- ✅ **Game Modes**: Classic (no time limit) and Timed modes
- ✅ **Player Authentication**: Email/password registration and login
- ✅ **Matchmaking UI**: Queue for automatic matching or browse available games
- ✅ **Global Leaderboard**: View top players and personal statistics
- ✅ **Move History**: Track all moves throughout the game
- ✅ **Error Handling**: User-friendly error messages and notifications

## 📋 Technical Stack

### Backend
- **Nakama 3.19.0**: Open-source game server with TypeScript support
- **PostgreSQL 15**: Data persistence for game states and player stats
- **TypeScript**: Type-safe server-side logic modules

### Frontend
- **React 18**: Modern UI library
- **TypeScript**: Type-safe frontend code
- **Zustand**: Lightweight state management
- **Axios**: HTTP client for API calls
- **Vite**: Fast build tool and dev server
- **CSS3**: Modern styling with CSS variables and animations

### Infrastructure
- **Docker & Docker Compose**: Easy containerization and orchestration
- **PostgreSQL 15**: Production-grade database

## 🏗️ Architecture

### Game Flow

```
1. Authentication
   └─> Email/Password registration via Nakama

2. Menu Selection
   └─> Play Game or View Leaderboard

3. Matchmaking
   ├─> Find Match (Automatic pairing)
   ├─> Create Game Room (Wait for opponent)
   └─> Browse & Join Available Games

4. Game Session
   ├─> Real-time game board with move validation
   ├─> Timed mode with countdown timers
   ├─> Move history tracking
   └─> Win/Draw/Loss determination

5. Leaderboard Update
   └─> Statistics persisted to database
```

### Server-Authoritative Design

```
Client (React)
    ↓ (Send Move)
    ↓
Nakama RPC Handler
    ↓
Game Logic Module
    ├─> Validate Position
    ├─> Verify Player Turn
    ├─> Check Time (if Timed Mode)
    ├─> Apply Move
    ├─> Check Win Conditions
    └─> Update Game State
    ↓ (Return Updated State)
    ↓
Client (React) - Display Result
```

## 📁 Project Structure

```
/lila
├── docker-compose.yml                 # Multi-container orchestration
├── README.md                          # This file
├── SETUP.md                           # Installation & deployment guide
├── API.md                             # API documentation
│
├── nakama-server/                     # Backend
│   ├── Dockerfile                     # Nakama container setup
│   ├── nakama.yml                     # Server configuration
│   ├── modules/
│   │   ├── main.ts                    # Module initialization & RPC registration
│   │   ├── game_logic.ts              # Core Tic-Tac-Toe logic
│   │   ├── rpc_handlers.ts            # Game RPC endpoints
│   │   ├── matchmaking.ts             # Matchmaking system
│   │   └── leaderboard.ts             # Leaderboard system
│   └── data/                          # Runtime data storage
│
└── frontend/                          # Frontend
    ├── Dockerfile                     # React build & serve setup
    ├── package.json                   # Dependencies
    ├── tsconfig.json                  # TypeScript config
    ├── vite.config.ts                 # Vite configuration
    ├── index.html                     # HTML entry point
    │
    └── src/
        ├── main.tsx                   # React entry point
        ├── App.tsx                    # Main app component
        │
        ├── components/
        │   ├── Auth.tsx               # Login/Register
        │   ├── GameBoard.tsx          # Game board with move handling
        │   ├── Matchmaking.tsx        # Matchmaking UI
        │   └── Leaderboard.tsx        # Leaderboard display
        │
        ├── services/
        │   └── nakama.ts              # Nakama API client
        │
        ├── store/
        │   └── gameStore.ts           # Zustand state management
        │
        ├── styles/
        │   ├── index.css              # Global styles
        │   ├── App.css                # App component styles
        │   ├── Auth.css               # Auth component styles
        │   ├── GameBoard.css          # GameBoard component styles
        │   ├── Matchmaking.css        # Matchmaking component styles
        │   └── Leaderboard.css        # Leaderboard component styles
        │
        ├── types/                     # TypeScript type definitions
        ├── hooks/                     # Custom React hooks
        └── pages/                     # Page components (if needed)
```

## 🔧 Installation & Setup

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- npm or yarn

### Quick Start with Docker

```bash
# Clone the repository
cd /Users/dakshnahar/code/lila

# Start all services with Docker Compose
docker-compose up -d

# Wait for services to start (check logs)
docker-compose logs -f

# Access the application
Frontend:  http://localhost:3000
Nakama:    http://localhost:7350
Console:   http://localhost:7352
```

### Local Development

```bash
# Backend (Nakama) - See SETUP.md for detailed instructions
# Frontend
cd frontend
npm install
npm run dev

# Navigate to http://localhost:3000
```

## 📡 API Reference

### Authentication RPC
```typescript
POST /v2/rpc/authenticate
{
  email: string
  password: string
  create: boolean  // Create account if doesn't exist
}
```

### Game RPC Endpoints

#### Create Game
```typescript
POST /v2/rpc/create_game
{
  userId: string
  gameMode: 'classic' | 'timed'
  timePerMove?: number  // seconds
}
Returns: { success: boolean, roomId: string, gameMode: string }
```

#### Join Game
```typescript
POST /v2/rpc/join_game
{
  userId: string
  roomId: string
}
Returns: { success: boolean, gameState: GameState }
```

#### Make Move
```typescript
POST /v2/rpc/make_move
{
  userId: string
  roomId: string
  position: number  // 0-8 (board positions)
}
Returns: { success: boolean, gameState: GameState, gameStatus: GameStatus }
```

#### Get Game State
```typescript
POST /v2/rpc/get_game_state
{
  roomId: string
}
Returns: { success: boolean, gameState: GameState, gameStatus: GameStatus }
```

### Matchmaking RPC Endpoints

#### Queue for Matchmaking
```typescript
POST /v2/rpc/queue_matchmaking
{
  userId: string
  gameMode: 'classic' | 'timed'
  timePerMove?: number
}
Returns: { success: boolean, matched: boolean, roomId?: string, opponent?: string }
```

#### Cancel Matchmaking
```typescript
POST /v2/rpc/cancel_matchmaking
{
  userId: string
  gameMode: 'classic' | 'timed'
  timePerMove?: number
}
```

#### Get Available Games
```typescript
POST /v2/rpc/get_available_games
{}
Returns: { success: boolean, games: GameInfo[], count: number }
```

### Leaderboard RPC Endpoints

#### Get Player Stats
```typescript
POST /v2/rpc/get_player_stats
{
  userId: string
}
Returns: { success: boolean, stats: PlayerStats }
```

#### Get Global Leaderboard
```typescript
POST /v2/rpc/get_leaderboard
{
  limit: number     // Default: 50
  offset: number    // Default: 0
}
Returns: { success: boolean, leaderboard: PlayerStats[], total: number }
```

#### Get Player Rank
```typescript
POST /v2/rpc/get_player_rank
{
  userId: string
}
Returns: { success: boolean, rank: number, stats: PlayerStats, totalPlayers: number }
```

See `API.md` for complete API documentation with examples.

## 🎮 Game Rules

1. **Board**: 3x3 grid with positions 0-8
2. **Players**: Player X and Player O take turns
3. **Winning**: First to get 3 in a row (horizontal, vertical, or diagonal)
4. **Draw**: All 9 positions filled without a winner
5. **Timed Mode**: Each player has a time limit per move (default: 30 seconds)
   - Exceeding time limit results in automatic forfeit

## ⏱️ Timed Mode Details

- **15 seconds**: Lightning Round (competitive)
- **30 seconds**: Standard Timed (balanced)
- **60 seconds**: Extended Timed (strategic)
- **2 minutes**: Blitz Timed (relaxed)

Timer starts when it becomes the player's turn and resets after each move.

## 📊 Leaderboard System

### Ranking Criteria
1. **Wins** (primary sort)
2. **Win Rate** (secondary sort)
3. **Win Streak** (tertiary sort)

### Player Statistics Tracked
- Total Games
- Wins
- Losses
- Draws
- Win Rate (%)
- Current Win Streak
- Last Game Time

## 🔒 Security Features

### Server-Side Validation
- All moves validated on server before applying
- Player authentication required
- Session token validation on every request
- Rate limiting on RPC calls

### Data Protection
- PostgreSQL encryption at rest
- Secure password hashing
- SQL injection prevention via parameterized queries
- CORS configuration

## 📝 Environment Variables

### Frontend (.env)
```
VITE_NAKAMA_HOST=localhost
VITE_NAKAMA_PORT=7350
VITE_NAKAMA_USE_SSL=false
```

### Backend (nakama.yml)
```yaml
server:
  http_port: 7350
  socket_port: 7351
  grpc_port: 7349

database:
  connection: postgresql://nakama:localdb@postgres:5432/nakama
```

## 🚀 Deployment

### Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Kubernetes
See `k8s/` directory for Kubernetes manifests (optional setup).

### Cloud Deployment
- **AWS**: Use ECR for images, RDS for PostgreSQL
- **Google Cloud**: Cloud Run for frontend, Cloud SQL for database
- **Azure**: Azure Container Instances + Azure Database for PostgreSQL

## 📈 Scaling Considerations

1. **Database**: Use PostgreSQL replication for high availability
2. **Nakama**: Deploy multiple Nakama instances behind a load balancer
3. **Frontend**: Serve through CDN for static assets
4. **Caching**: Implement Redis for leaderboard caching

## 🐛 Troubleshooting

### Cannot connect to Nakama
```bash
docker-compose logs nakama
# Check if PostgreSQL is running
docker-compose ps
```

### Database migration fails
```bash
docker-compose logs nakama-migration
# Ensure PostgreSQL is healthy
docker-compose exec postgres psql -U nakama -d nakama -c "SELECT version();"
```

### Frontend fails to build
```bash
cd frontend
npm install
npm run build
```

See `TROUBLESHOOTING.md` for more issues and solutions.

## 📚 Documentation

- **SETUP.md** - Detailed installation and configuration guide
- **API.md** - Complete API reference with examples
- **DEVELOPMENT.md** - Development guidelines and contribution instructions

## 🧪 Testing

```bash
# Run frontend tests
cd frontend
npm test

# Run backend tests (coming soon)
```

## 📄 License

MIT License - See LICENSE file

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For issues and questions:
1. Check existing GitHub issues
2. Read the troubleshooting guide
3. Open a new issue with detailed information

---

**Happy gaming! 🎮🎯**
