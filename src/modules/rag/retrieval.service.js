const Embedding = require('../../models/Embedding');
const { embedText } = require('../../ai/aiClient');

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// NOTE: For production scale, replace this in-memory scan with a real vector
// index (MongoDB Atlas Vector Search, Pinecone, Qdrant, etc). A linear scan
// over all embeddings is fine for prototypes / small corpora only.
async function retrieveContext({ query, userId, topK = 4 }) {
  const queryVector = await embedText({ text: query, userId, feature: 'rag_embedding' });
  const allEmbeddings = await Embedding.find().populate('document', 'title');

  const scored = allEmbeddings
    .map((e) => ({
      score: cosineSimilarity(queryVector, e.vector),
      text: e.text,
      documentId: e.document?._id,
      documentTitle: e.document?.title,
      chunkIndex: e.chunkIndex,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const context = scored.map((s) => `[Source: ${s.documentTitle}]\n${s.text}`).join('\n\n');
  const sources = scored.map((s) => ({
    documentId: s.documentId,
    chunkIndex: s.chunkIndex,
    score: s.score,
  }));

  return { context, sources };
}

module.exports = { retrieveContext, cosineSimilarity };
