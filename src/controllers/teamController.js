// Player selection and team management controller
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Create/Update fantasy team for a contest
const createTeam = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { players, captainId, viceCaptainId } = req.body;
    const { userId } = req.user;

    // Validate players array
    if (!players || !Array.isArray(players) || players.length !== 11) {
      return res.status(400).json({
        error: 'Team must have exactly 11 players'
      });
    }

    // Validate captain and vice-captain
    if (!captainId || !viceCaptainId) {
      return res.status(400).json({
        error: 'Captain and vice-captain are required'
      });
    }

    if (captainId === viceCaptainId) {
      return res.status(400).json({
        error: 'Captain and vice-captain must be different players'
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
        error: 'Match not found'
      });
    }

    // Check if match has started
    if (new Date() > new Date(match.startTime)) {
      return res.status(400).json({
        error: 'Cannot create/update team after match has started'
      });
    }

    // Create or update fantasy team
    const fantasyTeam = await prisma.fantasyTeam.upsert({
      where: {
        userId_matchId: {
          userId: userId,
          matchId: matchId
        }
      },
      update: {
        captainId,
        viceCaptainId,
        players: {
          deleteMany: {},
          create: players.map(playerId => ({
            playerId: playerId
          }))
        }
      },
      create: {
        userId,
        matchId,
        captainId,
        viceCaptainId,
        players: {
          create: players.map(playerId => ({
            playerId: playerId
          }))
        }
      },
      include: {
        players: {
          include: {
            player: true
          }
        },
        captain: true,
        viceCaptain: true
      }
    });

    res.json({
      success: true,
      message: 'Fantasy team created/updated successfully',
      team: fantasyTeam
    });

  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get user's team for a contest
const getUserTeam = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { userId } = req.user;

    const team = await prisma.fantasyTeam.findUnique({
      where: {
        userId_matchId: {
          userId: userId,
          matchId: matchId
        }
      },
      include: {
        players: {
          include: {
            player: {
              include: {
                team: true
              }
            }
          }
        },
        captain: true,
        viceCaptain: true,
        match: true
      }
    });

    if (!team) {
      return res.status(404).json({
        error: 'No team found for this match'
      });
    }

    res.json({
      success: true,
      team
    });

  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get available players for selection
const getAvailablePlayers = async (req, res) => {
  try {
    const { matchId } = req.params;

    const match = await prisma.match.findUnique({
      where: { id: matchId },
      include: {
        team1: {
          include: {
            players: true
          }
        },
        team2: {
          include: {
            players: true
          }
        }
      }
    });

    if (!match) {
      return res.status(404).json({
        error: 'Match not found'
      });
    }

    const players = [
      ...match.team1.players,
      ...match.team2.players
    ];

    res.json({
      success: true,
      players,
      match: {
        id: match.id,
        team1: match.team1.name,
        team2: match.team2.name,
        startTime: match.startTime
      }
    });

  } catch (error) {
    console.error('Error fetching players:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Delete user's team
const deleteTeam = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { userId } = req.user;

    const deletedTeam = await prisma.fantasyTeam.delete({
      where: {
        userId_matchId: {
          userId: userId,
          matchId: matchId
        }
      }
    });

    res.json({
      success: true,
      message: 'Team deleted successfully'
    });

  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'Team not found'
      });
    }
    console.error('Error deleting team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

module.exports = {
  createTeam,
  getUserTeam,
  getAvailablePlayers,
  deleteTeam
};
