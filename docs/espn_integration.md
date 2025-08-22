# ESPN Cricket API Integration

## Overview

The FPL (Fantasy Premier League Cricket) system integrates with ESPN Cricket API to fetch real-time cricket data including teams, players, matches, and statistics. This integration replaces mock data with authentic cricket information from ESPN's comprehensive cricket database.

## Features

### 🏏 Real Cricket Data

- **Teams**: Official team information, logos, and ESPN IDs
- **Players**: Comprehensive player profiles with photos, stats, and roles
- **Matches**: Live and upcoming cricket matches with detailed information
- **Series**: Tournament and series data for context

### 🔄 Data Synchronization

- **Full Sync**: Complete synchronization of all ESPN data
- **Selective Sync**: Individual synchronization of teams, players, or matches
- **Background Processing**: Automated sync with status tracking
- **Data Validation**: Ensures data integrity during import

### 🛡️ Admin Controls

- **Secure Access**: Admin-only endpoints with authentication
- **Preview Mode**: Preview ESPN data before importing
- **Credit Management**: Update player credit values based on real data
- **Statistics Dashboard**: Monitor integration status and coverage

## API Endpoints

### Data Synchronization

#### Full Sync

```http
POST /api/admin/espn/sync/full
Authorization: Bearer <admin_token>
```

Triggers complete synchronization of all ESPN data (teams, players, matches).

**Response:**

```json
{
  "success": true,
  "data": {
    "teamsSync": 20,
    "playersSync": { "syncedCount": 480, "skippedCount": 15 },
    "matchesSync": 45
  },
  "message": "ESPN data sync completed successfully"
}
```

#### Sync Teams Only

```http
POST /api/admin/espn/sync/teams
Authorization: Bearer <admin_token>
```

#### Sync Players Only

```http
POST /api/admin/espn/sync/players
Authorization: Bearer <admin_token>
```

#### Sync Matches Only

```http
POST /api/admin/espn/sync/matches?seriesId=12345
Authorization: Bearer <admin_token>
```

### Data Exploration

#### Get ESPN Series

```http
GET /api/admin/espn/series
Authorization: Bearer <admin_token>
```

Retrieves available cricket series/tournaments from ESPN.

#### Get Series Matches

```http
GET /api/admin/espn/matches/:seriesId
Authorization: Bearer <admin_token>
```

#### Preview Match Players

```http
GET /api/admin/espn/preview/match/:matchId
Authorization: Bearer <admin_token>
```

Preview players from a specific ESPN match before importing.

**Response:**

```json
{
  "success": true,
  "data": {
    "originalPlayers": [...],
    "transformedPlayers": [...]
  },
  "count": 22,
  "message": "ESPN match players preview generated"
}
```

### Management

#### Update Player Credits

```http
PUT /api/admin/espn/players/credits
Authorization: Bearer <admin_token>
```

Recalculates and updates player credit values based on ESPN data.

#### Get Integration Stats

```http
GET /api/admin/espn/stats
Authorization: Bearer <admin_token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "integration": {
      "teamsFromESPN": "20/20",
      "playersFromESPN": "480/500",
      "matchesFromESPN": "45/50",
      "espnCoverage": {
        "teams": 100,
        "players": 96,
        "matches": 90
      }
    },
    "lastSync": "2024-01-15T10:30:00.000Z",
    "syncStatus": { "inProgress": false, "lastError": null }
  }
}
```

#### Get Sync Status

```http
GET /api/admin/espn/status
Authorization: Bearer <admin_token>
```

## Database Schema Changes

### ESPN Integration Fields

The database schema has been enhanced to support ESPN data:

#### Teams Table

```prisma
model Team {
  id       Int     @id @default(autoincrement())
  name     String
  shortName String?
  espnId   String? @unique  // ESPN team identifier
  logo     String?
  // ... existing fields
}
```

#### Players Table

```prisma
model Player {
  id          Int     @id @default(autoincrement())
  name        String
  espnId      String? @unique  // ESPN player identifier
  headshot    String?          // Player photo from ESPN
  jersey      String?          // Jersey number
  age         Int?             // Player age
  experience  String?          // Career experience level
  // ... existing fields
}
```

#### Matches Table

```prisma
model Match {
  id          Int      @id @default(autoincrement())
  title       String
  espnId      String?  @unique  // ESPN match identifier
  venue       String?
  // ... existing fields
}
```

## Services Architecture

### ESPNCricketAPI Service

