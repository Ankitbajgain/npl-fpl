# Favorite Team Feature API Documentation

## 🌟 Unique Feature: 1.25x Points for Favorite Team Players

This feature is **NOT available in Dream11** and makes your fantasy cricket app unique!

## Overview

Users can select one favorite team per fantasy team. All players from the chosen favorite team receive a **1.25x point multiplier**, providing a strategic advantage and encouraging team loyalty.

### Key Benefits:

- **25% bonus points** for all players from favorite team
- **Strategic depth**: Balance team selection with favorite team bonus
- **User engagement**: Encourages loyalty to specific teams
- **Competitive advantage**: Unique feature not found in other fantasy apps

## API Endpoints

### 1. Get Available Teams for Selection

```http
GET /api/users/teams
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "team_mumbai",
      "name": "Mumbai Indians",
      "shortCode": "MI",
      "logoUrl": "https://example.com/mi-logo.png"
    },
    {
      "id": "team_csk",
      "name": "Chennai Super Kings",
      "shortCode": "CSK",
      "logoUrl": "https://example.com/csk-logo.png"
    }
  ],
  "message": "Select one team as your favorite to get 1.25x points for all players from that team!"
}
```

### 2. Get Current Favorite Team

```http
GET /api/users/favorite-team
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "favouriteTeam": {
      "id": "team_mumbai",
      "name": "Mumbai Indians",
      "shortCode": "MI",
      "logoUrl": "https://example.com/mi-logo.png"
    }
  }
}
```

### 3. Set/Update Favorite Team

```http
PUT /api/users/favorite-team
Authorization: Bearer <token>
Content-Type: application/json

{
  "teamId": "team_mumbai"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "username": "john_doe",
      "favouriteTeam": {
        "id": "team_mumbai",
        "name": "Mumbai Indians",
        "shortCode": "MI",
        "logoUrl": "https://example.com/mi-logo.png"
      }
    }
  },
  "message": "Favorite team updated successfully"
}
```

### 4. Get Favorite Team Bonus Statistics

```http
GET /api/users/favorite-team/stats
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "favouriteTeam": {
      "id": "team_mumbai",
      "name": "Mumbai Indians",
      "shortCode": "MI"
    },
    "statistics": {
      "totalBonusPoints": 156.75,
      "playersUsedFromFavoriteTeam": 23,
      "matchesWithFavoriteTeamPlayers": 8,
      "averageBonusPerMatch": 19.59
    },
    "message": "You've earned 156.75 bonus points from your favorite team!"
  }
}
```

## Fantasy Team Creation with Favorite Team

### Example Request:

```http
POST /api/fantasy-teams
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Mumbai Warriors",
  "matchId": "match_123",
  "favouriteTeamId": "team_mumbai",
  "players": [
    {
      "playerId": "rohit_sharma",
      "isCaptain": true,
      "isViceCaptain": false
    },
    {
      "playerId": "bumrah",
      "isCaptain": false,
      "isViceCaptain": true
    },
    {
      "playerId": "hardik_pandya",
      "isCaptain": false,
      "isViceCaptain": false
    }
    // ... 8 more players
  ]
}
```

## Point Calculation Examples

### Scenario 1: Regular Player

```
Player: MS Dhoni (CSK - not user's favorite team)
Base Points: 80 points
Final Score: 80 points
```

### Scenario 2: Favorite Team Player

```
Player: Rohit Sharma (Mumbai Indians - user's favorite team)
Base Points: 80 points
Favorite Team Bonus: 80 × 1.25 = 100 points
Final Score: 100 points
Bonus Earned: 20 points
```

### Scenario 3: Favorite Team Captain

```
Player: Rohit Sharma (Mumbai Indians - favorite team + captain)
Base Points: 80 points
Favorite Team Bonus: 80 × 1.25 = 100 points
Captain Multiplier: 100 × 2 = 200 points
Final Score: 200 points
Total Bonus: 120 points (20 from favorite + 100 from captain)
```

### Scenario 4: Favorite Team Vice-Captain

```
Player: Bumrah (Mumbai Indians - favorite team + vice-captain)
Base Points: 60 points
Favorite Team Bonus: 60 × 1.25 = 75 points
Vice-Captain Multiplier: 75 × 1.5 = 112.5 points
Final Score: 112.5 points
Total Bonus: 52.5 points (15 from favorite + 37.5 from vice-captain)
```

## Strategic Considerations

### Advantages:

- **Guaranteed 25% bonus** on favorite team players
- **Stacks with captain/vice-captain** multipliers
- **No limit** on number of favorite team players in your squad
- **Applies to all formats** (T20, OD, Test)

### Trade-offs:

- **Team selection constraint**: May limit optimal player choices
- **Match dependency**: Only useful when favorite team is playing
- **Risk management**: Putting too many players from one team

### Best Practices:

1. **Choose popular teams** that play frequently
2. **Select 3-5 players** from favorite team for balanced risk
3. **Consider captain/vice-captain** from favorite team for maximum points
4. **Monitor team form** before selecting favorite team
5. **Balance with other strong players** for consistency

## Error Handling

### Invalid Team ID:

```json
{
  "success": false,
  "message": "Team not found"
}
```

### Missing Team ID:

```json
{
  "success": false,
  "message": "teamId is required"
}
```

### No Favorite Team Set:

```json
{
  "success": false,
  "message": "No favorite team selected"
}
```

## Implementation Notes

- Favorite team is set **per user**, not per fantasy team
- User can **change favorite team** anytime (affects future teams only)
- Multiplier is applied **before captain/vice-captain** bonuses
- Feature works across **all match formats** (T20, OD, Test)
- No additional cost or credit deduction for using favorite team players

This unique feature differentiates your app from Dream11 and adds an exciting strategic element to fantasy cricket!
