const fs = require('fs');
const sharp=require('sharp')
const { GoogleGenerativeAI } = require('@google/generative-ai');
const AiUsageLog = require('../models/AiUsageLog');
const logger = require('../utils/logger');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const CHAT_MODEL = 'gemini-3.1-flash-lite';       // free-tier friendly
const EMBEDDING_MODEL = 'gemini-embedding-001';

const client = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

async function logUsage({
  userId,
  feature,
  model,
  promptTokens = 0,
  completionTokens = 0,
  latencyMs = 0,
  success = true,
  errorMessage = null,
}) {
  try {
    await AiUsageLog.create({
      user: userId,
      feature,
      model,
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
      latencyMs,
      success,
      errorMessage,
    });
  } catch (err) {
    logger.error(`Failed to write AI usage log: ${err.message}`);
  }
}

// Gemini uses roles 'user' and 'model' (not 'system'/'user'/'assistant').
// Convert an OpenAI-style messages array into Gemini's format.
function toGeminiHistory(messages) {
  const systemParts = messages.filter((m) => m.role === 'system').map((m) => m.content);
  const history = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
  return { systemInstruction: systemParts.join('\n') || undefined, history };
}

async function chatCompletion({ messages, userId, feature = 'chatbot', temperature = 0.7 }) {
  if (!client) throw new Error('GEMINI_API_KEY not configured');
  const start = Date.now();
  try {
    const { systemInstruction, history } = toGeminiHistory(messages);
    const model = client.getGenerativeModel({ model: CHAT_MODEL, systemInstruction });

    // Last message is the new prompt; everything before it is prior history.
    const last = history[history.length - 1];
    const priorHistory = history.slice(0, -1);

    const chat = model.startChat({ history: priorHistory, generationConfig: { temperature } });
    const result = await chat.sendMessage(last.parts[0].text);
    const response = result.response;
    const text = response.text();

    const usage = response.usageMetadata || {};
    const latencyMs = Date.now() - start;
    await logUsage({
      userId,
      feature,
      model: CHAT_MODEL,
      promptTokens: usage.promptTokenCount,
      completionTokens: usage.candidatesTokenCount,
      latencyMs,
    });
    return text;
  } catch (err) {
    await logUsage({
      userId,
      feature,
      model: CHAT_MODEL,
      latencyMs: Date.now() - start,
      success: false,
      errorMessage: err.message,
    });
    throw err;
  }
}

async function embedText({ text, userId, feature = 'rag_embedding' }) {
  if (!client) throw new Error('GEMINI_API_KEY not configured');
  const start = Date.now();
  try {
    const model = client.getGenerativeModel({ model: EMBEDDING_MODEL });
    const result = await model.embedContent(text);
    const latencyMs = Date.now() - start;
    await logUsage({ userId, feature, model: EMBEDDING_MODEL, latencyMs });
    return result.embedding.values;
  } catch (err) {
    await logUsage({
      userId,
      feature,
      model: EMBEDDING_MODEL,
      latencyMs: Date.now() - start,
      success: false,
      errorMessage: err.message,
    });
    throw err;
  }
}

// NOTE: Gemini has no separate "moderation" endpoint like OpenAI's
// /moderations. Instead, every generateContent call returns safetyRatings
// and can be blocked via promptFeedback. We approximate moderation by
// sending the text through the model and reading those safety signals.
async function moderateText({ text, userId }) {
  if (!client) throw new Error('GEMINI_API_KEY not configured');
  const start = Date.now();
  try {
    const model = client.getGenerativeModel({ model: CHAT_MODEL });
    const result = await model.generateContent(text);
    const feedback = result.response.promptFeedback;
    const flagged = !!feedback?.blockReason;
    const flags = (feedback?.safetyRatings || [])
      .filter((r) => r.probability !== 'NEGLIGIBLE' && r.probability !== 'LOW')
      .map((r) => r.category);

    await logUsage({
      userId,
      feature: 'moderation',
      model: CHAT_MODEL,
      latencyMs: Date.now() - start,
    });
    return { flagged, categories: {}, flags };
  } catch (err) {
    await logUsage({
      userId,
      feature: 'moderation',
      model: CHAT_MODEL,
      latencyMs: Date.now() - start,
      success: false,
      errorMessage: err.message,
    });
    throw err;
  }
}

// Sends a progress photo to Gemini's vision-capable model and returns a
// short, non-clinical observation. Deliberately avoids weight/measurement
// claims — Gemini can't derive those reliably from a photo, and framing
// this as a medical/quantitative reading would be misleading to the user.
async function analyzeProgressPhoto({ imagePath, mimeType = 'image/jpeg', userId, feature = 'progress_photo_analysis' }) {
  if (!client) throw new Error('GEMINI_API_KEY not configured');
  const start = Date.now();
  try {
    const model = client.getGenerativeModel({ model: CHAT_MODEL });

    // Resize + compress before sending — payload chota, upload fast,
    // Gemini ke liye image tokens bhi kam. Accuracy pe koi asar nahi
    // padta kyunki hume sirf general visual observation chahiye.
    const originalBuffer = await fs.promises.readFile(imagePath);
    const resizedBuffer = await sharp(originalBuffer)
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    const base64Image = resizedBuffer.toString('base64');

    const prompt =
      'Ye ek fitness progress photo hai. General, encouraging, non-judgmental body composition ' +
      'observation do (2-3 lines mein, Roman Urdu ya English mein). Exact weight, measurements, ' +
      'ya kisi bhi tarah ka medical/health claim mat do. Sirf visual observation jaise "core area ' +
      'lean lag raha hai" ya "posture better lag raha hai" - is tarah ki cheezein.';

    const result = await model.generateContent([
      { text: prompt },
      { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
    ]);

    const response = result.response;
    const text = response.text();

    if (!text) throw new Error('Gemini se koi text response nahi mila');

    const usage = response.usageMetadata || {};
    const latencyMs = Date.now() - start;
    await logUsage({
      userId,
      feature,
      model: CHAT_MODEL,
      promptTokens: usage.promptTokenCount,
      completionTokens: usage.candidatesTokenCount,
      latencyMs,
    });
    return text.trim();
  } catch (err) {
    await logUsage({
      userId,
      feature,
      model: CHAT_MODEL,
      latencyMs: Date.now() - start,
      success: false,
      errorMessage: err.message,
    });
    throw err;
  }
}

module.exports = { chatCompletion, embedText, moderateText, analyzeProgressPhoto };