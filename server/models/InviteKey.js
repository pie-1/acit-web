// server/models/InviteKey.js
const mongoose = require('mongoose');

const inviteKeySchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    role: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    usedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('InviteKey', inviteKeySchema);