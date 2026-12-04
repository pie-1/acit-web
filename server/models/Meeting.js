const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['meeting_note', 'schedule', 'classroom_link'],
      required: true,
    },
    content: { type: String, default: '' },
    link: { type: String, default: '' },
    date: { type: Date, required: true },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Meeting', meetingSchema);