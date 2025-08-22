const { PrismaClient } = require('@prisma/client');
const ESPNDataSyncService = require('../services/espnDataSync');
const ESPNCricketAPI = require('../services/espnCricketAPI');

const prisma = new PrismaClient();
const syncService = new ESPNDataSyncService();
const espnAPI = new ESPNCricketAPI();

// Trigger full sync from ESPN API
const triggerFullSync = async (req, res) => {
  try {
    const result = await syncService.fullSync();
    
    res.json({
      success: true,
      data: result,
      message: 'ESPN data sync completed successfully'
    });
  } catch (error) {
    console.error('ESPN sync error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
      error: 'Failed to sync data from ESPN API'
    });
  }
};

// Sync only teams
const syncTeams = async (req, res) => {
  try {
    const teamCount = await syncService.syncTeams();
    
    res.json({
      success: true,
      data: { teamsSync: teamCount },
      message: `Successfully synced ${teamCount} teams from ESPN`
    });
  } catch (error) {
    console.error('Teams sync error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Sync only players
const syncPlayers = async (req, res) => {
  try {
    const result = await syncService.syncPlayers();
    
    res.json({
      success: true,
      data: result,
      message: `Successfully synced ${result.syncedCount} players from ESPN`
    });
  } catch (error) {
    console.error('Players sync error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Sync only matches
const syncMatches = async (req, res) => {
  try {
    const { seriesId } = req.query;
    const matchCount = await syncService.syncMatches(seriesId);
    
    res.json({
      success: true,
      data: { matchesSync: matchCount },
      message: `Successfully synced ${matchCount} matches from ESPN`
    });
  } catch (error) {
    console.error('Matches sync error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get sync status
const getSyncStatus = async (req, res) => {
  try {
    const status = syncService.getSyncStatus();
    
    // Get database counts
    const [teamCount, playerCount, matchCount] = await Promise.all([
      prisma.team.count(),
      prisma.player.count(),
      prisma.match.count()
    ]);
    
    // Get ESPN teams count
    const espnTeamCount = await prisma.team.count({
      where: { espnId: { not: null } }
    });
    
    // Get ESPN players count
    const espnPlayerCount = await prisma.player.count({
      where: { espnId: { not: null } }
    });
    
    res.json({
      success: true,
      data: {
        syncStatus: status,
        databaseStats: {
          totalTeams: teamCount,
          totalPlayers: playerCount,
          totalMatches: matchCount,
          espnTeams: espnTeamCount,
          espnPlayers: espnPlayerCount
        }
      }
    });
  } catch (error) {
    console.error('Status fetch error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get available ESPN series/tournaments
const getESPNSeries = async (req, res) => {
  try {
    const series = await espnAPI.getSeries();
    
    res.json({
      success: true,
      data: series,
      message: 'ESPN series/tournaments fetched successfully'
    });
  } catch (error) {
    console.error('ESPN series fetch error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get ESPN matches for a specific series
const getESPNMatches = async (req, res) => {
  try {
    const { seriesId } = req.params;
    const matches = await espnAPI.getMatches(seriesId);
    
    res.json({
      success: true,
      data: matches,
      count: matches.length,
      message: 'ESPN matches fetched successfully'
    });
  } catch (error) {
    console.error('ESPN matches fetch error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Preview players from a specific ESPN match before syncing
const previewMatchPlayers = async (req, res) => {
  try {
    const { matchId } = req.params;
    const players = await espnAPI.getPlayersFromMatch(matchId);
    
    // Transform players to show how they would appear in our system
    const transformedPlayers = players.map(player => 
      espnAPI.transformPlayerForApp(player)
    );
    
    res.json({
      success: true,
      data: {
        originalPlayers: players,
        transformedPlayers: transformedPlayers
      },
      count: players.length,
      message: 'ESPN match players preview generated'
    });
  } catch (error) {
    console.error('ESPN match players preview error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update player credit values based on ESPN data
const updatePlayerCredits = async (req, res) => {
  try {
    const updatedPlayers = await prisma.player.findMany({
      where: { espnId: { not: null } },
      include: { team: true }
    });
    
    let updateCount = 0;
    
    for (const player of updatedPlayers) {
      // Recalculate credit value based on current data
      const mockESPNPlayer = {
        experience: player.experience,
        position: player.role
      };
      
      const newCreditValue = espnAPI.calculateCreditValue(mockESPNPlayer);
      
      if (newCreditValue !== player.creditValue) {
        await prisma.player.update({
          where: { id: player.id },
          data: { creditValue: newCreditValue }
        });
        updateCount++;
      }
    }
    
    res.json({
      success: true,
      data: { updatedCount: updateCount },
      message: `Updated credit values for ${updateCount} players`
    });
  } catch (error) {
    console.error('Credit update error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get ESPN integration statistics
const getESPNStats = async (req, res) => {
  try {
    const [
      totalTeams,
      espnTeams,
      totalPlayers,
      espnPlayers,
      totalMatches,
      espnMatches,
      recentSyncs
    ] = await Promise.all([
      prisma.team.count(),
      prisma.team.count({ where: { espnId: { not: null } } }),
      prisma.player.count(),
      prisma.player.count({ where: { espnId: { not: null } } }),
      prisma.match.count(),
      prisma.match.count({ where: { espnId: { not: null } } }),
      prisma.player.findMany({
        where: { espnId: { not: null } },
        select: { updatedAt: true },
        orderBy: { updatedAt: 'desc' },
        take: 1
      })
    ]);
    
    const stats = {
      integration: {
        teamsFromESPN: `${espnTeams}/${totalTeams}`,
        playersFromESPN: `${espnPlayers}/${totalPlayers}`,
        matchesFromESPN: `${espnMatches}/${totalMatches}`,
        espnCoverage: {
          teams: Math.round((espnTeams / totalTeams) * 100),
          players: Math.round((espnPlayers / totalPlayers) * 100),
          matches: Math.round((espnMatches / totalMatches) * 100)
        }
      },
      lastSync: recentSyncs.length > 0 ? recentSyncs[0].updatedAt : null,
      syncStatus: syncService.getSyncStatus()
    };
    
    res.json({
      success: true,
      data: stats,
      message: 'ESPN integration statistics'
    });
  } catch (error) {
    console.error('ESPN stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  triggerFullSync,
  syncTeams,
  syncPlayers,
  syncMatches,
  getSyncStatus,
  getESPNSeries,
  getESPNMatches,
  previewMatchPlayers,
  updatePlayerCredits,
  getESPNStats
};
