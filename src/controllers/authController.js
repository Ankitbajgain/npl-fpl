// User registration and authentication controller
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// User registration
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        error: 'Name, email, and password are required'
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({ 
        error: 'User already exists with this email' 
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email
      },
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// User login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required'
      });
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid credentials' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Get user's favourite team
const getUserFavouriteTeam = async (req, res) => {
  try {
    const { id: userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        favouriteTeam: true
      }
    });

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    if (!user.favouriteTeam) {
      return res.status(404).json({
        error: 'No favourite team set for this user'
      });
    }

    res.json({
      success: true,
      favouriteTeam: user.favouriteTeam
    });

  } catch (error) {
    console.error('Error fetching favourite team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

// Update user's favourite team
const updateUserFavouriteTeam = async (req, res) => {
  try {
    const { id: userId } = req.params;
    const { teamId } = req.body;

    if (!teamId) {
      return res.status(400).json({
        error: 'teamId is required'
      });
    }

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId }
    });

    if (!team) {
      return res.status(404).json({
        error: 'Team not found'
      });
    }

    // Update user's favourite team
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { favouriteTeamId: teamId },
      include: {
        favouriteTeam: true
      }
    });

    res.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        favouriteTeam: updatedUser.favouriteTeam
      }
    });

  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    console.error('Error updating favourite team:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserFavouriteTeam,
  updateUserFavouriteTeam
};
