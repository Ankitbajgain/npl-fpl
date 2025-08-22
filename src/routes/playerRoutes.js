// Player routes
const express = require('express');
const router = express.Router();
const { 
  getAllPlayers, 
  getPlayerById, 
  createPlayer, 
  updatePlayer, 
  getMatchPlayers,
  getPlayerNationalities,
  getPlayerRoles,
  deletePlayer
} = require('../controllers/playerController');
const { protect, admin } = require('../middleware/auth');

// Public routes

// GET /players - List all players (with filtering)
router.get('/', getAllPlayers);

// GET /players/nationalities - Get all player nationalities
router.get('/nationalities', getPlayerNationalities);

// GET /players/roles - Get all player roles
router.get('/roles', getPlayerRoles);

// GET /players/:id - Get player details
router.get('/:id', getPlayerById);

// GET /players/match/:matchId - Get players for specific match
router.get('/match/:matchId', getMatchPlayers);

// Admin routes (require authentication and admin privileges)

// POST /players - Create new player (Admin only)
router.post('/', protect, admin, createPlayer);

// PUT /players/:id - Update player (Admin only)
router.put('/:id', protect, admin, updatePlayer);

// DELETE /players/:id - Delete player (Admin only)
router.delete('/:id', protect, admin, deletePlayer);

module.exports = router;
