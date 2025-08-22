import api from './api';

export const authService = {
  // User Authentication
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  async register(name, email, password) {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user info
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Save user info
  saveUser(user, token) {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  }
};

export const matchService = {
  // Get all matches
  async getMatches(stage = null) {
    const response = await api.get('/matches', { params: { stage } });
    return response.data;
  },

  // Get match details
  async getMatchDetails(matchId) {
    const response = await api.get(`/matches/${matchId}`);
    return response.data;
  },

  // Get match leaderboard
  async getMatchLeaderboard(matchId) {
    const response = await api.get(`/matches/${matchId}/leaderboard`);
    return response.data;
  },

  // Get match player stats
  async getMatchPlayerStats(matchId) {
    const response = await api.get(`/matches/${matchId}/points`);
    return response.data;
  }
};

export const teamService = {
  // Get all teams
  async getTeams() {
    const response = await api.get('/teams');
    return response.data;
  },

  // Get team details
  async getTeamDetails(teamId) {
    const response = await api.get(`/teams/${teamId}`);
    return response.data;
  }
};

export const playerService = {
  // Get all players
  async getPlayers() {
    const response = await api.get('/players');
    return response.data;
  },

  // Get available players for a match
  async getAvailablePlayersForMatch(matchId) {
    const response = await api.get(`/teams/${matchId}/players`);
    return response.data;
  }
};

export const fantasyTeamService = {
  // Get all fantasy teams
  async getFantasyTeams() {
    const response = await api.get('/fantasy-teams');
    return response.data;
  },

  // Create fantasy team
  async createFantasyTeam(matchId, players, captainId, viceCaptainId) {
    const response = await api.post(`/teams/${matchId}`, {
      players,
      captainId,
      viceCaptainId
    });
    return response.data;
  },

  // Get user's team for a match
  async getUserTeam(matchId) {
    const response = await api.get(`/teams/${matchId}`);
    return response.data;
  },

  // Delete user's team
  async deleteTeam(matchId) {
    const response = await api.delete(`/teams/${matchId}`);
    return response.data;
  }
};

export const leaderboardService = {
  // Get global leaderboard
  async getGlobalLeaderboard() {
    const response = await api.get('/results/leaderboard');
    return response.data;
  },

  // Get user team stats
  async getUserTeamStats(userId) {
    const response = await api.get(`/results/user/${userId}/stats`);
    return response.data;
  }
};

// Admin Services
export const adminService = {
  // Match Management
  async updatePlayerStats(matchId, playerStats) {
    const response = await api.post(`/matches/${matchId}/data`, { playerStats });
    return response.data;
  },

  async updateFantasyPoints(matchId) {
    const response = await api.put(`/matches/${matchId}/points`);
    return response.data;
  },

  // User Management
  async getAllUsers() {
    const response = await api.get('/users');
    return response.data;
  },

  async updateUserRole(userId, role) {
    const response = await api.put(`/users/${userId}/role`, { role });
    return response.data;
  },

  // ESPN Integration
  async importESPNData() {
    const response = await api.post('/admin/espn/import');
    return response.data;
  },

  async syncESPNPlayers() {
    const response = await api.post('/admin/espn/sync-players');
    return response.data;
  }
};
