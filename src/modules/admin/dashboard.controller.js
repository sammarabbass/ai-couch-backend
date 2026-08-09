const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const User = require('../../models/User');
const Chat = require('../../models/Chat');
const Image = require('../../models/Image');
const AiUsageLog = require('../../models/AiUsageLog');
const AnalyticsEvent = require('../../models/AnalyticsEvent');

const getOverview = asyncHandler(async (req, res) => {
  const [totalUsers, activeUsers, totalChats, totalImages, aiUsage30d, events7d] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Chat.countDocuments(),
    Image.countDocuments(),
    AiUsageLog.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: null, totalTokens: { $sum: '$totalTokens' }, calls: { $sum: 1 } } },
    ]),
    AnalyticsEvent.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
  ]);

  return success(res, 200, 'Dashboard overview', {
    totalUsers,
    activeUsers,
    totalChats,
    totalImages,
    aiUsageLast30Days: aiUsage30d[0] || { totalTokens: 0, calls: 0 },
    eventsLast7Days: events7d,
  });
});

module.exports = { getOverview };
