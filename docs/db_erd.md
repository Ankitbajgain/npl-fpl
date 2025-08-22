# Database ERD Reference

## Entity Relationship Diagram

```
USERS {
    uuid id PK
    string username
    string email
    string password_hash
    uuid favourite_team_id FK
    timestamp created_at
    timestamp updated_at
}

TEAMS {
    uuid id PK
    string name
    string short_code
    string logo_url
    timestamp created_at
    timestamp updated_at
}

PLAYERS {
    uuid id PK
    string name
    string role  // "Batsman", "Bowler", "All-rounder"
    uuid team_id FK
    timestamp created_at
    timestamp updated_at
}

MATCHES {
    uuid id PK
    uuid league_id FK
    uuid team1_id FK
    uuid team2_id FK
    date match_date
    string stage // "league", "semi", "final"
    timestamp created_at
    timestamp updated_at
}

LEAGUES {
    uuid id PK
    string name
    date start_date
    date end_date
    timestamp created_at
    timestamp updated_at
}

FANTASY_TEAMS {
    uuid id PK
    uuid user_id FK
    uuid match_id FK
    string name
    timestamp created_at
    timestamp updated_at
}

FANTASY_TEAM_PLAYERS {
    uuid id PK
    uuid fantasy_team_id FK
    uuid player_id FK
    timestamp created_at
}

PLAYER_MATCH_STATS {
    uuid id PK
    uuid player_id FK
    uuid match_id FK
    int runs
    int fours
    int sixes
    timestamp created_at
}
```

## Key Relationships

- `USERS.favourite_team_id` → `TEAMS.id` (optional favourite team)
- `PLAYERS.team_id` → `TEAMS.id` (player belongs to team)
- `MATCHES.league_id` → `LEAGUES.id` (match in league)
- `MATCHES.team1_id, team2_id` → `TEAMS.id` (teams playing)
- `FANTASY_TEAMS.user_id` → `USERS.id` (user owns fantasy team)
- `FANTASY_TEAMS.match_id` → `MATCHES.id` (fantasy team for specific match)
- `FANTASY_TEAM_PLAYERS.fantasy_team_id` → `FANTASY_TEAMS.id`
- `FANTASY_TEAM_PLAYERS.player_id` → `PLAYERS.id`
- `PLAYER_MATCH_STATS.player_id` → `PLAYERS.id`
- `PLAYER_MATCH_STATS.match_id` → `MATCHES.id`

## Critical Fields for Logic

### Stage-Based Validation

- `MATCHES.stage` controls team selection limits:
  - "league" = max 3 players per team
  - "semi" = max 4 players per team
  - "final" = max 6 players per team

### Favourite Team Multiplier

- `USERS.favourite_team_id` used for 1.25x scoring boost
- Applied to players whose `PLAYERS.team_id` matches user's favourite

### Fantasy Points Source Data

- `PLAYER_MATCH_STATS.runs` = base points (1:1 ratio)
- `PLAYER_MATCH_STATS.fours` = bonus points (+1 each)
- `PLAYER_MATCH_STATS.sixes` = bonus points (+2 each)
- Milestone bonuses calculated from runs (50+ = +10, 100+ = +20)

### Team Composition

- `FANTASY_TEAM_PLAYERS` links users' selected players
- Unique constraint on (fantasy_team_id, player_id) prevents duplicates
- Validation must check player limits per real team based on match stage
