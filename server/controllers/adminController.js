// server/controllers/adminController.js
const InviteKey = require('../models/InviteKey');
const crypto = require('crypto');

const generateKey = async (req, res) => {
  try {
    const { role } = req.body;
    if (!role) return res.status(400).json({ message: 'Role is required' });

    const key = `ACIT-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${role.toUpperCase().slice(0, 3)}`;

    const inviteKey = await InviteKey.create({
      key,
      role,
      createdBy: req.user._id,
    });

    res.status(201).json(inviteKey);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getKeys = async (req, res) => {
  try {
    const keys = await InviteKey.find()
      .populate('createdBy', 'name')
      .populate('usedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(keys);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const revokeKey = async (req, res) => {
  try {
    const key = await InviteKey.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!key) return res.status(404).json({ message: 'Key not found' });
    res.json(key);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { generateKey, getKeys, revokeKey };