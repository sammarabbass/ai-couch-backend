const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    sourceType: { type: String, enum: ['text', 'pdf', 'url'], default: 'text' },
    rawText: { type: String, required: true },
    chunkCount: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'processing', 'ready', 'failed'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
