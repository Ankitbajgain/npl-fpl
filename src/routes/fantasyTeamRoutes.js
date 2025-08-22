// Fantasy team routes
const express = require('express');
const router = express.Router();
const { 
  getAllFantasyTeams,
  createFantasyTeam, 
  getFantasyTeamDetails, 
  getUserFantasyTeamForMatch 
} = require('../controllers/fantasyTeamController');
const { protect } = require('../middleware/auth');

// GET /fantasy-teams - Get all fantasy teams (with optional filtering)
router.get('/', getAllFantasyTeams);

// POST /fantasy-teams - Create a fantasy team
router.post('/', protect, createFantasyTeam);

// GET /fantasy-teams/:id - Get fantasy team details
router.get('/:id', getFantasyTeamDetails);

// GET /fantasy-teams/user/:userId/match/:matchId - Get user's fantasy team for a match
router.get('/user/:userId/match/:matchId', getUserFantasyTeamForMatch);

module.exports = router;
