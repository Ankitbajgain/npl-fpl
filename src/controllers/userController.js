const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get user's current favorite team
const getUserFavoriteTeam = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        favouriteTeam: {
          select: {
            id: true,
            name: true,
            shortCode: true,
            logoUrl: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        favouriteTeam: user.favouriteTeam
      }
    });
  } catch (error) {
    console.error('Error fetching favorite team:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Update user's favorite team
const updateUserFavoriteTeam = async (req, res) => {
  try {
    const userId = req.user.id;
    const { teamId } = req.body;

    // Validate request
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: 'teamId is required'
      });
    }

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId }
    });

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Update user's favorite team
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { favouriteTeamId: teamId },
      include: {
        favouriteTeam: {
          select: {
            id: true,
            name: true,
            shortCode: true,
            logoUrl: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        user: {
          id: updatedUser.id,
          username: updatedUser.username,
          favouriteTeam: updatedUser.favouriteTeam
        }
      },
      message: 'Favorite team updated successfully'
    });
  } catch (error) {
    console.error('Error updating favorite team:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get all teams available for favorite selection
const getAvailableTeams = async (req, res) => {
  try {
    const teams = await prisma.team.findMany({
      select: {
        id: true,
        name: true,
        shortCode: true,
        logoUrl: true
      },
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: teams,
      message: 'Select one team as your favorite to get 1.25x points for all players from that team!'
    });
  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get user's favorite team statistics
const getFavoriteTeamStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { favouriteTeam: true }
    });

    if (!user || !user.favouriteTeam) {
      return res.status(404).json({
        success: false,
        message: 'No favorite team selected'
      });
    }

    // Get fantasy teams where user has players from favorite team
    const fantasyTeams = await prisma.fantasyTeam.findMany({
      where: { userId },
      include: {
        fantasyTeamPlayers: {
          where: {
            player: { teamId: user.favouriteTeamId }
          },
          include: {
            player: {
              include: {
                playerMatchStats: {
                  select: {
                    fantasyPoints: true,
                    match: {
                      select: {
                        matchDate: true,
                        status: true
                      }
                    }
                  }
                }
              }
            }
          }
        },
        match: {
          select: {
            id: true,
            matchDate: true,
            status: true,
            stage: true
          }
        }
      }
    });

    // Calculate favorite team bonus impact
    let totalBonusPoints = 0;
    let playersUsed = 0;
    let matchesPlayed = 0;

    fantasyTeams.forEach(ft => {
      if (ft.match.status === 'completed') {
        matchesPlayed++;
        ft.fantasyTeamPlayers.forEach(ftp => {
          playersUsed++;
          ftp.player.playerMatchStats.forEach(stat => {
            // Calculate bonus (25% of original points)
            const originalPoints = stat.fantasyPoints / 1.25; // Reverse the multiplier
            const bonusPoints = stat.fantasyPoints - originalPoints;
            totalBonusPoints += bonusPoints;
          });
        });
      }
    });

    res.json({
      success: true,
      data: {
        favouriteTeam: user.favouriteTeam,
        statistics: {
          totalBonusPoints: Math.round(totalBonusPoints * 100) / 100,
          playersUsedFromFavoriteTeam: playersUsed,
          matchesWithFavoriteTeamPlayers: matchesPlayed,
          averageBonusPerMatch: matchesPlayed > 0 ? Math.round((totalBonusPoints / matchesPlayed) * 100) / 100 : 0
        },
        message: `You've earned ${Math.round(totalBonusPoints * 100) / 100} bonus points from your favorite team!`
      }
    });
  } catch (error) {
    console.error('Error fetching favorite team stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getUserFavoriteTeam,
  updateUserFavoriteTeam,
  getAvailableTeams,
  getFavoriteTeamStats
};
