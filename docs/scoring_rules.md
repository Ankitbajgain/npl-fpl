# Fantasy Cricket Pro - Complete Feature Documentation

## Overview

Fantasy Cricket Pro is a full-stack international fantasy cricket platform supporting IPL, BBL, CPL, PSL, ICC events, and more. It provides web, mobile, and API interfaces for users and admins.

---

## 1. User Features

- **Registration & Login**: Secure JWT-based authentication
- **Profile Management**: Update profile, set favourite team
- **Favourite Team System**: Choose one favourite team for 1.25x scoring multiplier
- **Contest System**: Join or create fantasy contests for any match or tournament
- **Fantasy Team Building**:
  - Select up to 11 players per match
  - Stage-based team limits (League: 3, Semi: 4, Final: 6 per real team)
  - Credit budget system (max credits per team)
  - Captain (2x) and Vice-Captain (1.5x) multipliers
  - Role distribution validation (Batsman, Bowler, All-rounder, Wicket-keeper)
- **Live Match Data**: View real-time scores, player stats, and match status
- **Leaderboard & Results**: See contest rankings, team breakdowns, and personal performance
- **Multi-League Support**: Play across IPL, BBL, CPL, PSL, ICC, and more

---

## 2. Admin Features

- **Admin Dashboard**: System stats, logs, and user management
- **Player Management**: Add, update, or remove players; set credit values
- **Team Management**: Create, update, or delete cricket teams
- **Match Management**: Schedule matches, enter results, update status
- **League Management**: Create and manage leagues/tournaments
- **Data Sync (ESPN Integration)**:
  - Sync teams, players, matches from ESPN
  - Preview and validate ESPN data before import
  - Update player credits from ESPN stats
- **Results Management**: Enter match stats, recalculate fantasy points, publish leaderboards

---

## 3. API Features

- **RESTful Endpoints** for all resources:
  - `/api/auth` - User registration/login
  - `/api/users` - Profile, favourite team
  - `/api/leagues` - List and manage leagues
  - `/api/matches` - List, filter, and manage matches
  - `/api/players` - List, filter, and manage players
  - `/api/cricket-teams` - List, filter, and manage teams
  - `/api/fantasy-teams` - Create, update, delete fantasy teams
  - `/api/results` - Leaderboards, stats, team results
  - `/api/admin` - Admin-only endpoints
  - `/api/admin/espn` - ESPN sync and management
- **Advanced Filtering**: Filter by country, league, team type, player role, etc.
- **Validation & Error Handling**: Detailed error messages, status codes, and input validation
- **Security**: JWT authentication, role-based access (user/admin)

---

## 4. Gameplay & Scoring Features

- **Dream11-Style Scoring System**:
  - +1 point per run
  - +1 per four
  - +2 per six
  - +10 bonus for 50 runs
  - +20 bonus for 100 runs (not cumulative)
  - Duck penalty, milestone bonuses, bowling/fielding points (see docs)
- **Favourite Team Multiplier**: 1.25x points for players from user's favourite team
- **Captain/Vice-Captain Multipliers**: 2x/1.5x points after all other bonuses
- **Budget System**: Team must fit within credit budget
- **Team Composition Rules**: Stage-based per-team limits, role requirements
- **Leaderboard Calculation**: Sum fantasy team points, rank users, display breakdowns

---

## 5. International Cricket Support

- **Multi-League Database**: IPL, BBL, CPL, PSL, ICC, NPL, and more
- **National, Franchise, Club Teams**: Categorized by country and type
- **Player Nationality**: Track and filter by nationality
- **Venue & Tournament Support**: Real-world venues and tournaments
- **Real-Time Data**: Sync with ESPN for live matches and stats

---

## 6. Technical Features

- **Backend**: Node.js, Express, Prisma ORM
- **Database**: SQLite (dev), supports migration and seeding
- **Frontend**: React web app, React Native mobile app
- **Authentication**: JWT, bcrypt
- **Testing**: Jest, Supertest
- **Documentation**: API docs, scoring rules, business logic flows

