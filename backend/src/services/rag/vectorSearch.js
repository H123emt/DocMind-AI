const mongoose = require('mongoose');
const DocumentChunk = require('../../models/DocumentChunk');

/**
 * Perform semantic similarity search using MongoDB Atlas Vector Search ($vectorSearch).
 * Strictly filters results by the authenticated user's ID and optional selected documentIds.
 */
const searchSimilarChunks = async ({ userId, queryEmbedding, documentIds = [], limit = 6 }) => {
  const filter = {
    userId: new mongoose.Types.ObjectId(userId),
  };

  if (Array.isArray(documentIds) && documentIds.length > 0) {
    filter.documentId = {
      $in: documentIds.map((id) => new mongoose.Types.ObjectId(id)),
    };
  }

  const indexName = process.env.VECTOR_INDEX_NAME || 'vector_index';

  const pipeline = [
    {
      $vectorSearch: {
        index: indexName,
        path: 'embedding',
        queryVector: queryEmbedding,
        numCandidates: Math.max(limit * 15, 60),
        limit,
        filter,
      },
    },
    {
      $project: {
        _id: 1,
        documentId: 1,
        originalName: 1,
        chunkIndex: 1,
        pageNumber: 1,
        content: 1,
        score: { $meta: 'vectorSearchScore' },
      },
    },
  ];

  try {
    const results = await DocumentChunk.aggregate(pipeline);
    return results;
  } catch (error) {
    if (error.message && error.message.toLowerCase().includes('vector')) {
      const err = new Error(
        `MongoDB Atlas Vector Search failed (${error.message}). Ensure the Atlas Vector Search index "${indexName}" is created on the documentchunks collection.`
      );
      err.statusCode = 502;
      throw err;
    }
    throw error;
  }
};

module.exports = { searchSimilarChunks };
