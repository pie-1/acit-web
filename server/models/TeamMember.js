// server/models/TeamMember.js
const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    semester: { type: String, default: '' },         
    description: { type: String, default: '' },      
    socials: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      tiktok: { type: String, default: '' },
    },
    type: { type: String, enum: ['current', 'legacy'], default: 'current' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TeamMember', teamMemberSchema);