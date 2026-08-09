const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema(
  {
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    url: { type: String, required: true },
    originalName: String,
    mimeType: String,
    sizeBytes: Number,
    moderation: {
      status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
      flags: { type: [String], default: [] },
      checkedAt: Date,
    },
    aiAnalysis: {
      text: String,
      status: { type: String, enum: ['pending', 'done', 'failed'], default: 'pending' },
      analyzedAt: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Image', imageSchema);