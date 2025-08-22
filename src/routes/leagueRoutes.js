// League routes
const express = require('express');
const router = express.Router();
const { 
  getAllLeagues, 
  getLeagueDetails, 
  createLeague, 
  updateLeague, 
  deleteLeague, 
  getLeagueCountries, 
  getLeagueTypes 
} = require('../controllers/leagueController');
const { protect, admin } = require('../middleware/auth');

// GET /leagues - List all leagues with filtering
router.get('/', getAllLeagues);

// GET /leagues/countries - Get all countries with leagues
router.get('/countries', getLeagueCountries);

// GET /leagues/types - Get all league types
router.get('/types', getLeagueTypes);

// GET /leagues/:id - Get league details
router.get('/:id', getLeagueDetails);

// POST /leagues - Create new league (Admin only)
router.post('/', protect, admin, createLeague);

// PUT /leagues/:id - Update league (Admin only)
router.put('/:id', protect, admin, updateLeague);

// DELETE /leagues/:id - Delete league (Admin only)
router.delete('/:id', protect, admin, deleteLeague);

module.exports = router;
