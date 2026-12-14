const Document = require('../../models/Document');
const DocumentChunk = require('../../models/DocumentChunk');
const { extractDocumentPages } = require('./documentParser');
const { chunkPages } = require('./textChunker');
const { generateEmbeddings, generateQueryEmbedding } = require('../ai/embeddingService');
const { searchSimilarChunks } = require('./vectorSearch');
const { generateGroundedAnswer } = require('../ai/llmService');

const MIN_SIMILARITY_SCORE = 0.25;

/**
 * Execute the full document indexing pipeline:
 * Document -> Text Extraction -> Text Chunking -> Embedding Generation -> MongoDB Vector Storage.
 */
const indexDocument = async (documentRecord) => {
  try {
    documentRecord.status = 'Processing';
    documentRecord.errorMessage = null;
    await documentRecord.save();

    // Clean up any prior chunks if reprocessing
    await DocumentChunk.deleteMany({ documentId: documentRecord._id });

    const { pages, pageCount } = await extractDocumentPages(
      documentRecord.filePath,
      documentRecord.fileType
    );

    const chunks = chunkPages(pages, { chunkSize: 1000, overlap: 200 });
    if (chunks.length === 0) {
      throw new Error('No readable text chunks could be generated from this document.');
    }

    const texts = chunks.map((c) => c.content);
    const embeddings = await generateEmbeddings(texts, { inputType: 'document' });

    if (embeddings.length !== chunks.length) {
      throw new Error('Mismatch between generated embeddings and document chunks.');
    }

    const chunkDocs = chunks.map((chunk, idx) => ({
      userId: documentRecord.userId,
      documentId: documentRecord._id,
      originalName: documentRecord.originalName,
      chunkIndex: chunk.chunkIndex,
      pageNumber: chunk.pageNumber,
      content: chunk.content,
      embedding: embeddings[idx],
    }));

    await DocumentChunk.insertMany(chunkDocs);

    documentRecord.status = 'Indexed';
    documentRecord.chunkCount = chunkDocs.length;
    documentRecord.pageCount = pageCount;
    documentRecord.errorMessage = null;
    await documentRecord.save();

    return documentRecord;
  } catch (error) {
    documentRecord.status = 'Failed';
    documentRecord.errorMessage = error.message || 'Document indexing failed.';
    await documentRecord.save();
    throw error;
  }
};

/**
 * Execute the complete RAG question-answering pipeline.
 */
const answerQuestion = async ({ userId, question, documentIds = [], conversationHistory = [] }) => {
  // Ensure user has at least one indexed document (within selection if provided)
  const docQuery = { userId, status: 'Indexed' };
  if (documentIds.length > 0) {
    docQuery._id = { $in: documentIds };
  }

  const indexedCount = await Document.countDocuments(docQuery);
  if (indexedCount === 0) {
    return {
      answer:
        'You do not have any indexed documents matching this selection yet. Please upload and index a PDF, DOCX, or TXT document first.',
      sources: [],
    };
  }

  const queryEmbedding = await generateQueryEmbedding(question);
  const retrievedChunks = await searchSimilarChunks({
    userId,
    queryEmbedding,
    documentIds,
    limit: 6,
  });

  const aboveFloor = retrievedChunks.filter(
    (chunk) => chunk.score === undefined || chunk.score >= MIN_SIMILARITY_SCORE
  );

  if (aboveFloor.length === 0) {
    return {
      answer: 'The uploaded documents do not provide enough information to answer this question.',
      sources: [],
    };
  }

  // Keep chunks closely aligned with the top match to avoid unrelated document noise
  const topScore = aboveFloor[0]?.score;
  const relevantChunks =
    typeof topScore === 'number'
      ? aboveFloor.filter((chunk) => chunk.score >= Math.max(MIN_SIMILARITY_SCORE, topScore - 0.08))
      : aboveFloor;

  const answer = await generateGroundedAnswer({
    question,
    contextChunks: relevantChunks,
    conversationHistory,
  });

  // Deduplicate source citations by (documentId, pageNumber), keeping the top-scoring excerpt per page
  const seenKeys = new Set();
  const sources = [];
  for (const chunk of relevantChunks) {
    const key = `${chunk.documentId.toString()}-${chunk.pageNumber ?? 'na'}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    sources.push({
      documentId: chunk.documentId,
      documentName: chunk.originalName,
      pageNumber: chunk.pageNumber ?? null,
      excerpt:
        chunk.content.length > 240 ? `${chunk.content.slice(0, 240).trim()}...` : chunk.content,
      score: typeof chunk.score === 'number' ? Number(chunk.score.toFixed(4)) : null,
    });

    if (sources.length >= 4) break;
  }

  return { answer, sources };
};

module.exports = { indexDocument, answerQuestion };
