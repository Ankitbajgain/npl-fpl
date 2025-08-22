// Entry point for the Fantasy Cricket Pro application
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const leagueRoutes = require('./routes/leagueRoutes');
const matchRoutes = require('./routes/matchRoutes');
const playerRoutes = require('./routes/playerRoutes');
const fantasyTeamRoutes = require('./routes/fantasyTeamRoutes');
const teamRoutes = require('./routes/teamRoutes');
const cricketTeamRoutes = require('./routes/cricketTeamRoutes');
const resultsRoutes = require('./routes/resultsRoutes');
const espnRoutes = require('./routes/espnRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('public'));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leagues', leagueRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/fantasy-teams', fantasyTeamRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/cricket-teams', cricketTeamRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/admin/espn', espnRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Fantasy Cricket Pro API is running',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Fantasy Cricket Pro API - International Cricket Fantasy Platform',
    version: '2.0.0',
    features: [
      'Multi-league support (IPL, BBL, CPL, PSL, International)',
      'International team and player management',
      'Advanced filtering and search',
      'Real-time match updates',
      'Fantasy team management'
    ],
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      leagues: '/api/leagues',
      matches: '/api/matches',
      players: '/api/players',
      fantasyTeams: '/api/fantasy-teams',
      teams: '/api/teams',
      cricketTeams: '/api/cricket-teams',
      results: '/api/results',
      espnAdmin: '/api/admin/espn',
      admin: '/api/admin'
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(error.status || 500).json({
    error: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🏏 Fantasy Cricket Pro API server running on port ${PORT}`);
  console.log(`🌍 Supporting international cricket leagues and matches`);
  console.log(`📊 API documentation available at http://localhost:${PORT}`);
});

module.exports = app;
