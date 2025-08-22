const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get leaderboard for a match
const getMatchLeaderboard = async (req, res) => {
  try {
    const { matchId } = req.params;

    // Get match details
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        team1: true,
        team2: true,
        league: true
      }
    });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Get all fantasy teams for this match
    const fantasyTeams = await prisma.fantasyTeam.findMany({
      where: { matchId },
      include: {
        user: {
          select: { id: true, username: true }
        },
        favouriteTeam: true,
        fantasyTeamPlayers: {
          include: {
            player: {
              include: {
                team: true,
                playerMatchStats: {
                  where: { matchId }
                }
              }
            }
          }
        }
      }
    });

    // Generate a simple leaderboard response
    const leaderboardData = fantasyTeams.map((fantasyTeam, index) => {
      // Calculate total points from player stats
      const totalPoints = fantasyTeam.fantasyTeamPlayers.reduce((sum, ftp) => {
        const playerStats = ftp.player.playerMatchStats[0];
        return sum + (playerStats?.fantasyPoints || 0);
      }, 0);

      return {
        fantasyTeamId: fantasyTeam.id,
        teamName: fantasyTeam.name,
        userId: fantasyTeam.user.id,
        username: fantasyTeam.user.username,
        totalPoints,
        rank: index + 1, // Will be recalculated after sorting
        favouriteTeam: fantasyTeam.favouriteTeam?.name || null
      };
    });

    // Sort by total points (descending) and update ranks
    leaderboardData.sort((a, b) => b.totalPoints - a.totalPoints);
    leaderboardData.forEach((team, index) => {
      team.rank = index + 1;
    });

    res.json({
      success: true,
      data: {
        match: {
          id: match.id,
          team1: match.team1.name,
          team2: match.team2.name,
          stage: match.stage,
          format: match.format || 'T20',
          matchDate: match.matchDate,
          status: match.status
        },
        leaderboard: leaderboardData
      }
    });
  } catch (error) {
    console.error('Error generating leaderboard:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get detailed player stats for a user's fantasy team
const getUserTeamStats = async (req, res) => {
  try {
    const { matchId, fantasyTeamId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Get fantasy team with player stats
    const fantasyTeam = await prisma.fantasyTeam.findFirst({
      where: { 
        id: fantasyTeamId,
        matchId,
        userId 
      },
      include: {
        match: true,
        favouriteTeam: true,
        fantasyTeamPlayers: {
          include: {
            player: {
              include: {
                team: true,
                playerMatchStats: {
                  where: { matchId }
                }
              }
            }
          }
        }
      }
    });

    if (!fantasyTeam) {
      return res.status(404).json({
        success: false,
        message: 'Fantasy team not found'
      });
    }

    // Calculate detailed stats for each player
    const detailedStats = fantasyTeam.fantasyTeamPlayers.map(ftp => {
      const playerStats = ftp.player.playerMatchStats[0];
      const fantasyPoints = playerStats?.fantasyPoints || 0;
      
      return {
        playerId: ftp.player.id,
        playerName: ftp.player.name,
        teamName: ftp.player.team.name,
        role: ftp.player.role,
        isCaptain: ftp.isCaptain,
        isViceCaptain: ftp.isViceCaptain,
        fantasyPoints,
        stats: playerStats || null
      };
    });

    res.json({
      success: true,
      data: {
        fantasyTeam: {
          id: fantasyTeam.id,
          name: fantasyTeam.name,
          totalCreditsUsed: fantasyTeam.totalCreditsUsed,
          maxCreditsAllowed: fantasyTeam.maxCreditsAllowed || 100
        },
        match: {
          id: fantasyTeam.match.id,
          format: fantasyTeam.match.format || 'T20',
          stage: fantasyTeam.match.stage,
          status: fantasyTeam.match.status
        },
        favouriteTeam: fantasyTeam.favouriteTeam?.name || null,
        players: detailedStats
      }
    });
  } catch (error) {
    console.error('Error fetching team stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update player match statistics (admin only)
const updatePlayerStats = async (req, res) => {
  try {
    const { matchId, playerId } = req.params;
    const statsData = req.body;

    // Simple stats update
    const updatedStats = await prisma.playerMatchStats.upsert({
      where: {
        playerId_matchId: {
          playerId,
          matchId
        }
      },
      update: {
        ...statsData
      },
      create: {
        playerId,
        matchId,
        ...statsData
      },
      include: {
        player: {
          include: { team: true }
        },
        match: true
      }
    });

    res.json({
      success: true,
      data: updatedStats,
      message: 'Player stats updated successfully'
    });
  } catch (error) {
    console.error('Error updating player stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get all player stats for a match (admin only)
const getMatchPlayerStats = async (req, res) => {
  try {
    const { matchId } = req.params;

    const playerStats = await prisma.playerMatchStats.findMany({
      where: { matchId },
      include: {
        player: {
          include: { team: true }
        }
      },
      orderBy: [
        { fantasyPoints: 'desc' },
        { player: { name: 'asc' } }
      ]
    });

    res.json({
      success: true,
      data: playerStats
    });
  } catch (error) {
    console.error('Error fetching match player stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getMatchLeaderboard,
  getUserTeamStats,
  updatePlayerStats,
  getMatchPlayerStats
};
