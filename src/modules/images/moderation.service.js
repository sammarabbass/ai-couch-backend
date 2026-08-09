const { moderateText } = require('../../ai/aiClient');

// NOTE: OpenAI's moderation endpoint is text-only. For real image moderation,
// integrate a vision-capable provider (OpenAI vision, AWS Rekognition, Google
// Cloud Vision SafeSearch, etc) and pass the image bytes/URL to it directly.
// This stub demonstrates the flow using a caption as a placeholder signal.
async function moderateImage({ userId, caption = '' }) {
  if (!caption) {
    return { flagged: false, flags: [] };
  }
  const result = await moderateText({ text: caption, userId });
  const flags = Object.entries(result.categories || {})
    .filter(([, value]) => value)
    .map(([key]) => key);

  return { flagged: result.flagged, flags };
}

module.exports = { moderateImage };
