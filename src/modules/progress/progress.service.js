const Progress = require('../../models/Progress');

async function upsertProgress({ userId, itemType, itemId, percent, status, metadata }) {
  const computedStatus =
    status || (percent >= 100 ? 'completed' : percent > 0 ? 'in_progress' : 'not_started');

  return Progress.findOneAndUpdate(
    { user: userId, itemType, itemId },
    { percent, status: computedStatus, metadata },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

async function getUserProgress(userId, itemType) {
  const query = { user: userId };
  if (itemType) query.itemType = itemType;
  return Progress.find(query).sort({ updatedAt: -1 });
}

async function getProgressSummary(userId) {
  return Progress.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
}

module.exports = { upsertProgress, getUserProgress, getProgressSummary };
