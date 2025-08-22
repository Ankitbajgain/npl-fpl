// Cricket team routes (not fantasy teams)
const express = require('express');
const router = express.Router();
const { 
  getAllTeams, 
  getTeamDetails, 
  createTeam, 
  updateTeam, 
  deleteTeam, 
  getTeamCountries, 
  getTeamTypes, 
  getTeamCities 
} = require('../controllers/cricketTeamController');
const { protect, admin } = require('../middleware/auth');

// GET /cricket-teams - List all cricket teams with filtering
router.get('/', getAllTeams);

// GET /cricket-teams/countries - Get all countries with teams
router.get('/countries', getTeamCountries);

// GET /cricket-teams/types - Get all team types
router.get('/types', getTeamTypes);

// GET /cricket-teams/cities - Get all cities with teams
router.get('/cities', getTeamCities);

// GET /cricket-teams/:id - Get team details
router.get('/:id', getTeamDetails);

// POST /cricket-teams - Create new cricket team (Admin only)
router.post('/', protect, admin, createTeam);

// PUT /cricket-teams/:id - Update cricket team (Admin only)
router.put('/:id', protect, admin, updateTeam);

// DELETE /cricket-teams/:id - Delete cricket team (Admin only)
router.delete('/:id', protect, admin, deleteTeam);

module.exports = router;
