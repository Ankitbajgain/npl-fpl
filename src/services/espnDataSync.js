const { PrismaClient } = require('@prisma/client');
const ESPNCricketAPI = require('./espnCricketAPI');

const prisma = new PrismaClient();
const espnAPI = new ESPNCricketAPI();

class ESPNDataSyncService {
  constructor() {
    this.lastSyncTime = null;
    this.syncInProgress = false;
  }

  // Sync teams from ESPN to database
  async syncTeams() {
    try {
      console.log('🔄 Syncing teams from ESPN...');
      const espnTeams = await espnAPI.getActiveTeams();
      
      let syncedCount = 0;
      
      for (const espnTeam of espnTeams) {
        try {
          await prisma.team.upsert({
            where: { 
              espnId: espnTeam.espnId 
            },
            update: {
              name: espnTeam.name,
              shortCode: espnTeam.shortName,
              logoUrl: espnTeam.logo,
              updatedAt: new Date()
            },
            create: {
              name: espnTeam.name,
              shortCode: espnTeam.shortName,
              logoUrl: espnTeam.logo,
              espnId: espnTeam.espnId
            }
          });
          
          syncedCount++;
        } catch (error) {
          console.error(`Failed to sync team ${espnTeam.name}:`, error.message);
        }
      }
      
      console.log(`✅ Synced ${syncedCount} teams from ESPN`);
      return syncedCount;
    } catch (error) {
      console.error('❌ Failed to sync teams:', error.message);
      throw error;
    }
  }

  // Sync players from ESPN to database
  async syncPlayers() {
    try {
      console.log('🔄 Syncing players from ESPN...');
      const espnPlayers = await espnAPI.getAllActivePlayers();
      
      let syncedCount = 0;
      let errorCount = 0;
      
      for (const espnPlayer of espnPlayers) {
        try {
          // Find the team in our database using ESPN ID
          const team = await prisma.team.findFirst({
            where: { 
              espnId: espnPlayer.teamId 
            }
          });
          
          if (!team) {
            console.warn(`Team not found for player ${espnPlayer.name} (ESPN Team ID: ${espnPlayer.teamId})`);
            errorCount++;
            continue;
          }
          
          const transformedPlayer = espnAPI.transformPlayerForApp(espnPlayer);
          
          await prisma.player.upsert({
            where: { 
              espnId: espnPlayer.espnId 
            },
            update: {
              name: transformedPlayer.name,
              role: transformedPlayer.role,
              creditValue: transformedPlayer.creditValue,
              teamId: team.id,
              headshot: transformedPlayer.headshot,
              jersey: transformedPlayer.jersey,
              age: transformedPlayer.age,
              experience: transformedPlayer.experience,
              updatedAt: new Date()
            },
            create: {
              name: transformedPlayer.name,
              role: transformedPlayer.role,
              creditValue: transformedPlayer.creditValue,
              teamId: team.id,
              espnId: espnPlayer.espnId,
              headshot: transformedPlayer.headshot,
              jersey: transformedPlayer.jersey,
              age: transformedPlayer.age,
              experience: transformedPlayer.experience
            }
          });
          
          syncedCount++;
        } catch (error) {
          console.error(`Failed to sync player ${espnPlayer.name}:`, error.message);
          errorCount++;
        }
      }
      
      console.log(`✅ Synced ${syncedCount} players from ESPN (${errorCount} errors)`);
      return { syncedCount, errorCount };
    } catch (error) {
      console.error('❌ Failed to sync players:', error.message);
      throw error;
    }
  }

