// Results and leaderboard routes
const express = require('express');
const router = express.Router();
const { 
  getMatchLeaderboard,
  getUserTeamStats,
  updatePlayerStats,
  getMatchPlayerStats
} = require('../controllers/resultsController');
const { protect } = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

// Public routes

// GET /results/matches/:matchId/leaderboard - Get match leaderboard
router.get('/matches/:matchId/leaderboard', getMatchLeaderboard);

// Protected routes (require authentication)
router.use(protect);

// GET /results/matches/:matchId/teams/:fantasyTeamId - Get detailed team stats
router.get('/matches/:matchId/teams/:fantasyTeamId', getUserTeamStats);

// Admin routes (require admin privileges)
router.use(adminMiddleware);

// PUT /results/matches/:matchId/players/:playerId/stats - Update player stats
router.put('/matches/:matchId/players/:playerId/stats', updatePlayerStats);

// GET /results/matches/:matchId/stats - Get all player stats for match
router.get('/matches/:matchId/stats', getMatchPlayerStats);

module.exports = router;
