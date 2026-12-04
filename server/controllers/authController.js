const User = require('../models/User');
const InviteKey = require('../models/InviteKey'); 
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

const registerUser = async (req, res) => {
  const { name, email, password, inviteCode } = req.body;

  try {
    // 1. Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    // 2. Verify Invite Key (or Admin Master Key from .env)
    let role = 'member';
    let keyDoc = null;

    if (inviteCode === process.env.ADMIN_SECRET) {
      role = 'admin';
    } else {
      keyDoc = await InviteKey.findOne({ key: inviteCode, isActive: true });
      if (!keyDoc) return res.status(401).json({ message: 'Invalid or expired invite code.' });
      if (keyDoc.usedBy) return res.status(401).json({ message: 'This invite code has already been used.' });
      role = keyDoc.role;
    }

    // 3. Create user
    const user = await User.create({ name, email, password, role });

    // 4. Mark key as used if it was a generated key
    if (keyDoc) {
      keyDoc.usedBy = user._id;
      await keyDoc.save();
    }

    // 5. Return user and token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  try {
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser, getMe };