const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const { ingestDocument } = require('./ingestion.service');
const { retrieveContext } = require('./retrieval.service');
const Document = require('../../models/Document');

const uploadDocument = asyncHandler(async (req, res) => {
  const doc = await ingestDocument({
    userId: req.user._id,
    title: req.body.title,
    rawText: req.body.rawText,
    sourceType: req.body.sourceType,
  });
  return success(res, 201, 'Document ingested', doc);
});

const listDocuments = asyncHandler(async (req, res) => {
  const docs = await Document.find().sort({ createdAt: -1 });
  return success(res, 200, 'Documents fetched', docs);
});

const query = asyncHandler(async (req, res) => {
  const result = await retrieveContext({ query: req.body.query, userId: req.user._id });
  return success(res, 200, 'Context retrieved', result);
});

module.exports = { uploadDocument, listDocuments, query };