---

## 7. Unique Features

- **Favourite Team Multiplier**: Strategic bonus not found in Dream11
- **Admin ESPN Sync**: Import real cricket data for authenticity
- **Flexible Contest System**: Play any match, any league, any time
- **Internationalization**: Designed for global cricket fans

---

## 8. File & Module Structure

- `src/controllers/` - All business logic (auth, contest, match, player, team, admin)
- `src/routes/` - API endpoints for all resources
- `src/middleware/` - Auth and admin protection
- `prisma/schema.prisma` - Database schema
- `react-frontend/` - Web app
- `react-native-app/` - Mobile app
- `docs/` - Documentation (scoring, flow, endpoints, ERD)

---

## 9. How to Use

1. Register/login as user or admin
2. Set favourite team for bonus
3. Join/create contests for any match
4. Build fantasy team (validate rules)
5. Track live scores and leaderboard
6. Admins manage data, sync ESPN, publish results

---

## 10. References

- See `docs/api_endpoints.md` for full API details
- See `docs/scoring_rules.md` for scoring formulas
- See `docs/fantasy_flow.md` for user journey and business logic
- See `docs/espn_integration.md` for ESPN sync features

# Fantasy Cricket Scoring Rules Reference

## 🌟 UNIQUE FEATURE: Favorite Team Multiplier

**Unlike Dream11, our app allows users to choose ONE favorite team per fantasy team.**

### How It Works:

1. **Select Favorite Team**: When creating a fantasy team, choose one favorite team
2. **1.25x Multiplier**: All players from that team get 1.25x points
3. **Strategic Choice**: Balance team selection with favorite team bonus
4. **Calculation Order**: Applied before captain/vice-captain multipliers

### Example Impact:

- Regular player with 80 points → 80 points
- Same player from favorite team → 80 × 1.25 = 100 points
- **20 extra points per player from favorite team!**

## Point Calculation Formula

### Base Scoring System (Dream11 Rules)

- **+1 point per run scored**
- **+4 bonus points per four hit**
- **+6 bonus points per six hit**

### Milestone Bonuses

- **+10 points for reaching 50 runs**
- **+20 points for reaching 100 runs**
- **Note: Bonuses are NOT cumulative** (century = +20 only, not +30)

### Favourite Team Multiplier

- **×1.25 multiplier** applied to TOTAL points if player is from user's favourite team
- Favourite team stored in `USERS.favourite_team_id`
- Applied AFTER calculating base + bonus points
- **Only affects players whose team matches user's favourite team**

### Captain and Vice-Captain Multipliers

- **Captain**: Earns **2x points**
- **Vice-Captain**: Earns **1.5x points**
- **Applied AFTER** all other calculations (base + bonuses + favourite team)
- Only ONE captain and ONE vice-captain per fantasy team

### Budget System

- **Fixed Credits**: Each user has a budget (e.g., 100 credits)
- **Player Values**: Each player assigned credit value based on skills/form
- **Budget Constraint**: Total cost of selected players must not exceed budget
- Player values updated periodically based on performance

## Calculation Examples

### Example 1: Regular Player (Not Captain/VC, Not Favourite Team)

```
Player Stats: 85 runs, 8 fours, 2 sixes
Base Points: 85 (runs)
Four Bonus: 8 × 1 = 8
Six Bonus: 2 × 2 = 4
Milestone: 10 (50+ runs)
Total: 85 + 8 + 4 + 10 = 107 points
```

### Example 2: Captain from Favourite Team

```
Player Stats: 85 runs, 8 fours, 2 sixes
Base Points: 85 (runs)
Four Bonus: 8 × 1 = 8
Six Bonus: 2 × 2 = 4
Milestone: 10 (50+ runs)
Subtotal: 107 points
Favourite Team Multiplier: 107 × 1.25 = 133.75 points
Captain Multiplier: 133.75 × 2 = 267.5 points
```

