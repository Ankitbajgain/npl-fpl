// League management controller
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get all leagues with filtering options
const getAllLeagues = async (req, res) => {
  try {
    const { country, leagueType, isActive, season } = req.query;
    
    const where = {};
    
    // Filter by country
    if (country) {
      where.country = country;
    }
    
    // Filter by league type (T20, ODI, Test, Franchise)
    if (leagueType) {
      where.leagueType = leagueType;
    }
    
    // Filter by active status
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    
    // Filter by season
    if (season) {
      where.season = season;
    }

    const leagues = await prisma.league.findMany({
      where,
      include: {
        _count: {
          select: {
            matches: true
          }
        }
      },
      orderBy: [
        { isActive: 'desc' },
        { startDate: 'desc' },
        { name: 'asc' }
      ]
    });

    // Transform data to include match count and status
    const transformedLeagues = leagues.map(league => {
      const now = new Date();
      let status = 'upcoming';
      
      if (now >= new Date(league.startDate) && now <= new Date(league.endDate)) {
        status = 'ongoing';
      } else if (now > new Date(league.endDate)) {
        status = 'completed';
      }

      return {
        ...league,
        status,
        matchCount: league._count.matches
      };
    });

    res.json({
      success: true,
      leagues: transformedLeagues
    });

  } catch (error) {
    console.error('Error fetching leagues:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get league details
const getLeagueDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const league = await prisma.league.findUnique({
      where: { id },
      include: {
        teams: {
          include: {
            _count: {
              select: {
                players: true
              }
            }
          }
        },
        matches: {
          include: {
            team1: true,
            team2: true
          },
          orderBy: {
            startTime: 'asc'
          }
        }
      }
    });

    if (!league) {
      return res.status(404).json({
        error: 'League not found'
      });
    }

    // Calculate league statistics
    const now = new Date();
    let status = 'upcoming';
    
    if (now >= new Date(league.startDate) && now <= new Date(league.endDate)) {
      status = 'ongoing';
    } else if (now > new Date(league.endDate)) {
      status = 'completed';
    }

    const leagueWithStats = {
      ...league,
      status,
      teamCount: league.teams.length,
      matchCount: league.matches.length,
      completedMatches: league.matches.filter(match => match.status === 'completed').length
    };

    res.json({
      success: true,
      league: leagueWithStats
    });

  } catch (error) {
    console.error('Error fetching league details:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Create a new league
const createLeague = async (req, res) => {
  try {
    const { 
      name, 
      shortName, 
      description, 
      country, 
      leagueType, 
      format, 
      season, 
      startDate, 
      endDate 
    } = req.body;

    // Validate required fields
    if (!name || !shortName || !leagueType || !season || !startDate || !endDate) {
      return res.status(400).json({
        error: 'Name, short name, league type, season, start date, and end date are required'
      });
    }

    // Validate date format and logic
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        error: 'Invalid date format'
      });
    }
    
    if (start >= end) {
      return res.status(400).json({
        error: 'Start date must be before end date'
      });
    }

    // Check if league name already exists for the same season
    const existingLeague = await prisma.league.findFirst({
      where: {
        name: name,
        season: season
      }
    });

    if (existingLeague) {
      return res.status(400).json({
        error: 'League with this name already exists for this season'
      });
    }

    // Validate league type
    const validLeagueTypes = ['T20', 'ODI', 'Test', 'Franchise'];
    if (!validLeagueTypes.includes(leagueType)) {
      return res.status(400).json({
        error: 'Invalid league type. Must be one of: T20, ODI, Test, Franchise'
      });
    }

    const league = await prisma.league.create({
      data: {
        name,
        shortName,
        description: description || null,
        country: country || null,
        leagueType,
        format: format || leagueType, // Default format to league type
        season,
        startDate: start,
        endDate: end,
        isActive: true
      }
    });

    res.status(201).json({
      success: true,
      league
    });

  } catch (error) {
    console.error('Error creating league:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Update league
const updateLeague = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      shortName, 
      description, 
      country, 
      leagueType, 
      format, 
      season, 
      startDate, 
      endDate,
      isActive 
    } = req.body;

    // Check if league exists
    const existingLeague = await prisma.league.findUnique({
      where: { id }
    });

    if (!existingLeague) {
      return res.status(404).json({
        error: 'League not found'
      });
    }

    const updateData = {};

    // Only update provided fields
    if (name !== undefined) {
      // Check if new name conflicts with existing league
      if (name !== existingLeague.name) {
        const nameConflict = await prisma.league.findFirst({
          where: {
            name: name,
            season: season || existingLeague.season,
            id: { not: id }
          }
        });

        if (nameConflict) {
          return res.status(400).json({
            error: 'League with this name already exists for this season'
          });
        }
      }
      updateData.name = name;
    }

    if (shortName !== undefined) updateData.shortName = shortName;
    if (description !== undefined) updateData.description = description;
    if (country !== undefined) updateData.country = country;
    if (season !== undefined) updateData.season = season;
    if (isActive !== undefined) updateData.isActive = isActive;

    if (leagueType !== undefined) {
      const validLeagueTypes = ['T20', 'ODI', 'Test', 'Franchise'];
      if (!validLeagueTypes.includes(leagueType)) {
        return res.status(400).json({
          error: 'Invalid league type. Must be one of: T20, ODI, Test, Franchise'
        });
      }
      updateData.leagueType = leagueType;
    }

    if (format !== undefined) updateData.format = format;

    // Handle date updates
    if (startDate !== undefined || endDate !== undefined) {
      const start = startDate ? new Date(startDate) : existingLeague.startDate;
      const end = endDate ? new Date(endDate) : existingLeague.endDate;
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({
          error: 'Invalid date format'
        });
      }
      
      if (start >= end) {
        return res.status(400).json({
          error: 'Start date must be before end date'
        });
      }

      if (startDate !== undefined) updateData.startDate = start;
      if (endDate !== undefined) updateData.endDate = end;
    }

    const updatedLeague = await prisma.league.update({
      where: { id },
      data: updateData
    });

    res.json({
      success: true,
      league: updatedLeague
    });

  } catch (error) {
    console.error('Error updating league:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Delete league
const deleteLeague = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if league exists
    const existingLeague = await prisma.league.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            teams: true,
            matches: true
          }
        }
      }
    });

    if (!existingLeague) {
      return res.status(404).json({
        error: 'League not found'
      });
    }

    // Check if league has associated data
    if (existingLeague._count.teams > 0 || existingLeague._count.matches > 0) {
      return res.status(400).json({
        error: 'Cannot delete league with associated teams or matches. Please remove them first.'
      });
    }

    await prisma.league.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'League deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting league:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get countries with leagues
const getLeagueCountries = async (req, res) => {
  try {
    const countries = await prisma.league.findMany({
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
    console.error('Error fetching league countries:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get league types in use
const getLeagueTypes = async (req, res) => {
  try {
    const leagueTypes = await prisma.league.findMany({
      select: {
        leagueType: true
      },
      distinct: ['leagueType'],
      orderBy: {
        leagueType: 'asc'
      }
    });

    res.json({
      success: true,
      leagueTypes: leagueTypes.map(lt => lt.leagueType)
    });

  } catch (error) {
    console.error('Error fetching league types:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

module.exports = {
  getAllLeagues,
  getLeagueDetails,
  createLeague,
  updateLeague,
  deleteLeague,
  getLeagueCountries,
  getLeagueTypes
};
