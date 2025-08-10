// USER ROUTES
// This file handles user authentication routes (register and login)
// These routes are public and don't require authentication

const express = require('express');
const router = express.Router();
const User = require('../models/User');        // User model for database operations
const bcrypt = require('bcryptjs');            // Password hashing library
const jwt = require('jsonwebtoken');           // JSON Web Token library

// REGISTER USER ROUTE
// POST /api/users/register
// Creates a new user account and returns a JWT token

router.post('/register', async (req, res) => {
  // Extract user data from request body
  const { username, email, password } = req.body;
  
  // Validate required fields
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password required' });
  }
  
  try {
    // Check if user already exists (by username or email)
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(409).json({ message: 'Username already taken' });
      }
      if (existingUser.email === email) {
        return res.status(409).json({ message: 'Email already registered' });
      }
    }
    
    // Hash the password for security (salt rounds = 10)
    const hash = await bcrypt.hash(password, 10);
    
    // Create new user in database
    const user = await User.create({ username, email, password: hash });
    
    // Generate JWT token for the newly registered user
    // Token expires in 1 day and contains the user ID
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    
    // Return success response with token and user info
    res.status(201).json({ 
      message: 'User registered successfully',
      token,
      userId: user._id,
      username: user.username
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// LOGIN USER ROUTE
// POST /api/users/login
// Authenticates user and returns a JWT token

router.post('/login', async (req, res) => {
  // Extract login credentials from request body
  const { username, password } = req.body;
  
  // Validate required fields
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }
  
  try {
    // Find user by username in database
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Compare provided password with hashed password in database
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT token for authenticated user
    // Token expires in 1 day and contains the user ID
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    
    // Return token and user info for frontend use
    // Return userId and username so the frontend can associate orders with a real user document
    res.json({ token, userId: user._id, username: user.username });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
