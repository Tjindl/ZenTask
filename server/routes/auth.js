const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

/**
 * User Registration Endpoint
 * POST /api/auth/signup
 * Creates a new user account with username and password
 * Password is automatically hashed via User model middleware
 * Returns JWT token and username on successful registration
 */
router.post('/signup', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const user = new User({ username, password });
    await user.save();

    const token = jwt.sign({ userId: user._id }, JWT_SECRET);
    res.status(201).json({ token, username: user.username });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * User Login Endpoint
 * POST /api/auth/login
 * Authenticates user credentials and issues JWT token
 * Compares password hash using bcrypt
 * Returns JWT token and username on successful login
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET);
    res.json({ token, username: user.username });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;