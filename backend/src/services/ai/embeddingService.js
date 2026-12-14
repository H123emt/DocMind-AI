const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getEmbeddingConfig = () => {
  const provider = (process.env.EMBEDDING_PROVIDER || 'huggingface').toLowerCase().trim();
  const apiKey = process.env.EMBEDDING_API_KEY;
  const model = process.env.EMBEDDING_MODEL;

  if (!apiKey || apiKey === 'your_embedding_api_key') {
    const err = new Error('EMBEDDING_API_KEY is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  return { provider, apiKey, model };
};

const fetchWithRetry = async (url, options, retries = 2) => {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const response = await fetch(url, options);
    if (response.ok) {
      return response.json();
    }

    const bodyText = await response.text().catch(() => '');
    const isRetryable = response.status === 429 || response.status === 503;

    if (isRetryable && attempt < retries) {
      await sleep(1500 * (attempt + 1));
      continue;
    }

    const err = new Error(`Embedding API error (${response.status}): ${bodyText || response.statusText}`);
    err.statusCode = response.status === 429 ? 429 : 502;
    throw err;
  }
};

const embedWithHuggingFace = async (texts, apiKey, model) => {
  const targetModel = model || 'BAAI/bge-small-en-v1.5';
  const url = `https://router.huggingface.co/hf-inference/models/${targetModel}/pipeline/feature-extraction`;

  const data = await fetchWithRetry(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: texts,
      options: { wait_for_model: true },
    }),
  });

  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format from HuggingFace embedding API.');
  }

  // Handle single vs batch response shapes
  if (typeof data[0] === 'number') {
    return [data];
  }
  return data;
};

const embedWithOpenAI = async (texts, apiKey, model) => {
  const targetModel = model || 'text-embedding-3-small';
  const data = await fetchWithRetry('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: targetModel,
      input: texts,
    }),
  });

  return data.data.map((item) => item.embedding);
};

const embedWithVoyage = async (texts, apiKey, model, inputType = 'document') => {
  const targetModel = model || 'voyage-3-lite';
  const data = await fetchWithRetry('https://api.voyageai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: targetModel,
      input: texts,
      input_type: inputType,
    }),
  });

  return data.data.map((item) => item.embedding);
};

const embedWithGemini = async (texts, apiKey, model) => {
  const targetModel = model || 'gemini-embedding-001';
  const embeddings = [];

  for (const text of texts) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:embedContent?key=${apiKey}`;
    const data = await fetchWithRetry(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: `models/${targetModel}`,
        content: { parts: [{ text }] },
      }),
    });
    embeddings.push(data.embedding.values);
  }

  return embeddings;
};

/**
 * Generate embeddings for an array of texts using the configured EMBEDDING_PROVIDER.
 * @param {string[]} texts
 * @param {{ inputType?: 'document'|'query' }} options
 * @returns {Promise<number[][]>}
 */
const generateEmbeddings = async (texts, { inputType = 'document' } = {}) => {
  if (!texts || texts.length === 0) return [];

  const { provider, apiKey, model } = getEmbeddingConfig();
  const batchSize = 16;
  const results = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    let batchVectors;

    switch (provider) {
      case 'huggingface':
        batchVectors = await embedWithHuggingFace(batch, apiKey, model);
        break;
      case 'openai':
        batchVectors = await embedWithOpenAI(batch, apiKey, model);
        break;
      case 'voyage':
        batchVectors = await embedWithVoyage(batch, apiKey, model, inputType);
        break;
      case 'gemini':
        batchVectors = await embedWithGemini(batch, apiKey, model);
        break;
      default: {
        const err = new Error(`Unsupported EMBEDDING_PROVIDER: "${provider}". Use huggingface, openai, voyage, or gemini.`);
        err.statusCode = 500;
        throw err;
      }
    }

    results.push(...batchVectors);
  }

  return results;
};

const generateQueryEmbedding = async (queryText) => {
  const [vector] = await generateEmbeddings([queryText], { inputType: 'query' });
  return vector;
};

module.exports = { generateEmbeddings, generateQueryEmbedding };
