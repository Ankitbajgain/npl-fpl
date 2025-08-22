// Match data routes
const express = require('express');
const router = express.Router();
const { 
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
} = require('../controllers/matchController');
const { protect, admin } = require('../middleware/auth');

// Public routes

// GET /matches - List all matches with filtering
router.get('/', getMatches);

// GET /matches/venues - Get all venues
router.get('/venues', getVenues);

// GET /matches/tournaments - Get all tournaments
router.get('/tournaments', getTournaments);

// GET /matches/:id - Get match details
router.get('/:id', getMatchDetails);

// GET /matches/:id/data - Get match data
router.get('/:id/data', getMatchData);

// GET /matches/:id/points - Get points scored by players in a match
router.get('/:id/points', getMatchPoints);

// GET /matches/:id/leaderboard - Get leaderboard for a match
router.get('/:id/leaderboard', getMatchLeaderboard);

// Admin routes (require authentication and admin privileges)

// POST /matches - Create new match (Admin only)
router.post('/', protect, admin, createMatch);

// PUT /matches/:id - Update match (Admin only)
router.put('/:id', protect, admin, updateMatch);

// DELETE /matches/:id - Delete match (Admin only)
router.delete('/:id', protect, admin, deleteMatch);

// POST /matches/:matchId/data - Enter/Update match data (Admin only)
router.post('/:matchId/data', protect, admin, enterMatchData);

// PUT /matches/:matchId/points - Calculate and update fantasy points (Admin only)
router.put('/:matchId/points', protect, admin, updateFantasyPoints);

module.exports = router;
