const axios = require('axios');

class ESPNCricketAPI {
  constructor() {
    this.baseURL = 'https://www.espncricinfo.com/ci/engine/match';
    this.apiBaseURL = 'https://hs-consumer-api.espncricinfo.com/v1/pages';
    this.timeout = 10000; // 10 seconds timeout
    
    // Configure axios instance
    this.client = axios.create({
      timeout: this.timeout,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
  }

  // Get current and upcoming cricket series/tournaments
  async getSeries() {
    try {
      // ESPN Cricinfo series endpoint
      const response = await this.client.get(`${this.apiBaseURL}/series/home`);
      
      if (response.data && response.data.content && response.data.content.recentSeries) {
        const series = response.data.content.recentSeries.map(s => ({
          id: s.objectId,
          name: s.title,
          description: s.description || '',
          startDate: s.startDate,
          endDate: s.endDate,
          status: s.status || 'upcoming'
        }));
        
        return series;
      }
      
      // Fallback to mock data if API structure changes
      return this.getMockSeries();
      
    } catch (error) {
      console.error('Error fetching series:', error.message);
      
      // Return mock data for development
      return this.getMockSeries();
    }
  }

  // Get matches for a specific series
  async getMatches(seriesId) {
    try {
      // Try ESPN Cricinfo matches endpoint
      const response = await this.client.get(`${this.apiBaseURL}/series/${seriesId}`);
      
      if (response.data && response.data.content && response.data.content.matches) {
        const matches = response.data.content.matches.map(match => ({
          id: match.objectId,
          name: match.title,
          status: match.status,
          startTime: match.startTime,
          venue: match.ground?.name || 'TBD',
          teams: match.teams || [],
          format: match.format || 'T20'
        }));
        
        return matches;
      }
      
      return this.getMockMatches(seriesId);
      
    } catch (error) {
      console.error('Error fetching matches:', error.message);
      return this.getMockMatches(seriesId);
    }
  }

  // Get players from a specific match
  async getPlayersFromMatch(matchId) {
    try {
      const response = await this.client.get(`${this.apiBaseURL}/match/${matchId}`);
      
      if (response.data && response.data.content) {
        const teams = response.data.content.teams || [];
        let allPlayers = [];
        
        teams.forEach(team => {
          if (team.players) {
            const teamPlayers = team.players.map(player => ({
              id: player.objectId,
              name: player.name,
              role: this.mapPlayerRole(player.role),
              team: team.name,
              teamId: team.objectId,
              battingStyle: player.battingStyle,
              bowlingStyle: player.bowlingStyle,
              headshot: player.headshot || null,
              jersey: player.jersey || null,
              age: player.age || null,
              experience: player.experience || 'Unknown'
            }));
            
            allPlayers = allPlayers.concat(teamPlayers);
          }
        });
        
        return allPlayers;
      }
      
      return this.getMockPlayers(matchId);
      
    } catch (error) {
      console.error('Error fetching match players:', error.message);
      return this.getMockPlayers(matchId);
    }
  }

  // Get all active cricket players (for general use)
  async getAllActivePlayers() {
    try {
      // This is a more complex query, for now return recent players
      const response = await this.client.get(`${this.apiBaseURL}/player/search?q=&type=player&active=true`);
      
      if (response.data && response.data.players) {
        return response.data.players.map(player => ({
          id: player.objectId,
          name: player.name,
          role: this.mapPlayerRole(player.role),
          team: player.team?.name || 'Unknown',
          teamId: player.team?.objectId || null,
          headshot: player.headshot || null,
          age: player.age || null,
          experience: player.experience || 'Unknown'
        }));
      }
      
      return this.getMockAllPlayers();
      
    } catch (error) {
      console.error('Error fetching all players:', error.message);
      return this.getMockAllPlayers();
    }
  }

  // Transform ESPN player data to FPL format
  transformPlayerForApp(espnPlayer) {
    return {
      espnId: espnPlayer.id.toString(),
      name: espnPlayer.name,
      role: this.mapPlayerRole(espnPlayer.role),
      headshot: espnPlayer.headshot,
      jersey: espnPlayer.jersey,
      age: espnPlayer.age,
      experience: espnPlayer.experience,
      creditValue: this.calculateCreditValue(espnPlayer)
    };
  }

  // Map ESPN player roles to FPL roles
  mapPlayerRole(espnRole) {
    if (!espnRole) return 'ALL_ROUNDER';
    
    const role = espnRole.toLowerCase();
    
    if (role.includes('batsman') || role.includes('batter')) return 'BATSMAN';
    if (role.includes('bowler')) return 'BOWLER';
    if (role.includes('wicket') || role.includes('keeper')) return 'WICKET_KEEPER';
    if (role.includes('all') || role.includes('rounder')) return 'ALL_ROUNDER';
    
    return 'ALL_ROUNDER'; // Default
  }

  // Calculate credit value based on player data
  calculateCreditValue(player) {
    let baseValue = 8.0;
    
    // Role-based pricing
    if (player.role === 'ALL_ROUNDER') baseValue = 9.5;
    if (player.role === 'WICKET_KEEPER') baseValue = 9.0;
    if (player.role === 'BATSMAN') baseValue = 8.5;
    if (player.role === 'BOWLER') baseValue = 8.0;
    
    // Experience modifier
    if (player.experience && typeof player.experience === 'string') {
      if (player.experience.includes('10+') || player.experience.includes('15+')) {
        baseValue += 2.0;
      } else if (player.experience.includes('5+')) {
        baseValue += 1.0;
      }
    }
    
    // Age modifier (peak years 25-32)
    if (player.age) {
      if (player.age >= 25 && player.age <= 32) {
        baseValue += 0.5;
      }
    }
    
    // Ensure value is within reasonable range
    return Math.min(Math.max(baseValue, 6.0), 12.0);
  }

  // Mock data methods for development/fallback
  getMockSeries() {
    return [
      {
        id: 'ipl-2024',
        name: 'Indian Premier League 2024',
        description: 'IPL Season 17',
        startDate: '2024-03-22',
        endDate: '2024-05-26',
        status: 'live'
      },
      {
        id: 'wt20-2024',
        name: 'ICC T20 World Cup 2024',
        description: 'T20 World Cup in USA and West Indies',
        startDate: '2024-06-01',
        endDate: '2024-06-29',
        status: 'upcoming'
      },
      {
        id: 'bbl-2024',
        name: 'Big Bash League 2024',
        description: 'BBL Season 13',
        startDate: '2024-12-15',
        endDate: '2025-01-27',
        status: 'upcoming'
      }
    ];
  }

  getMockMatches(seriesId) {
    return [
      {
        id: `${seriesId}-match-1`,
        name: 'Mumbai Indians vs Chennai Super Kings',
        status: 'upcoming',
        startTime: '2024-03-22T14:30:00Z',
        venue: 'Wankhede Stadium, Mumbai',
        teams: ['Mumbai Indians', 'Chennai Super Kings'],
        format: 'T20'
      },
      {
        id: `${seriesId}-match-2`,
        name: 'Royal Challengers Bangalore vs Delhi Capitals',
        status: 'upcoming',
        startTime: '2024-03-23T14:30:00Z',
        venue: 'M. Chinnaswamy Stadium, Bangalore',
        teams: ['Royal Challengers Bangalore', 'Delhi Capitals'],
        format: 'T20'
      }
    ];
  }

  getMockPlayers(matchId) {
    return [
      {
        id: 'player-1',
        name: 'Virat Kohli',
        role: 'batsman',
        team: 'Royal Challengers Bangalore',
        teamId: 'rcb',
        battingStyle: 'Right hand',
        bowlingStyle: 'Right arm medium',
        headshot: null,
        jersey: '18',
        age: 35,
        experience: '15+ years'
      },
      {
        id: 'player-2',
        name: 'MS Dhoni',
        role: 'wicket-keeper',
        team: 'Chennai Super Kings',
        teamId: 'csk',
        battingStyle: 'Right hand',
        bowlingStyle: null,
        headshot: null,
        jersey: '7',
        age: 42,
        experience: '20+ years'
      }
    ];
  }

  getMockAllPlayers() {
    return [
      {
        id: 'kohli-1',
        name: 'Virat Kohli',
        role: 'batsman',
        team: 'Royal Challengers Bangalore',
        teamId: 'rcb',
        headshot: null,
        age: 35,
        experience: '15+ years'
      },
      {
        id: 'dhoni-1',
        name: 'MS Dhoni',
        role: 'wicket-keeper',
        team: 'Chennai Super Kings',
        teamId: 'csk',
        headshot: null,
        age: 42,
        experience: '20+ years'
      },
      {
        id: 'rohit-1',
        name: 'Rohit Sharma',
        role: 'batsman',
        team: 'Mumbai Indians',
        teamId: 'mi',
        headshot: null,
        age: 36,
        experience: '15+ years'
      }
    ];
  }
}

module.exports = ESPNCricketAPI;
