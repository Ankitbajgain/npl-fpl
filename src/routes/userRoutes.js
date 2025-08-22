// User routes
const express = require('express');
const router = express.Router();
const { 
  getUserFavoriteTeam, 
  updateUserFavoriteTeam, 
  getAvailableTeams,
  getFavoriteTeamStats
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// All user routes require authentication
router.use(protect);

// GET /users/favorite-team - Get current user's favorite team
router.get('/favorite-team', getUserFavoriteTeam);

// PUT /users/favorite-team - Set or update current user's favorite team
router.put('/favorite-team', updateUserFavoriteTeam);

// GET /users/teams - Get all teams available for favorite selection
router.get('/teams', getAvailableTeams);

// GET /users/favorite-team/stats - Get favorite team bonus statistics
router.get('/favorite-team/stats', getFavoriteTeamStats);

module.exports = router;
