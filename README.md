# FPL Fantasy Cricket API

A comprehensive Fantasy Premier League (Cricket) API built with Node.js, Express, and Prisma.

## Features

- **User Management**: Registration, authentication, and profile management
- **Contest System**: Create and join fantasy contests for different tournament stages
- **Team Building**: Select players with stage-specific constraints
- **Points Calculation**: Comprehensive scoring system with favourite team bonuses
- **Leaderboards**: Real-time rankings and detailed statistics
- **Match Data**: Enter and manage player performance data

## Project Structure

```
fpl/
├── src/
│   ├── config/         # Configuration files
│   │   ├── database.js
│   │   └── gameRules.js
│   ├── controllers/    # Request handlers
│   │   ├── authController.js
│   │   ├── contestController.js
│   │   ├── matchController.js
│   │   ├── resultsController.js
│   │   └── teamController.js
│   ├── middleware/     # Custom middleware
│   │   └── auth.js
│   ├── models/         # Database models
│   ├── routes/         # API endpoints
│   │   ├── authRoutes.js
│   │   ├── contestRoutes.js
│   │   ├── matchRoutes.js
│   │   ├── resultsRoutes.js
│   │   ├── teamRoutes.js
│   │   └── userRoutes.js
│   ├── services/       # Business logic
│   │   └── database.js
│   ├── utils/          # Helper functions
│   │   ├── leaderboardGenerator.js
│   │   ├── pointsCalculator.js
│   │   ├── responseHelpers.js
│   │   ├── teamValidator.js
│   │   └── validation.js
│   └── app.js          # App entry point
├── prisma/             # Database schema and migrations
│   ├── schema.prisma
│   └── seed.js
├── migrations/         # Database migrations
├── package.json
├── README.md
└── .env
```

## Game Rules

### Team Selection Constraints

- **League Stage**: Maximum 3 players per real team
- **Semi-final Stage**: Maximum 4 players per real team
- **Final Stage**: Maximum 6 players per real team

### Scoring System

- **1 point per run**
- **+1 bonus per four**
- **+2 bonus per six**
- **+10 bonus for 50 runs**
- **+20 bonus for 100 runs**
- **×1.25 multiplier for favourite team players**

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Users

- `PUT /api/users/:id/favourite-team` - Set favourite team

### Contests

- `POST /api/contests` - Create contest
- `GET /api/contests` - Get user's contests
- `GET /api/contests/:id` - Get contest details
- `POST /api/contests/:id/join` - Join contest

### Teams

- `GET /api/teams/players` - Get available players
- `POST /api/teams/contests/:contestId` - Create/update team
- `GET /api/teams/contests/:contestId` - Get user's team
- `DELETE /api/teams/contests/:contestId` - Delete team

### Matches

- `GET /api/matches` - Get all matches
- `GET /api/matches/:id/data` - Get match data
- `POST /api/matches/:id/data` - Enter match data
- `PUT /api/matches/:id/points` - Update fantasy points

### Results

- `GET /api/results/contests/:id/leaderboard` - Contest leaderboard
- `GET /api/results/contests/:id/stats` - Contest statistics
- `GET /api/results/contests/:id/team` - User's team stats
- `GET /api/results/user/performance` - User performance

## Installation

1. **Clone the repository**

   ```bash
   git clone <repo-url>
   cd fpl
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma migrate dev
   npm run seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`

## Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with hot reload
- `npm test` - Run tests
- `npm run seed` - Seed database with sample data
- `npm run prisma:studio` - Open Prisma Studio

## Environment Variables

| Variable       | Description                | Default         |
| -------------- | -------------------------- | --------------- |
| `PORT`         | Server port                | `3000`          |
| `NODE_ENV`     | Environment                | `development`   |
| `JWT_SECRET`   | JWT signing secret         | Required        |
| `DATABASE_URL` | Database connection string | `file:./dev.db` |

## Development

The API uses:

- **Express.js** for the web framework
- **Prisma** for database ORM
- **JWT** for authentication
- **bcrypt** for password hashing
- **SQLite** for development database

## Testing

```bash
npm test
npm run test:watch
```

## License

ISC
