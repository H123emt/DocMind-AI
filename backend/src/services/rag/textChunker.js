/**
 * Split extracted pages into overlapping chunks while preserving pageNumber and chunkIndex.
 * @param {Array<{ pageNumber: number | null, text: string }>} pages
 * @param {{ chunkSize?: number, overlap?: number }} options
 * @returns {Array<{ chunkIndex: number, pageNumber: number | null, content: string }>}
 */
const chunkPages = (pages, { chunkSize = 1000, overlap = 200 } = {}) => {
  const chunks = [];
  let globalIndex = 0;

  for (const page of pages) {
    const text = (page.text || '').trim();
    if (!text) continue;

    if (text.length <= chunkSize) {
      chunks.push({
        chunkIndex: globalIndex++,
        pageNumber: page.pageNumber ?? null,
        content: text,
      });
      continue;
    }

    let start = 0;
    while (start < text.length) {
      let end = Math.min(start + chunkSize, text.length);

      // Prefer breaking on paragraph, sentence, or whitespace boundary
      if (end < text.length) {
        const slice = text.slice(start, end);
        const lastParagraph = slice.lastIndexOf('\n\n');
        const lastSentence = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('? '), slice.lastIndexOf('! '));
        const lastSpace = slice.lastIndexOf(' ');

        if (lastParagraph > chunkSize * 0.5) {
          end = start + lastParagraph + 2;
        } else if (lastSentence > chunkSize * 0.5) {
          end = start + lastSentence + 2;
        } else if (lastSpace > chunkSize * 0.5) {
          end = start + lastSpace + 1;
        }
      }

      const content = text.slice(start, end).trim();
      if (content) {
        chunks.push({
          chunkIndex: globalIndex++,
          pageNumber: page.pageNumber ?? null,
          content,
        });
      }

      if (end >= text.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  }

  return chunks;
};

module.exports = { chunkPages };
