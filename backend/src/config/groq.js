const Groq = require('groq-sdk');

let groqClient = null;

/**
 * Lazily initialize and return the Groq client instance.
 */
const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'your_groq_api_key') {
    const err = new Error('GROQ_API_KEY is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey });
  }

  return groqClient;
};

const getGroqModel = () => {
  return process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
};

module.exports = { getGroqClient, getGroqModel };
