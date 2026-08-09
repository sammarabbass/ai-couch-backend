const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemType: { type: String, required: true },
    itemId: { type: String, required: true },
    percent: { type: Number, min: 0, default: 0 },
    status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

progressSchema.index({ user: 1, itemType: 1, itemId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
