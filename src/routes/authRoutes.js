// Authentication routes
const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

// POST /auth/register - User registration
router.post('/register', registerUser);

// POST /auth/login - User login
router.post('/login', loginUser);

module.exports = router;
