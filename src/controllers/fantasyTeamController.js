// Fantasy team management controller
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all fantasy teams
const getAllFantasyTeams = async (req, res) => {
  try {
    const { matchId, userId } = req.query;
    
    let whereClause = {};
    
    if (matchId) {
      whereClause.matchId = matchId;
    }
    
    if (userId) {
      whereClause.userId = userId;
    }

    const fantasyTeams = await prisma.fantasyTeam.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        match: {
          select: {
            id: true,
            matchDate: true,
            stage: true,
            status: true,
            team1: { select: { name: true, shortCode: true } },
            team2: { select: { name: true, shortCode: true } }
          }
        },
        favouriteTeam: {
          select: {
            name: true,
            shortCode: true
          }
        },
        fantasyTeamPlayers: {
          include: {
            player: {
              select: {
                id: true,
                name: true,
                role: true,
                creditValue: true,
                team: {
                  select: {
                    name: true,
                    shortCode: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: fantasyTeams,
      count: fantasyTeams.length
    });

  } catch (error) {
    console.error('Error fetching fantasy teams:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create a fantasy team
const createFantasyTeam = async (req, res) => {
  try {
    const { name, matchId, favouriteTeamId, players } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Validate required fields
    if (!name || !matchId || !players || !Array.isArray(players)) {
      return res.status(400).json({
        success: false,
        message: 'Name, matchId, and players array are required'
      });
    }

    // Validate team size (exactly 11 players for cricket)
    if (players.length !== 11) {
      return res.status(400).json({
        success: false,
        message: 'Exactly 11 players required in fantasy team'
      });
    }

    // Get match details
    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        team1: true,
        team2: true
      }
    });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }

    // Calculate total credits used
    const playerIds = players.map(p => p.playerId);
    const playerDetails = await prisma.player.findMany({
      where: { id: { in: playerIds } }
    });

    const totalCredits = playerDetails.reduce((sum, player) => sum + player.creditValue, 0);

    if (totalCredits > 100) {
      return res.status(400).json({
        success: false,
        message: `Total credits exceed limit. Used: ${totalCredits}/100`
      });
    }

    // Create fantasy team
    const fantasyTeam = await prisma.fantasyTeam.create({
      data: {
        name,
        userId,
        matchId,
        favouriteTeamId,
        totalCreditsUsed: totalCredits,
        fantasyTeamPlayers: {
          create: players.map(player => ({
            playerId: player.playerId,
            isCaptain: player.isCaptain || false,
            isViceCaptain: player.isViceCaptain || false
          }))
        }
      },
      include: {
        fantasyTeamPlayers: {
          include: {
            player: {
              include: {
                team: true
              }
            }
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: fantasyTeam,
      message: 'Fantasy team created successfully'
    });

  } catch (error) {
    console.error('Error creating fantasy team:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get fantasy team details
const getFantasyTeamDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const fantasyTeam = await prisma.fantasyTeam.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        match: {
          include: {
            team1: { select: { name: true, shortCode: true } },
            team2: { select: { name: true, shortCode: true } }
          }
        },
        favouriteTeam: {
          select: {
            name: true,
            shortCode: true
          }
        },
        fantasyTeamPlayers: {
          include: {
            player: {
              include: {
                team: {
                  select: {
                    name: true,
                    shortCode: true
                  }
                },
                playerMatchStats: {
                  where: {
                    matchId: id
                  }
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

    // Calculate total fantasy points
    const totalPoints = fantasyTeam.fantasyTeamPlayers.reduce((sum, ftp) => {
      const playerStats = ftp.player.playerMatchStats[0];
      return sum + (playerStats?.fantasyPoints || 0);
    }, 0);

    res.json({
      success: true,
      data: {
        ...fantasyTeam,
        totalPoints
      }
    });

  } catch (error) {
    console.error('Error fetching fantasy team:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Get user's fantasy team for a specific match
const getUserFantasyTeamForMatch = async (req, res) => {
  try {
    const { userId, matchId } = req.params;

    const fantasyTeam = await prisma.fantasyTeam.findFirst({
      where: {
        userId,
        matchId
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        match: {
          include: {
            team1: { select: { name: true, shortCode: true } },
            team2: { select: { name: true, shortCode: true } }
          }
        },
        favouriteTeam: {
          select: {
            name: true,
            shortCode: true
          }
        },
        fantasyTeamPlayers: {
          include: {
            player: {
              include: {
                team: {
                  select: {
                    name: true,
                    shortCode: true
                  }
                },
                playerMatchStats: {
                  where: {
                    matchId
                  }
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
        message: 'No fantasy team found for this user and match'
      });
    }

    // Calculate total fantasy points
    const totalPoints = fantasyTeam.fantasyTeamPlayers.reduce((sum, ftp) => {
      const playerStats = ftp.player.playerMatchStats[0];
      return sum + (playerStats?.fantasyPoints || 0);
    }, 0);

    res.json({
      success: true,
      data: {
        ...fantasyTeam,
        totalPoints
      }
    });

  } catch (error) {
    console.error('Error fetching user fantasy team:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  getAllFantasyTeams,
  createFantasyTeam,
  getFantasyTeamDetails,
  getUserFantasyTeamForMatch
};
