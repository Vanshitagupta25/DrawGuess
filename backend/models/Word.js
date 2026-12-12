const mongoose = require('mongoose');

const wordSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, default: 'general', trim: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Word || mongoose.model('Word', wordSchema);
