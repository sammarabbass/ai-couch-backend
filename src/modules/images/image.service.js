const Image = require('../../models/Image');
const { moderateImage } = require('./moderation.service');
const { analyzeProgressPhoto } = require('../../ai/aiClient');

async function saveImage({ userId, file, caption }) {
  const image = await Image.create({
    uploadedBy: userId,
    url: `/uploads/${file.filename}`,
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  });

  const moderation = await moderateImage({ userId, caption });

  image.moderation = {
    status: moderation.flagged ? 'rejected' : 'approved',
    flags: moderation.flags,
    checkedAt: new Date(),
  };
  await image.save();

  // Fire-and-forget: don't block the upload response on Gemini's vision call.
  // The frontend shows "pending" until this resolves and updates the doc.
  analyzeProgressPhoto({
    imagePath: file.path,
    mimeType: file.mimetype,
    userId,
  })
    .then(async (analysisText) => {
      await Image.findByIdAndUpdate(image._id, {
        aiAnalysis: {
          text: analysisText,
          status: 'done',
          analyzedAt: new Date(),
        },
      });
    })
    .catch(async (err) => {
      await Image.findByIdAndUpdate(image._id, {
        'aiAnalysis.status': 'failed',
      });
    });

  return image;
}

async function listImages({ page = 1, limit = 20, status, userId }) {
  const query = {}
  if (status) query['moderation.status'] = status
  if (userId) query.uploadedBy = userId

  const [images, total] = await Promise.all([
    Image.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Image.countDocuments(query),
  ]);
  return { images, total, page: Number(page), pages: Math.ceil(total / limit) };
}



module.exports = { saveImage, listImages };