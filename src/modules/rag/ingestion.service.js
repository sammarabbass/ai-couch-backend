const Document = require('../../models/Document');
const Embedding = require('../../models/Embedding');
const { embedText } = require('../../ai/aiClient');

const CHUNK_SIZE = 800; // characters
const CHUNK_OVERLAP = 100;

function chunkText(text) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length);
    chunks.push(text.slice(start, end));
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }
  return chunks;
}

async function ingestDocument({ userId, title, rawText, sourceType = 'text' }) {
  const doc = await Document.create({
    uploadedBy: userId,
    title,
    rawText,
    sourceType,
    status: 'processing',
  });

  try {
    const chunks = chunkText(rawText);

    for (let i = 0; i < chunks.length; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      const vector = await embedText({ text: chunks[i], userId });
      // eslint-disable-next-line no-await-in-loop
      await Embedding.create({
        document: doc._id,
        chunkIndex: i,
        text: chunks[i],
        vector,
      });
    }

    doc.chunkCount = chunks.length;
    doc.status = 'ready';
    await doc.save();
  } catch (err) {
    doc.status = 'failed';
    await doc.save();
    throw err;
  }

  return doc;
}

module.exports = { ingestDocument, chunkText };
