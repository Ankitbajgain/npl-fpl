const express = require('express');
const router = express.Router();
const espnController = require('../controllers/espnController');
const { protect } = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

// All ESPN admin routes require authentication and admin privileges
router.use(protect);
router.use(adminMiddleware);

// ESPN Data Synchronization Routes

// POST /api/admin/espn/sync/full - Trigger full sync from ESPN API
router.post('/sync/full', espnController.triggerFullSync);

// POST /api/admin/espn/sync/teams - Sync only teams from ESPN
router.post('/sync/teams', espnController.syncTeams);

// POST /api/admin/espn/sync/players - Sync only players from ESPN
router.post('/sync/players', espnController.syncPlayers);

// POST /api/admin/espn/sync/matches - Sync only matches from ESPN
// Query: ?seriesId=<series_id> (optional)
router.post('/sync/matches', espnController.syncMatches);

// GET /api/admin/espn/status - Get current sync status
router.get('/status', espnController.getSyncStatus);

// ESPN Data Exploration Routes

// GET /api/admin/espn/series - Get available ESPN series/tournaments
router.get('/series', espnController.getESPNSeries);

// GET /api/admin/espn/matches/:seriesId - Get ESPN matches for a specific series
router.get('/matches/:seriesId', espnController.getESPNMatches);

// GET /api/admin/espn/preview/match/:matchId - Preview players from ESPN match
router.get('/preview/match/:matchId', espnController.previewMatchPlayers);

// ESPN Management Routes

// PUT /api/admin/espn/players/credits - Update player credit values based on ESPN data
router.put('/players/credits', espnController.updatePlayerCredits);

// GET /api/admin/espn/stats - Get ESPN integration statistics
router.get('/stats', espnController.getESPNStats);

module.exports = router;
