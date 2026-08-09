const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const analyticsService = require('./analytics.service');

const trackEvent = asyncHandler(async (req, res) => {
  const event = await analyticsService.trackEvent({
    userId: req.user?._id,
    event: req.body.event,
    properties: req.body.properties,
  });
  return success(res, 201, 'Event tracked', event);
});

const getEventCounts = asyncHandler(async (req, res) => {
  const counts = await analyticsService.getEventCounts(req.query);
  return success(res, 200, 'Event counts fetched', counts);
});

const getDailyActiveUsers = asyncHandler(async (req, res) => {
  const dau = await analyticsService.getDailyActiveUsers(req.query);
  return success(res, 200, 'Daily active users fetched', dau);
});

module.exports = { trackEvent, getEventCounts, getDailyActiveUsers };
