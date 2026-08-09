const AnalyticsEvent = require('../../models/AnalyticsEvent');

async function trackEvent({ userId, event, properties }) {
  return AnalyticsEvent.create({ user: userId || null, event, properties });
}

async function getEventCounts({ days = 7 }) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return AnalyticsEvent.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
}

async function getDailyActiveUsers({ days = 7 }) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return AnalyticsEvent.aggregate([
    { $match: { createdAt: { $gte: since }, user: { $ne: null } } },
    {
      $group: {
        _id: { day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, user: '$user' },
      },
    },
    { $group: { _id: '$_id.day', activeUsers: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
}

module.exports = { trackEvent, getEventCounts, getDailyActiveUsers };