  // Sync matches from ESPN to database
  async syncMatches(seriesId = null) {
    try {
      console.log('🔄 Syncing matches from ESPN...');
      const espnMatches = await espnAPI.getMatches(seriesId);
      
      let syncedCount = 0;
      
      for (const espnMatch of espnMatches) {
        try {
          if (!espnMatch.competitions || !espnMatch.competitions[0] || !espnMatch.competitions[0].competitors) {
            continue;
          }
          
          const competition = espnMatch.competitions[0];
          const competitors = competition.competitors;
          
          if (competitors.length !== 2) {
            continue; // Skip if not exactly 2 teams
          }
          
          // Find teams in our database
          const team1 = await prisma.team.findFirst({
            where: { espnId: competitors[0].team.id }
          });
          
          const team2 = await prisma.team.findFirst({
            where: { espnId: competitors[1].team.id }
          });
          
          if (!team1 || !team2) {
            console.warn(`Teams not found for match ${espnMatch.name}`);
            continue;
          }
          
          // Determine match format from name or venue
          let format = 'T20';
          const matchName = (espnMatch.name || '').toLowerCase();
          if (matchName.includes('odi') || matchName.includes('one day')) {
            format = 'OD';
          } else if (matchName.includes('test')) {
            format = 'Test';
          }
          
          // Determine stage (simplified)
          let stage = 'league';
          if (matchName.includes('final')) {
            stage = 'final';
          } else if (matchName.includes('semi')) {
            stage = 'semi';
          }
          
          // Get or create a default league
          let league = await prisma.league.findFirst({
            where: { name: 'ESPN Cricket' }
          });
          
          if (!league) {
            league = await prisma.league.create({
              data: {
                name: 'ESPN Cricket',
                description: 'Matches imported from ESPN Cricket API'
              }
            });
          }
          
          await prisma.match.upsert({
            where: { 
              espnId: espnMatch.id 
            },
            update: {
              matchDate: new Date(espnMatch.date),
              stage,
              format,
              status: this.mapESPNStatus(espnMatch.status?.type?.name),
              updatedAt: new Date()
            },
            create: {
              leagueId: league.id,
              team1Id: team1.id,
              team2Id: team2.id,
              matchDate: new Date(espnMatch.date),
              stage,
              format,
              status: this.mapESPNStatus(espnMatch.status?.type?.name),
              espnId: espnMatch.id
            }
          });
          
          syncedCount++;
        } catch (error) {
          console.error(`Failed to sync match ${espnMatch.name}:`, error.message);
        }
      }
      
      console.log(`✅ Synced ${syncedCount} matches from ESPN`);
      return syncedCount;
    } catch (error) {
      console.error('❌ Failed to sync matches:', error.message);
      throw error;
    }
  }

  // Map ESPN match status to our format
  mapESPNStatus(espnStatus) {
    if (!espnStatus) return 'upcoming';
    
    const status = espnStatus.toLowerCase();
    if (status.includes('final') || status.includes('complete')) {
      return 'completed';
    } else if (status.includes('live') || status.includes('progress')) {
      return 'live';
    } else {
      return 'upcoming';
    }
  }

  // Full sync - teams, players, and matches
  async fullSync() {
    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }
    
    try {
      this.syncInProgress = true;
      console.log('🚀 Starting full ESPN data sync...');
      
      const startTime = Date.now();
      
      // Step 1: Sync teams
      const teamCount = await this.syncTeams();
      
      // Step 2: Sync players
      const playerResult = await this.syncPlayers();
      
      // Step 3: Sync matches
      const matchCount = await this.syncMatches();
      
      const endTime = Date.now();
      const duration = (endTime - startTime) / 1000;
      
      this.lastSyncTime = new Date();
      
      const summary = {
        success: true,
        timestamp: this.lastSyncTime,
        duration: `${duration}s`,
        results: {
          teams: teamCount,
          players: playerResult.syncedCount,
          playerErrors: playerResult.errorCount,
          matches: matchCount
        }
      };
      
      console.log('🎉 Full sync completed successfully:', summary);
      return summary;
    } catch (error) {
      console.error('💥 Full sync failed:', error.message);
      throw error;
    } finally {
      this.syncInProgress = false;
    }
  }

  // Get sync status
  getSyncStatus() {
    return {
      lastSyncTime: this.lastSyncTime,
      syncInProgress: this.syncInProgress
    };
  }
}

module.exports = ESPNDataSyncService;
