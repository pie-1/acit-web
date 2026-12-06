const mongoose = require('mongoose');

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    caption: { type: String, default: '' },
    coverImage: { type: String, required: true },
    driveLink: { type: String, required: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', default: null },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GalleryItem', galleryItemSchema);