### Example 3: Vice-Captain Century Player

```
Player Stats: 105 runs, 12 fours, 3 sixes
Base Points: 105 (runs)
Four Bonus: 12 × 1 = 12
Six Bonus: 3 × 2 = 6
Milestone: 20 (100+ runs only - NOT cumulative)
Total: 105 + 12 + 6 + 20 = 143 points
Vice-Captain Multiplier: 143 × 1.5 = 214.5 points
```

## Implementation Guidelines

### Data Sources

- Runs, fours, sixes from `PLAYER_MATCH_STATS` table (tracked per match)
- Player team from `PLAYERS.team_id`
- User's favourite team from `USERS.favourite_team_id`
- **Stats are match-specific** - each entry in PLAYER_MATCH_STATS represents one player's performance in one match

### Calculation Logic

```javascript
function calculateFantasyPoints(
  playerStats,
  favouriteTeamId = null,
  isCaptain = false,
  isViceCaptain = false
) {
  const { runs = 0, fours = 0, sixes = 0, teamId } = playerStats;

  let points = 0;

  // Base points
  points += runs;

  // Boundary bonuses
  points += fours * 1;
  points += sixes * 2;

  // Milestone bonuses (NOT cumulative)
  if (runs >= 100) {
    points += 20; // Century bonus (overrides fifty)
  } else if (runs >= 50) {
    points += 10; // Fifty bonus
  }

  // Favourite team multiplier (applied to TOTAL points)
  if (favouriteTeamId && teamId === favouriteTeamId) {
    points *= 1.25;
  }

  // Captain/Vice-Captain multipliers (applied AFTER favourite team)
  if (isCaptain) {
    points *= 2; // Captain gets 2x points
  } else if (isViceCaptain) {
    points *= 1.5; // Vice-Captain gets 1.5x points
  }

  return Math.round(points * 100) / 100; // Round to 2 decimal places
}
```

### Team Selection Constraints

#### Stage-Based Limits (from MATCHES.stage)

- **"league"**: Maximum 3 players from any single real team
- **"semi"**: Maximum 4 players from any single real team
- **"final"**: Maximum 6 players from any single real team

#### Validation Rules

1. No duplicate players in fantasy team
2. Players must be from teams playing in the match
3. Respect stage-based team limits
4. One fantasy team per user per match
5. **Budget constraint**: Total player costs must not exceed user's credits
6. **Exactly ONE captain and ONE vice-captain** must be selected
7. Captain and vice-captain must be different players

### Leaderboard Calculation

1. Calculate individual player points using above formula
2. Sum all players in each fantasy team
3. Sort teams by total points (descending)
4. Assign ranks (1st, 2nd, 3rd, etc.)

## API Implementation Notes

### Required Joins for Point Calculation

```sql
-- Get fantasy team with player stats and favourite team info
SELECT
  ft.id as fantasy_team_id,
  ft.user_id,
  u.favourite_team_id,
  p.id as player_id,
  p.name as player_name,
  p.team_id,
  pms.runs,
  pms.fours,
  pms.sixes
FROM fantasy_teams ft
JOIN users u ON ft.user_id = u.id
JOIN fantasy_team_players ftp ON ft.id = ftp.fantasy_team_id
JOIN players p ON ftp.player_id = p.id
JOIN player_match_stats pms ON p.id = pms.player_id AND ft.match_id = pms.match_id
WHERE ft.match_id = ?
```

### Validation Queries

```sql
-- Check team limits for stage
SELECT p.team_id, COUNT(*) as player_count
FROM fantasy_team_players ftp
JOIN players p ON ftp.player_id = p.id
WHERE ftp.fantasy_team_id = ?
GROUP BY p.team_id
HAVING COUNT(*) > ? -- stage limit (3/4/6)
```
