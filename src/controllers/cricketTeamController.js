// Cricket team management controller (not fantasy teams)
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all cricket teams with filtering
const getAllTeams = async (req, res) => {
  try {
    const { country, teamType, city } = req.query;
    
    const where = {};
    
    // Filter by country
    if (country) {
      where.country = country;
    }
    
    // Filter by team type (National, Franchise, Club)
    if (teamType) {
      where.teamType = teamType;
    }
    
    // Filter by city
    if (city) {
      where.city = city;
    }

    const teams = await prisma.team.findMany({
      where,
      include: {
        _count: {
          select: {
            players: true,
            homeMatches: true,
            awayMatches: true
          }
        }
      },
      orderBy: [
        { teamType: 'asc' },
        { country: 'asc' },
        { name: 'asc' }
      ]
    });

    // Transform data to include match count and additional info
    const transformedTeams = teams.map(team => ({
      ...team,
      playerCount: team._count.players,
      totalMatches: team._count.homeMatches + team._count.awayMatches
    }));

    res.json({
      success: true,
      teams: transformedTeams
    });

  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get team details
const getTeamDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        players: {
          orderBy: [
            { role: 'asc' },
            { name: 'asc' }
          ]
        },
        team1Matches: {
          include: {
            team2: true
          },
          orderBy: {
            startTime: 'desc'
          },
          take: 10
        },
        team2Matches: {
          include: {
            team1: true
          },
          orderBy: {
            startTime: 'desc'
          },
          take: 10
        }
      }
    });

    if (!team) {
      return res.status(404).json({
        error: 'Team not found'
      });
    }

    // Combine and sort recent matches
    const allMatches = [
      ...team.team1Matches.map(match => ({
        ...match,
        opponent: match.team2,
        isHome: true
      })),
      ...team.team2Matches.map(match => ({
        ...match,
        opponent: match.team1,
        isHome: false
      }))
    ].sort((a, b) => new Date(b.startTime) - new Date(a.startTime)).slice(0, 10);

    const teamWithMatches = {
      ...team,
      recentMatches: allMatches
    };

    delete teamWithMatches.team1Matches;
    delete teamWithMatches.team2Matches;

    res.json({
      success: true,
      team: teamWithMatches
    });

  } catch (error) {
    console.error('Error fetching team details:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Create a new cricket team
const createTeam = async (req, res) => {
  try {
    const { 
      name, 
      shortName, 
      city, 
      country, 
      teamType,
      logoUrl,
      description 
    } = req.body;

    // Validate required fields
    if (!name || !shortName || !teamType) {
      return res.status(400).json({
        error: 'Name, short name, and team type are required'
      });
    }

    // Validate team type
    const validTeamTypes = ['National', 'Franchise', 'Club'];
    if (!validTeamTypes.includes(teamType)) {
      return res.status(400).json({
        error: 'Invalid team type. Must be one of: National, Franchise, Club'
      });
    }

    // Check if team name already exists
    const existingTeam = await prisma.team.findFirst({
      where: {
        OR: [
          { name: name },
          { shortName: shortName }
        ]
      }
    });

    if (existingTeam) {
      return res.status(400).json({
        error: 'Team with this name or short name already exists'
      });
    }

    const team = await prisma.team.create({
      data: {
        name,
        shortName,
        city: city || null,
        country: country || null,
        teamType,
        logoUrl: logoUrl || null,
        description: description || null
      }
    });

    res.status(201).json({
      success: true,
      team
    });

  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Update cricket team
const updateTeam = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      shortName, 
      city, 
      country, 
      teamType,
      logoUrl,
      description 
    } = req.body;

    // Check if team exists
    const existingTeam = await prisma.team.findUnique({
      where: { id }
    });

    if (!existingTeam) {
      return res.status(404).json({
        error: 'Team not found'
      });
    }

    const updateData = {};

    // Only update provided fields
    if (name !== undefined) {
      // Check if new name conflicts with existing team
      if (name !== existingTeam.name) {
        const nameConflict = await prisma.team.findFirst({
          where: {
            name: name,
            id: { not: id }
          }
        });

        if (nameConflict) {
          return res.status(400).json({
            error: 'Team with this name already exists'
          });
        }
      }
      updateData.name = name;
    }

    if (shortName !== undefined) {
      // Check if new short name conflicts with existing team
      if (shortName !== existingTeam.shortName) {
        const shortNameConflict = await prisma.team.findFirst({
          where: {
            shortName: shortName,
            id: { not: id }
          }
        });

        if (shortNameConflict) {
          return res.status(400).json({
            error: 'Team with this short name already exists'
          });
        }
      }
      updateData.shortName = shortName;
    }

    if (city !== undefined) updateData.city = city;
    if (country !== undefined) updateData.country = country;
    if (logoUrl !== undefined) updateData.logoUrl = logoUrl;
    if (description !== undefined) updateData.description = description;

    if (teamType !== undefined) {
      const validTeamTypes = ['National', 'Franchise', 'Club'];
      if (!validTeamTypes.includes(teamType)) {
        return res.status(400).json({
          error: 'Invalid team type. Must be one of: National, Franchise, Club'
        });
      }
      updateData.teamType = teamType;
    }

    const updatedTeam = await prisma.team.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      team: updatedTeam
    });

  } catch (error) {
    console.error('Error updating team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Delete cricket team
const deleteTeam = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if team exists
    const existingTeam = await prisma.team.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            players: true,
            homeMatches: true,
            awayMatches: true
          }
        }
      }
    });

    if (!existingTeam) {
      return res.status(404).json({
        error: 'Team not found'
      });
    }

    // Check if team has associated data
    const totalMatches = existingTeam._count.homeMatches + existingTeam._count.awayMatches;
    if (existingTeam._count.players > 0 || totalMatches > 0) {
      return res.status(400).json({
        error: 'Cannot delete team with associated players or matches. Please remove them first.'
      });
    }

    await prisma.team.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Team deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get countries with teams
const getTeamCountries = async (req, res) => {
  try {
    const countries = await prisma.team.findMany({
      where: {
        country: { not: null }
      },
      select: {
        country: true
      },
      distinct: ['country'],
      orderBy: {
        country: 'asc'
      }
    });

    res.json({
      success: true,
      countries: countries.map(c => c.country).filter(Boolean)
    });

  } catch (error) {
    console.error('Error fetching team countries:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get team types in use
const getTeamTypes = async (req, res) => {
  try {
    const teamTypes = await prisma.team.findMany({
      select: {
        teamType: true
      },
      distinct: ['teamType'],
      orderBy: {
        teamType: 'asc'
      }
    });

    res.json({
      success: true,
      teamTypes: teamTypes.map(tt => tt.teamType)
    });

  } catch (error) {
    console.error('Error fetching team types:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get cities with teams
const getTeamCities = async (req, res) => {
  try {
    const { country } = req.query;
    
    const where = {
      city: { not: null }
    };
    
    if (country) {
      where.country = country;
    }

    const cities = await prisma.team.findMany({
      where,
      select: {
        city: true,
        country: true
      },
      distinct: ['city'],
      orderBy: {
        city: 'asc'
      }
    });

    res.json({
      success: true,
      cities: cities.map(c => ({
        city: c.city,
        country: c.country
      })).filter(c => c.city)
    });

  } catch (error) {
    console.error('Error fetching team cities:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

module.exports = {
  getAllTeams,
  getTeamDetails,
  createTeam,
  updateTeam,
  deleteTeam,
  getTeamCountries,
  getTeamTypes,
  getTeamCities
};
