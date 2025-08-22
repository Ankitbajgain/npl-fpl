# Fantasy Cricket API Endpoints

## Base URL

```
http://localhost:3000/api
```

## 1. User Authentication

### Register New User

- **Method**: `POST`
- **Endpoint**: `/auth/register`
- **Description**: Register a new user
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "userId": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "jwt_token_here"
  }
  ```

### Login User

- **Method**: `POST`
- **Endpoint**: `/auth/login`
- **Description**: Login user
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "userId": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "jwt_token_here"
  }
  ```

## 2. User Favourite Team

### Get User's Favourite Team

- **Method**: `GET`
- **Endpoint**: `/users/:id/favourite-team`
- **Description**: Get user's favourite team
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "teamId": "team_1",
    "teamName": "Mumbai Indians"
  }
  ```

### Set User's Favourite Team

- **Method**: `PUT`
- **Endpoint**: `/users/:id/favourite-team`
- **Description**: Set or update user's favourite team
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "teamId": "team_1"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

## 3. Leagues

### List All Leagues

- **Method**: `GET`
- **Endpoint**: `/leagues`
- **Description**: List all leagues
- **Response**:
  ```json
  [
    {
      "id": "league_1",
      "name": "IPL 2024",
      "season": "2024"
    }
  ]
  ```

### Get League Details

- **Method**: `GET`
- **Endpoint**: `/leagues/:id`
- **Description**: Get league details
- **Response**:
  ```json
  {
    "id": "league_1",
    "name": "IPL 2024",
    "season": "2024",
    "startDate": "2024-03-01",
    "endDate": "2024-05-31"
  }
  ```

## 4. Matches

### List All Matches

- **Method**: `GET`
- **Endpoint**: `/matches`
- **Description**: List all matches
- **Query Parameters**: `stage` (optional) - filter by stage
- **Response**:
  ```json
  [
    {
      "id": "match_1",
      "leagueId": "league_1",
      "teamA": "Mumbai Indians",
      "teamB": "Chennai Super Kings",
      "startTime": "2024-03-15T14:30:00Z",
      "stage": "league"
    }
  ]
  ```

### Get Match Details

- **Method**: `GET`
- **Endpoint**: `/matches/:id`
- **Description**: Get match details
- **Response**:
  ```json
  {
    "id": "match_1",
    "leagueId": "league_1",
    "teams": [
      { "id": "team_1", "name": "Mumbai Indians" },
      { "id": "team_2", "name": "Chennai Super Kings" }
    ],
    "startTime": "2024-03-15T14:30:00Z",
    "stage": "league",
    "status": "completed"
  }
  ```

### Get Match Points

- **Method**: `GET`
- **Endpoint**: `/matches/:id/points`
- **Description**: Get points scored by players in a match
- **Response**:
  ```json
  [
    {
      "playerId": "player_1",
      "runs": 85,
      "fours": 8,
      "sixes": 2,
      "points": 107
    }
  ]
  ```

### Get Match Leaderboard

- **Method**: `GET`
- **Endpoint**: `/matches/:id/leaderboard`
- **Description**: Get leaderboard for a match
- **Response**:
  ```json
  [
    {
      "fantasyTeamId": "team_1",
      "userId": "user_1",
      "totalPoints": 245.5,
      "rank": 1
    }
  ]
  ```

## 5. Players

### List All Players

- **Method**: `GET`
- **Endpoint**: `/players`
- **Description**: List all players
- **Response**:
  ```json
  [
    {
      "id": "player_1",
      "name": "Rohit Sharma",
      "role": "Batsman",
      "teamId": "team_1"
    }
  ]
  ```

### Get Player Details

- **Method**: `GET`
- **Endpoint**: `/players/:id`
- **Description**: Get player details
- **Response**:
  ```json
  {
    "id": "player_1",
    "name": "Rohit Sharma",
    "role": "Batsman",
    "teamId": "team_1"
  }
  ```

## 6. Fantasy Teams

### Create Fantasy Team

- **Method**: `POST`
- **Endpoint**: `/fantasy-teams`
- **Description**: Create a fantasy team
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**:
  ```json
  {
    "name": "My Dream Team",
    "userId": "user_1",
    "matchId": "match_1",
    "stage": "league",
    "favouriteTeamId": "team_1",
    "players": [
      { "playerId": "player_1", "teamId": "team_1" },
      { "playerId": "player_2", "teamId": "team_2" }
    ]
  }
  ```
- **Response**:
  ```json
  {
    "teamId": "team_123",
    "name": "My Dream Team",
    "userId": "user_1",
    "players": [
      { "playerId": "player_1", "teamId": "team_1" },
      { "playerId": "player_2", "teamId": "team_2" }
    ]
  }
  ```

### Get Fantasy Team Details

- **Method**: `GET`
- **Endpoint**: `/fantasy-teams/:id`
- **Description**: Get fantasy team details
- **Response**:
  ```json
  {
    "teamId": "team_123",
    "name": "My Dream Team",
    "userId": "user_1",
    "players": [{ "playerId": "player_1", "teamId": "team_1" }],
    "totalPoints": 245.5
  }
  ```

### Get User's Fantasy Team for Match

- **Method**: `GET`
- **Endpoint**: `/fantasy-teams/user/:userId/match/:matchId`
- **Description**: Get user's fantasy team for a specific match
- **Response**:
  ```json
  {
    "teamId": "team_123",
    "players": [{ "playerId": "player_1", "teamId": "team_1" }],
    "totalPoints": 189.25
  }
  ```

## Validation Rules

### Fantasy Team Creation

- **Max players per real team based on stage**:
  - League: 3 players max
  - Semi: 4 players max
  - Final: 6 players max
- **Team size**: Maximum 11 players
- **No duplicate players** allowed
- **Players must be from teams playing in the match**

### Point Calculation

- **1 point per run**
- **+1 bonus per four**
- **+2 bonus per six**
- **+10 bonus for 50 runs**
- **+20 bonus for 100 runs** (NOT cumulative)
- **×1.25 multiplier** for favourite team players

### Leaderboard

- Sum points per fantasy team
- Sort descending by total points
- Assign ranks (1st, 2nd, 3rd, etc.)

## Error Handling

### HTTP Status Codes

- **200**: Success
- **201**: Created successfully
- **400**: Validation error with descriptive message
- **401**: Unauthorized request
- **404**: Resource not found
- **500**: Internal server error

### Error Response Format

```json
{
  "error": "Descriptive error message"
}
```

## Authentication

Most endpoints require authentication using JWT tokens:

```
Authorization: Bearer <your_jwt_token>
```

Obtain tokens via `/auth/login` or `/auth/register` endpoints.
