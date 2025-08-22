// Admin panel routes
const express = require('express');
const router = express.Router();

// Import middleware
const { protect, admin } = require('../middleware/auth');

// Import controllers
const adminController = require('../controllers/adminController');
const espnController = require('../controllers/espnController');
const matchController = require('../controllers/matchController');

// Apply authentication and admin middleware to all routes
router.use(protect);
router.use(admin);

// Dashboard routes
router.get('/dashboard/stats', adminController.getDashboardStats);
router.get('/logs', adminController.getSystemLogs);

// User management routes
router.get('/users', adminController.getAllUsers);
router.put('/users/:userId/role', adminController.updateUserRole);

// Match management routes
router.get('/matches', adminController.getMatchesForAdmin);
router.put('/matches/:matchId/status', adminController.updateMatchStatus);
router.post('/matches/:matchId/stats', matchController.enterMatchData);
router.put('/matches/:matchId/recalculate-points', matchController.updateFantasyPoints);

// Player management routes
router.get('/players', adminController.getAllPlayers);
router.put('/players/:playerId/credit-value', adminController.updatePlayerCreditValue);

// Data sync routes (ESPN integration)
router.post('/sync/full', espnController.triggerFullSync);
router.post('/sync/teams', espnController.syncTeams);
router.post('/sync/players', espnController.syncPlayers);
router.post('/sync/matches', espnController.syncMatches);
router.get('/sync/status', espnController.getSyncStatus);

// Export routes
module.exports = router;
