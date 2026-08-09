const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const SystemLog = require('../../models/SystemLog');
const AiUsageLog = require('../../models/AiUsageLog');

const getSystemLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, level } = req.query;
  const query = level ? { level } : {};
  const [logs, total] = await Promise.all([
    SystemLog.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    SystemLog.countDocuments(query),
  ]);
  return success(res, 200, 'System logs fetched', logs, { total, page: Number(page) });
});

const getAiUsageLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, feature, userId } = req.query;
  const query = {};
  if (feature) query.feature = feature;
  if (userId) query.user = userId;

  const [logs, total] = await Promise.all([
    AiUsageLog.find(query)
      .populate('user', 'name email')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    AiUsageLog.countDocuments(query),
  ]);
  return success(res, 200, 'AI usage logs fetched', logs, { total, page: Number(page) });
});

module.exports = { getSystemLogs, getAiUsageLogs };
