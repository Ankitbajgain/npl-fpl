// Admin panel controller for fantasy cricket management
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Dashboard overview with system stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalTeams,
      totalMatches,
      totalPlayers,
      activeFantasyTeams,
      todayMatches
    ] = await Promise.all([
      prisma.user.count(),
      prisma.team.count(),
      prisma.match.count(),
      prisma.player.count(),
      prisma.fantasyTeam.count(),
      prisma.match.count({
        where: {
          startTime: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999))
          }
        }
      })
    ]);

    const recentActivity = await prisma.fantasyTeam.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        match: { 
          select: { 
            team1: { select: { name: true } },
            team2: { select: { name: true } },
            startTime: true
          }
        }
      }
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalTeams,
        totalMatches,
        totalPlayers,
        activeFantasyTeams,
        todayMatches
      },
      recentActivity
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats'
    });
  }
};

// User management - Get all users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', role = '' } = req.query;
    const skip = (page - 1) * limit;

    const whereClause = {
      AND: [
        search ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } }
          ]
        } : {},
        role ? { role: role } : {}
      ]
    };

    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          fantasyTeams: { select: { id: true } },
          favouriteTeam: { select: { name: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where: whereClause })
    ]);

    res.json({
      success: true,
      users: users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        favouriteTeam: user.favouriteTeam?.name || 'Not set',
        fantasyTeamsCount: user.fantasyTeams.length,
        createdAt: user.createdAt
      })),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / limit),
        totalItems: totalCount,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
};

// Update user role
const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be "user" or "admin"'
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: { id: true, name: true, email: true, role: true }
    });

    res.json({
      success: true,
      message: 'User role updated successfully',
      user: updatedUser
    });

  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role'
    });
  }
};

// Match management - Get all matches with admin controls
const getMatchesForAdmin = async (req, res) => {
  try {
    const { status = '', stage = '' } = req.query;

    const whereClause = {
      AND: [
        status ? { status } : {},
        stage ? { stage } : {}
      ]
    };

    const matches = await prisma.match.findMany({
      where: whereClause,
      include: {
        team1: true,
        team2: true,
        league: true,
        fantasyTeams: { select: { id: true } },
        playerStats: { 
          select: { 
            playerId: true,
            runs: true,
            fours: true,
            sixes: true,
            fantasyPoints: true
          }
        }
      },
      orderBy: { startTime: 'asc' }
    });

    res.json({
      success: true,
      matches: matches.map(match => ({
        id: match.id,
        team1: match.team1.name,
        team2: match.team2.name,
        league: match.league.name,
        startTime: match.startTime,
        status: match.status,
        stage: match.stage,
        fantasyTeamsCount: match.fantasyTeams.length,
        playerStatsEntered: match.playerStats.length > 0
      }))
    });

  } catch (error) {
    console.error('Get admin matches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch matches'
    });
  }
};

// Update match status
const updateMatchStatus = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { status } = req.body;

    if (!['scheduled', 'live', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be scheduled, live, completed, or cancelled'
      });
    }

    const updatedMatch = await prisma.match.update({
      where: { id: matchId },
      data: { status },
      include: {
        team1: true,
        team2: true
      }
    });

    res.json({
      success: true,
      message: 'Match status updated successfully',
      match: {
        id: updatedMatch.id,
        team1: updatedMatch.team1.name,
        team2: updatedMatch.team2.name,
        status: updatedMatch.status,
        startTime: updatedMatch.startTime
      }
    });

  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Match not found'
      });
    }
    console.error('Update match status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update match status'
    });
  }
};

// Player management - Get all players
const getAllPlayers = async (req, res) => {
  try {
    const { teamId = '', search = '' } = req.query;

    const whereClause = {
      AND: [
        teamId ? { teamId } : {},
        search ? { name: { contains: search, mode: 'insensitive' } } : {}
      ]
    };

    const players = await prisma.player.findMany({
      where: whereClause,
      include: {
        team: true,
        matchStats: {
          select: {
            matchId: true,
            runs: true,
            fours: true,
            sixes: true,
            fantasyPoints: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      players: players.map(player => ({
        id: player.id,
        name: player.name,
        role: player.role,
        team: player.team.name,
        creditValue: player.creditValue,
        totalMatches: player.matchStats.length,
        totalRuns: player.matchStats.reduce((sum, stat) => sum + stat.runs, 0),
        totalFantasyPoints: player.matchStats.reduce((sum, stat) => sum + stat.fantasyPoints, 0)
      }))
    });

  } catch (error) {
    console.error('Get players error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch players'
    });
  }
};

// Update player credit value
const updatePlayerCreditValue = async (req, res) => {
  try {
    const { playerId } = req.params;
    const { creditValue } = req.body;

    if (creditValue < 5 || creditValue > 15) {
      return res.status(400).json({
        success: false,
        message: 'Credit value must be between 5 and 15'
      });
    }

    const updatedPlayer = await prisma.player.update({
      where: { id: playerId },
      data: { creditValue: parseFloat(creditValue) },
      include: { team: true }
    });

    res.json({
      success: true,
      message: 'Player credit value updated successfully',
      player: {
        id: updatedPlayer.id,
        name: updatedPlayer.name,
        team: updatedPlayer.team.name,
        creditValue: updatedPlayer.creditValue
      }
    });

  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Player not found'
      });
    }
    console.error('Update player credit error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update player credit value'
    });
  }
};

// System logs and audit trail
const getSystemLogs = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    // Get recent activity across the system
    const [recentUsers, recentTeams, recentMatches] = await Promise.all([
      prisma.user.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, createdAt: true }
      }),
      prisma.fantasyTeam.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true } },
          match: { 
            select: { 
              team1: { select: { name: true } },
              team2: { select: { name: true } }
            }
          }
        }
      }),
      prisma.playerMatchStat.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          player: { select: { name: true } },
          match: { 
            select: { 
              team1: { select: { name: true } },
              team2: { select: { name: true } }
            }
          }
        }
      })
    ]);

    const logs = [
      ...recentUsers.map(user => ({
        type: 'user_registration',
        description: `New user registered: ${user.name}`,
        timestamp: user.createdAt,
        details: { userId: user.id, email: user.email }
      })),
      ...recentTeams.map(team => ({
        type: 'fantasy_team_created',
        description: `${team.user.name} created fantasy team for ${team.match.team1.name} vs ${team.match.team2.name}`,
        timestamp: team.createdAt,
        details: { teamId: team.id, userId: team.userId }
      })),
      ...recentMatches.map(stat => ({
        type: 'player_stats_updated',
        description: `Stats updated for ${stat.player.name} in ${stat.match.team1.name} vs ${stat.match.team2.name}`,
        timestamp: stat.createdAt,
        details: { playerId: stat.playerId, runs: stat.runs, points: stat.fantasyPoints }
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      success: true,
      logs: logs.slice(skip, skip + parseInt(limit)),
      totalLogs: logs.length
    });

  } catch (error) {
    console.error('Get system logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system logs'
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  getMatchesForAdmin,
  updateMatchStatus,
  getAllPlayers,
  updatePlayerCreditValue,
  getSystemLogs
};
