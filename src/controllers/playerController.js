const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all players with optional filtering
const getAllPlayers = async (req, res) => {
  try {
    const { teamId, role, search, nationality, country, teamType } = req.query;
    
    let whereClause = {};
    
    if (teamId) {
      whereClause.teamId = teamId;
    }
    
    if (role) {
      whereClause.role = role;
    }
    
    if (nationality) {
      whereClause.nationality = nationality;
    }
    
    if (search) {
      whereClause.name = {
        contains: search,
        mode: 'insensitive'
      };
    }

    // Filter by team properties
    if (country || teamType) {
      whereClause.team = {};
      if (country) {
        whereClause.team.country = country;
      }
      if (teamType) {
        whereClause.team.teamType = teamType;
      }
    }

    const players = await prisma.player.findMany({
      where: whereClause,
      include: {
        team: {
          select: {
            name: true,
            shortName: true,
            country: true,
            city: true,
            teamType: true,
            logoUrl: true
          }
        }
      },
      orderBy: [
        { creditValue: 'desc' },
        { name: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: players,
      count: players.length
    });

  } catch (error) {
    console.error('Error fetching players:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get player by ID
const getPlayerById = async (req, res) => {
  try {
    const { id } = req.params;

    const player = await prisma.player.findUnique({
      where: { id },
      include: {
        team: {
          select: {
            name: true,
            shortName: true,
            country: true,
            city: true,
            teamType: true,
            logoUrl: true
          }
        },
        playerMatchStats: {
          include: {
            match: {
              select: {
                startTime: true,
                team1: { 
                  select: { 
                    name: true, 
                    shortName: true 
                  } 
                },
                team2: { 
                  select: { 
                    name: true, 
                    shortName: true 
                  } 
                },
                status: true,
                venue: true,
                tournament: true
              }
            }
          },
          orderBy: {
            match: {
              startTime: 'desc'
            }
          },
          take: 10
        }
      }
    });

    if (!player) {
      return res.status(404).json({
        success: false,
        message: 'Player not found'
      });
    }

    // Calculate performance statistics
    const stats = player.playerMatchStats;
    const totalMatches = stats.length;
    
    const performanceStats = {
      totalMatches,
      averageFantasyPoints: totalMatches > 0 
        ? Math.round((stats.reduce((sum, stat) => sum + stat.fantasyPoints, 0) / totalMatches) * 100) / 100 
        : 0,
      totalRuns: stats.reduce((sum, stat) => sum + (stat.runs || 0), 0),
      totalWickets: stats.reduce((sum, stat) => sum + (stat.wickets || 0), 0),
      totalCatches: stats.reduce((sum, stat) => sum + (stat.catches || 0), 0),
      playingElevenAppearances: stats.filter(stat => stat.isInPlayingEleven).length
    };

    res.json({
      success: true,
      data: {
        ...player,
        performanceStats
      }
    });

  } catch (error) {
    console.error('Error fetching player:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get players for a specific match
const getMatchPlayers = async (req, res) => {
  try {
    const { matchId } = req.params;

    // First get the match to find the teams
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

    // Get players from both teams
    const players = await prisma.player.findMany({
      where: {
        OR: [
          { teamId: match.team1Id },
          { teamId: match.team2Id }
        ]
      },
      include: {
        team: {
          select: {
            name: true,
            shortCode: true,
            logoUrl: true
          }
        },
        playerMatchStats: {
          where: { matchId },
          select: {
            fantasyPoints: true,
            runs: true,
            wickets: true,
            catches: true,
            isInPlayingEleven: true
          }
        }
      },
      orderBy: [
        { team: { name: 'asc' } },
        { creditValue: 'desc' }
      ]
    });

    // Group players by team
    const team1Players = players.filter(p => p.teamId === match.team1Id);
    const team2Players = players.filter(p => p.teamId === match.team2Id);

    res.json({
      success: true,
      data: {
        match: {
          id: match.id,
          team1: match.team1,
          team2: match.team2,
          matchDate: match.matchDate,
          status: match.status
        },
        team1Players,
        team2Players,
        totalPlayers: players.length
      }
    });

  } catch (error) {
    console.error('Error fetching match players:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create new player (Admin only)
const createPlayer = async (req, res) => {
  try {
    const {
      name,
      teamId,
      role,
      nationality,
      creditValue,
      espnId,
      headshot,
      jersey,
      age,
      experience,
      battingStyle,
      bowlingStyle,
      biography
    } = req.body;

    // Validate required fields
    if (!name || !teamId || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, team ID, and role are required'
      });
    }

    // Validate role
    const validRoles = ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
      });
    }

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId }
    });

    if (!team) {
      return res.status(400).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if ESPN ID already exists (if provided)
    if (espnId) {
      const existingPlayer = await prisma.player.findUnique({
        where: { espnId }
      });

      if (existingPlayer) {
        return res.status(400).json({
          success: false,
          message: 'Player with this ESPN ID already exists'
        });
      }
    }

    const player = await prisma.player.create({
      data: {
        name,
        teamId,
        role,
        nationality: nationality || null,
        creditValue: creditValue || 8.0,
        espnId,
        headshot,
        jersey,
        age,
        experience,
        battingStyle: battingStyle || null,
        bowlingStyle: bowlingStyle || null,
        biography: biography || null
      },
      include: {
        team: {
          select: {
            name: true,
            shortName: true,
            country: true,
            city: true,
            teamType: true,
            logoUrl: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: player,
      message: 'Player created successfully'
    });

  } catch (error) {
    console.error('Error creating player:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update player (Admin only)
const updatePlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if player exists
    const existingPlayer = await prisma.player.findUnique({
      where: { id }
    });

    if (!existingPlayer) {
      return res.status(404).json({
        success: false,
        message: 'Player not found'
      });
    }

    // Validate role if being updated
    if (updateData.role) {
      const validRoles = ['Batsman', 'Bowler', 'All-rounder', 'Wicket-keeper'];
      if (!validRoles.includes(updateData.role)) {
        return res.status(400).json({
          success: false,
          message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
        });
      }
    }

    // If teamId is being updated, check if team exists
    if (updateData.teamId) {
      const team = await prisma.team.findUnique({
        where: { id: updateData.teamId }
      });

      if (!team) {
        return res.status(400).json({
          success: false,
          message: 'Team not found'
        });
      }
    }

    const player = await prisma.player.update({
      where: { id },
      data: updateData,
      include: {
        team: {
          select: {
            name: true,
            shortName: true,
            country: true,
            city: true,
            teamType: true,
            logoUrl: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: player,
      message: 'Player updated successfully'
    });

  } catch (error) {
    console.error('Error updating player:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get nationalities of players
const getPlayerNationalities = async (req, res) => {
  try {
    const nationalities = await prisma.player.findMany({
      where: {
        nationality: { not: null }
      },
      select: {
        nationality: true
      },
      distinct: ['nationality'],
      orderBy: {
        nationality: 'asc'
      }
    });

    res.json({
      success: true,
      data: nationalities.map(n => n.nationality).filter(Boolean)
    });

  } catch (error) {
    console.error('Error fetching player nationalities:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get player roles
const getPlayerRoles = async (req, res) => {
  try {
    const roles = await prisma.player.findMany({
      select: {
        role: true
      },
      distinct: ['role'],
      orderBy: {
        role: 'asc'
      }
    });

    res.json({
      success: true,
      data: roles.map(r => r.role)
    });

  } catch (error) {
    console.error('Error fetching player roles:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete player (Admin only)
const deletePlayer = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if player exists
    const existingPlayer = await prisma.player.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            playerMatchStats: true
          }
        }
      }
    });

    if (!existingPlayer) {
      return res.status(404).json({
        success: false,
        message: 'Player not found'
      });
    }

    // Check if player has match stats
    if (existingPlayer._count.playerMatchStats > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete player with existing match statistics. Please remove stats first.'
      });
    }

    await prisma.player.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Player deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting player:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getAllPlayers,
  getPlayerById,
  getMatchPlayers,
  createPlayer,
  updatePlayer,
  getPlayerNationalities,
  getPlayerRoles,
  deletePlayer
};
