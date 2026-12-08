const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: String, required: true, trim: true },
  album: { type: String, default: 'Single' },
  imageUrl: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
  duration: { type: Number, default: 0 },
  genre: { type: String, default: 'Other' }
}, { timestamps: true });

module.exports = mongoose.model('Song', songSchema);
