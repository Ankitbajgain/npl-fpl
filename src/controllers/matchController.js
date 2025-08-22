// Match data entry and management controller
const { PrismaClient } = require('@prisma/client');
const { calculateFantasyPoints } = require('../utils/pointsCalculator');

const prisma = new PrismaClient();

// Enter/Update player performance data for a match
const enterMatchData = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { playerStats } = req.body; // Array of { playerId, runs, fours, sixes }

    // Validate input
    if (!playerStats || !Array.isArray(playerStats)) {
      return res.status(400).json({
        error: 'playerStats array is required'
      });
    }

    // Check if match exists
    const match = await prisma.match.findUnique({
      where: { id: matchId }
    });

    if (!match) {
      return res.status(404).json({
        error: 'Match not found'
      });
    }

    // Validate each player's stats
    for (const stats of playerStats) {
      const { playerId, runs, fours, sixes } = stats;
      
      if (!playerId) {
        return res.status(400).json({
          error: 'Each player stat must include playerId'
        });
      }

      // Ensure numeric values
      if (runs < 0 || fours < 0 || sixes < 0) {
        return res.status(400).json({
          error: 'Runs, fours, and sixes must be non-negative numbers'
        });
      }
    }

    // Update player stats for the match
    const updatedStats = [];
    for (const stats of playerStats) {
      const { playerId, runs, fours, sixes } = stats;
      const points = calculateFantasyPoints({ runs, fours, sixes });

      const playerStat = await prisma.playerMatchStat.upsert({
        where: {
          playerId_matchId: {
            playerId: playerId,
            matchId: matchId
          }
        },
        update: {
          runs: runs || 0,
          fours: fours || 0,
          sixes: sixes || 0,
          fantasyPoints: points
        },
        create: {
          playerId: playerId,
          matchId: matchId,
          runs: runs || 0,
          fours: fours || 0,
          sixes: sixes || 0,
          fantasyPoints: points
        },
        include: {
          player: true
        }
      });

      updatedStats.push(playerStat);
    }

    res.json({
      success: true,
      message: 'Match data updated successfully',
      stats: updatedStats
    });

  } catch (error) {
    console.error('Error entering match data:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get match details
const getMatchDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        team1: {
          include: {
            players: {
              select: {
                id: true,
                name: true,
                role: true,
                nationality: true,
                creditValue: true
              }
            }
          }
        },
        team2: {
          include: {
            players: {
              select: {
                id: true,
                name: true,
                role: true,
                nationality: true,
                creditValue: true
              }
            }
          }
        },
        league: true,
        playerMatchStats: {
          include: {
            player: {
              select: {
                id: true,
                name: true,
                role: true,
                team: {
                  select: {
                    name: true,
                    shortName: true
                  }
                }
              }
            }
          },
          orderBy: {
            fantasyPoints: 'desc'
          }
        }
      }
    });

    if (!match) {
      return res.status(404).json({
        error: 'Match not found'
      });
    }

    // Calculate match status
    const now = new Date();
    let calculatedStatus = 'upcoming';
    
    if (match.status === 'completed') {
      calculatedStatus = 'completed';
    } else if (now >= new Date(match.startTime)) {
      calculatedStatus = 'live';
    }

    // Add venue and tournament information
    const enhancedMatch = {
      ...match,
      calculatedStatus,
      hasStats: match.playerMatchStats.length > 0,
      venueInfo: match.venue ? {
        name: match.venue,
        city: match.venue.split(',')[1]?.trim() || null
      } : null
    };

    res.json({
      success: true,
      match: enhancedMatch
    });

  } catch (error) {
    console.error('Error fetching match details:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get points scored by players in a match
const getMatchPoints = async (req, res) => {
  try {
    const { id: matchId } = req.params;

    const playerStats = await prisma.playerMatchStat.findMany({
      where: { matchId },
      include: {
        player: {
          include: {
            team: true
          }
        }
      },
      orderBy: {
        fantasyPoints: 'desc'
      }
    });

    res.json({
      success: true,
      playerStats
    });

  } catch (error) {
    console.error('Error fetching match points:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get leaderboard for a match
const getMatchLeaderboard = async (req, res) => {
  try {
    const { id: matchId } = req.params;

    // Get all fantasy teams for this match with their points
    const fantasyTeams = await prisma.fantasyTeam.findMany({
      where: { matchId },
      include: {
        user: true,
        players: {
          include: {
            player: {
              include: {
                matchStats: {
                  where: { matchId }
                }
              }
            }
          }
        },
        captain: {
          include: {
            matchStats: {
              where: { matchId }
            }
          }
        },
        viceCaptain: {
          include: {
            matchStats: {
              where: { matchId }
            }
          }
        }
      }
    });

    // Calculate total points for each team
    const leaderboard = fantasyTeams.map(team => {
      let totalPoints = 0;
      
      // Add points from all players
      team.players.forEach(teamPlayer => {
        const playerStats = teamPlayer.player.matchStats[0];
        if (playerStats) {
          totalPoints += playerStats.fantasyPoints;
        }
      });

      // Add captain bonus (2x points)
      const captainStats = team.captain.matchStats[0];
      if (captainStats) {
        totalPoints += captainStats.fantasyPoints; // Additional points for captain
      }

      // Add vice-captain bonus (1.5x points)
      const viceCaptainStats = team.viceCaptain.matchStats[0];
      if (viceCaptainStats) {
        totalPoints += captainStats.fantasyPoints * 0.5; // Additional 0.5x for vice-captain
      }

      return {
        fantasyTeamId: team.id,
        userId: team.userId,
        username: team.user.username,
        totalPoints: parseFloat(totalPoints.toFixed(2))
      };
    }).sort((a, b) => b.totalPoints - a.totalPoints)
      .map((team, index) => ({
        ...team,
        rank: index + 1
      }));

    res.json({
      success: true,
      leaderboard
    });

  } catch (error) {
    console.error('Error generating leaderboard:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get live match data for a specific match
const getMatchData = async (req, res) => {
  try {
    const { matchId } = req.params;

    const matchData = await prisma.playerMatchStat.findMany({
      where: { matchId },
      include: {
        player: {
          include: {
            team: true
          }
        }
      }
    });

    if (!matchData.length) {
      return res.status(404).json({
        error: 'No match data found'
      });
    }

    res.json({
      success: true,
      matchData
    });

  } catch (error) {
    console.error('Error fetching match data:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Calculate and update fantasy points for all players in a match
const updateFantasyPoints = async (req, res) => {
  try {
    const { matchId } = req.params;

    const playerStats = await prisma.playerMatchStat.findMany({
      where: { matchId },
      include: {
        player: true
      }
    });

    if (!playerStats.length) {
      return res.status(404).json({
        error: 'No player stats found for this match'
      });
    }

    // Recalculate fantasy points for each player
    const updatedPlayers = [];
    for (const stat of playerStats) {
      const newPoints = calculateFantasyPoints({
        runs: stat.runs,
        fours: stat.fours,
        sixes: stat.sixes
      });

      const updatedStat = await prisma.playerMatchStat.update({
        where: {
          playerId_matchId: {
            playerId: stat.playerId,
            matchId: matchId
          }
        },
        data: {
          fantasyPoints: newPoints
        },
        include: {
          player: true
        }
      });

      updatedPlayers.push(updatedStat);
    }

    res.json({
      success: true,
      message: 'Fantasy points recalculated and updated',
      players: updatedPlayers
    });

  } catch (error) {
    console.error('Error updating fantasy points:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get all matches
const getMatches = async (req, res) => {
  try {
    const { 
      stage, 
      leagueId, 
      country, 
      venue, 
      tournament, 
      status, 
      teamId,
      startDate,
      endDate 
    } = req.query;

    const whereClause = {};

    // Filter by stage
    if (stage) {
      whereClause.stage = stage;
    }

    // Filter by league
    if (leagueId) {
      whereClause.leagueId = leagueId;
    }

    // Filter by venue
    if (venue) {
      whereClause.venue = {
        contains: venue,
        mode: 'insensitive'
      };
    }

    // Filter by tournament
    if (tournament) {
      whereClause.tournament = {
        contains: tournament,
        mode: 'insensitive'
      };
    }

    // Filter by status
    if (status) {
      whereClause.status = status;
    }

    // Filter by team participation
    if (teamId) {
      whereClause.OR = [
        { team1Id: teamId },
        { team2Id: teamId }
      ];
    }

    // Filter by league country
    if (country) {
      whereClause.league = {
        country: country
      };
    }

    // Filter by date range
    if (startDate || endDate) {
      whereClause.startTime = {};
      if (startDate) {
        whereClause.startTime.gte = new Date(startDate);
      }
      if (endDate) {
        whereClause.startTime.lte = new Date(endDate);
      }
    }

    const matches = await prisma.match.findMany({
      where: whereClause,
      include: {
        team1: {
          select: {
            id: true,
            name: true,
            shortName: true,
            country: true,
            teamType: true,
            logoUrl: true
          }
        },
        team2: {
          select: {
            id: true,
            name: true,
            shortName: true,
            country: true,
            teamType: true,
            logoUrl: true
          }
        },
        league: {
          select: {
            id: true,
            name: true,
            shortName: true,
            country: true,
            leagueType: true
          }
        },
        _count: {
          select: {
            playerMatchStats: true
          }
        }
      },
      orderBy: {
        startTime: 'desc'
      }
    });

    // Transform matches to include additional info
    const transformedMatches = matches.map(match => {
      const now = new Date();
      let matchStatus = 'upcoming';
      
      if (match.status === 'completed') {
        matchStatus = 'completed';
      } else if (now >= new Date(match.startTime)) {
        matchStatus = 'live';
      }

      return {
        ...match,
        calculatedStatus: matchStatus,
        hasStats: match._count.playerMatchStats > 0
      };
    });

    res.json({
      success: true,
      matches: transformedMatches,
      count: transformedMatches.length
    });

  } catch (error) {
    console.error('Error fetching matches:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Create a new match
const createMatch = async (req, res) => {
  try {
    const {
      team1Id,
      team2Id,
      leagueId,
      startTime,
      venue,
      tournament,
      stage
    } = req.body;

    // Validate required fields
    if (!team1Id || !team2Id || !leagueId || !startTime) {
      return res.status(400).json({
        error: 'Team 1, Team 2, League, and start time are required'
      });
    }

    // Validate that teams are different
    if (team1Id === team2Id) {
      return res.status(400).json({
        error: 'Team 1 and Team 2 must be different'
      });
    }

    // Check if teams exist
    const [team1, team2] = await Promise.all([
      prisma.team.findUnique({ where: { id: team1Id } }),
      prisma.team.findUnique({ where: { id: team2Id } })
    ]);

    if (!team1 || !team2) {
      return res.status(400).json({
        error: 'One or both teams not found'
      });
    }

    // Check if league exists
    const league = await prisma.league.findUnique({
      where: { id: leagueId }
    });

    if (!league) {
      return res.status(400).json({
        error: 'League not found'
      });
    }

    // Validate start time
    const matchStartTime = new Date(startTime);
    if (isNaN(matchStartTime.getTime())) {
      return res.status(400).json({
        error: 'Invalid start time format'
      });
    }

    const match = await prisma.match.create({
      data: {
        team1Id,
        team2Id,
        leagueId,
        startTime: matchStartTime,
        venue: venue || null,
        tournament: tournament || null,
        stage: stage || 'group',
        status: 'scheduled'
      },
      include: {
        team1: true,
        team2: true,
        league: true
      }
    });

    res.status(201).json({
      success: true,
      match
    });

  } catch (error) {
    console.error('Error creating match:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Update match
const updateMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      team1Id,
      team2Id,
      leagueId,
      startTime,
      venue,
      tournament,
      stage,
      status
    } = req.body;

    // Check if match exists
    const existingMatch = await prisma.match.findUnique({
      where: { id }
    });

    if (!existingMatch) {
      return res.status(404).json({
        error: 'Match not found'
      });
    }

    const updateData = {};

    // Validate and update team IDs
    if (team1Id !== undefined || team2Id !== undefined) {
      const newTeam1Id = team1Id || existingMatch.team1Id;
      const newTeam2Id = team2Id || existingMatch.team2Id;

      if (newTeam1Id === newTeam2Id) {
        return res.status(400).json({
          error: 'Team 1 and Team 2 must be different'
        });
      }

      // Check if teams exist
      const [team1, team2] = await Promise.all([
        prisma.team.findUnique({ where: { id: newTeam1Id } }),
        prisma.team.findUnique({ where: { id: newTeam2Id } })
      ]);

      if (!team1 || !team2) {
        return res.status(400).json({
          error: 'One or both teams not found'
        });
      }

      if (team1Id !== undefined) updateData.team1Id = team1Id;
      if (team2Id !== undefined) updateData.team2Id = team2Id;
    }

    // Validate and update league
    if (leagueId !== undefined) {
      const league = await prisma.league.findUnique({
        where: { id: leagueId }
      });

      if (!league) {
        return res.status(400).json({
          error: 'League not found'
        });
      }
      updateData.leagueId = leagueId;
    }

    // Validate and update start time
    if (startTime !== undefined) {
      const matchStartTime = new Date(startTime);
      if (isNaN(matchStartTime.getTime())) {
        return res.status(400).json({
          error: 'Invalid start time format'
        });
      }
      updateData.startTime = matchStartTime;
    }

    // Update other fields
    if (venue !== undefined) updateData.venue = venue;
    if (tournament !== undefined) updateData.tournament = tournament;
    if (stage !== undefined) updateData.stage = stage;
    if (status !== undefined) {
      const validStatuses = ['scheduled', 'live', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }
      updateData.status = status;
    }

    const updatedMatch = await prisma.match.update({
      where: { id },
      data: updateData,
      include: {
        team1: true,
        team2: true,
        league: true
      }
    });

    res.json({
      success: true,
      match: updatedMatch
    });

  } catch (error) {
    console.error('Error updating match:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Delete match
const deleteMatch = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if match exists
    const existingMatch = await prisma.match.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            playerMatchStats: true,
            fantasyTeams: true
          }
        }
      }
    });

    if (!existingMatch) {
      return res.status(404).json({
        error: 'Match not found'
      });
    }

    // Check if match has associated data
    if (existingMatch._count.playerMatchStats > 0 || existingMatch._count.fantasyTeams > 0) {
      return res.status(400).json({
        error: 'Cannot delete match with existing player stats or fantasy teams. Please remove them first.'
      });
    }

    await prisma.match.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Match deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting match:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get all venues
const getVenues = async (req, res) => {
  try {
    const venues = await prisma.match.findMany({
      where: {
        venue: { not: null }
      },
      select: {
        venue: true
      },
      distinct: ['venue'],
      orderBy: {
        venue: 'asc'
      }
    });

    res.json({
      success: true,
      venues: venues.map(v => v.venue).filter(Boolean)
    });

  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get all tournaments
const getTournaments = async (req, res) => {
  try {
    const tournaments = await prisma.match.findMany({
      where: {
        tournament: { not: null }
      },
      select: {
        tournament: true
      },
      distinct: ['tournament'],
      orderBy: {
        tournament: 'asc'
      }
    });

    res.json({
      success: true,
      tournaments: tournaments.map(t => t.tournament).filter(Boolean)
    });

  } catch (error) {
    console.error('Error fetching tournaments:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

module.exports = {
  enterMatchData,
  getMatchData,
  updateFantasyPoints,
  getMatches,
  getMatchDetails,
  getMatchPoints,
  getMatchLeaderboard,
  createMatch,
  updateMatch,
  deleteMatch,
  getVenues,
  getTournaments
};
