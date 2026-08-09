const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const ApiError = require('../../utils/apiError');
const imageService = require('./image.service');

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided');
  const image = await imageService.saveImage({
    userId: req.user._id,
    file: req.file,
    caption: req.body.caption,
  });
  return success(res, 201, 'Image uploaded', image);
});

const listImages = asyncHandler(async (req, res) => {
  const filters = { ...req.query };   // ye theek hai (object spread object mein)
  if (req.query.mine === "true") {
    filters.userId = req.user._id;
  }
  const result = await imageService.listImages(filters);
  return success(res, 200, 'Images fetched', result.images, {
    total: result.total,
    page: result.page,
    pages: result.pages,
  });
});
module.exports = { uploadImage, listImages };
