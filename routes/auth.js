const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Simple authorized ping
router.get('/test', auth, (req, res) => {
  res.json({ message: 'Authorized', userId: req.user.userId });
});

// Return basic profile for logged-in user
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('_id username email');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User authorized', user: { _id: user._id, name: user.username, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: 'Something went wrong!' });
  }
});

module.exports = router;


