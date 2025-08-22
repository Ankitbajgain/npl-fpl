// Team management routes
const express = require('express');
const router = express.Router();
const { 
  createTeam, 
  getUserTeam, 
  getAvailablePlayers, 
  deleteTeam 
} = require('../controllers/teamController');
const { protect } = require('../middleware/auth');

// All team routes require authentication
router.use(protect);

// GET /teams/players - Get available players for selection
router.get('/players', getAvailablePlayers);

// POST /teams/matches/:matchId - Create/Update team for match
router.post('/matches/:matchId', createTeam);

// GET /teams/matches/:matchId - Get user's team for match
router.get('/matches/:matchId', getUserTeam);

// DELETE /teams/matches/:matchId - Delete user's team
router.delete('/matches/:matchId', deleteTeam);

module.exports = router;
