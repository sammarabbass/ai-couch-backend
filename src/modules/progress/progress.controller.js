const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const progressService = require('./progress.service');

const upsertProgress = asyncHandler(async (req, res) => {
  const progress = await progressService.upsertProgress({
    userId: req.user._id,
    ...req.body,
  });
  return success(res, 200, 'Progress updated', progress);
});

const getMyProgress = asyncHandler(async (req, res) => {
  const progress = await progressService.getUserProgress(req.user._id, req.query.itemType);
  return success(res, 200, 'Progress fetched', progress);
});

const getMySummary = asyncHandler(async (req, res) => {
  const summary = await progressService.getProgressSummary(req.user._id);
  return success(res, 200, 'Progress summary fetched', summary);
});

module.exports = { upsertProgress, getMyProgress, getMySummary };