- **Purpose**: Direct integration with ESPN Cricket API
- **Methods**:
  - `getMatches(seriesId)`: Fetch matches for a series
  - `getPlayersFromMatch(matchId)`: Get players from specific match
  - `getAllActivePlayers()`: Retrieve all active cricket players
  - `transformPlayerForApp(espnPlayer)`: Transform ESPN data to app format
  - `calculateCreditValue(player)`: Calculate fantasy credit value

### ESPNDataSyncService

- **Purpose**: Synchronize ESPN data with local database
- **Methods**:
  - `syncTeams()`: Import teams from ESPN
  - `syncPlayers()`: Import players with deduplication
  - `syncMatches(seriesId)`: Import matches for series
  - `fullSync()`: Complete data synchronization
  - `getSyncStatus()`: Current sync operation status

## Data Transformation

### Player Data Mapping

ESPN player data is transformed to match the FPL system:

```javascript
// ESPN Player Data
{
  "id": "123456",
  "name": "Virat Kohli",
  "battingStyle": "Right hand",
  "bowlingStyle": "Right arm medium",
  "headshot": "https://espn.com/...",
  "experience": "15+ years"
}

// Transformed for FPL
{
  "espnId": "123456",
  "name": "Virat Kohli",
  "role": "BATSMAN",
  "headshot": "https://espn.com/...",
  "creditValue": 10.5,
  "experience": "15+ years"
}
```

### Credit Value Calculation

Player credit values are automatically calculated based on:

- **Experience Level**: More experienced players have higher values
- **Player Role**: All-rounders typically have higher values
- **ESPN Statistics**: Performance metrics influence pricing

## Error Handling

### Sync Failures

- **Network Issues**: Automatic retry with exponential backoff
- **Data Validation**: Skip invalid records, log for review
- **Rate Limiting**: Respect ESPN API rate limits
- **Partial Failures**: Continue sync for successful records

### Status Tracking

```javascript
{
  "inProgress": false,
  "lastSync": "2024-01-15T10:30:00.000Z",
  "lastError": null,
  "counters": {
    "successfulSyncs": 15,
    "failedSyncs": 2,
    "totalRecords": 1250
  }
}
```

## Best Practices

### 🕐 Sync Scheduling

- **Full Sync**: Weekly during off-peak hours
- **Player Updates**: Daily during active cricket seasons
- **Match Updates**: Before each match day
- **Manual Sync**: For immediate updates when needed

### 🔒 Security

- **Admin Only**: All ESPN endpoints require admin authentication
- **Rate Limiting**: Implement API call limits to respect ESPN's terms
- **Data Privacy**: Handle player data according to privacy regulations
- **Audit Trail**: Log all sync operations for accountability

### 📊 Monitoring

- **Sync Success Rate**: Track successful vs failed syncs
- **Data Coverage**: Monitor percentage of ESPN vs manual data
- **Performance**: Track sync duration and resource usage
- **Alerts**: Notify admins of sync failures or data inconsistencies

## Usage Examples

### Setting Up Initial Data

1. **Get ESPN Series**: `GET /api/admin/espn/series`
2. **Preview Matches**: `GET /api/admin/espn/matches/:seriesId`
3. **Full Sync**: `POST /api/admin/espn/sync/full`
4. **Verify Data**: `GET /api/admin/espn/stats`

### Regular Maintenance

1. **Check Status**: `GET /api/admin/espn/status`
2. **Sync New Players**: `POST /api/admin/espn/sync/players`
3. **Update Credits**: `PUT /api/admin/espn/players/credits`
4. **Monitor Coverage**: `GET /api/admin/espn/stats`

### Troubleshooting

1. **Preview Before Sync**: Use preview endpoints to validate data
2. **Selective Sync**: Use individual sync endpoints for problem areas
3. **Check Integration Stats**: Monitor ESPN data coverage percentages
4. **Review Error Logs**: Check sync status for detailed error information

## Future Enhancements

### 🔮 Planned Features

- **Live Score Updates**: Real-time match score synchronization
- **Player Performance Tracking**: Historical statistics integration
- **Automated Scheduling**: Cron-based sync scheduling
- **Webhook Integration**: ESPN event-driven updates
- **Advanced Analytics**: ESPN data for enhanced player insights

### 🏗️ Technical Improvements

- **Caching Layer**: Redis cache for frequently accessed ESPN data
- **Background Jobs**: Queue-based processing for large syncs
- **Data Validation**: Enhanced validation rules for ESPN data
- **Performance Optimization**: Bulk operations and batch processing
- **API Versioning**: Support for multiple ESPN API versions
