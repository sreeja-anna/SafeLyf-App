import { searchKnowledgeBase } from './search';
import { buildRagPrompt } from './promptBuilder';
import { generateRagResponse, estimateResponseDelay } from './responseGenerator';

/**
 * @typedef {{ role: 'user' | 'assistant', content: string }} ChatMessage
 */

/**
 * @typedef {Object} AssistantReply
 * @property {string} content
 * @property {import('./search/types.js').SearchResult[]} sources
 * @property {number} delayMs
 */

/**
 * Full RAG pipeline: search → prompt → generate.
 * @param {{ query: string, conversationHistory?: ChatMessage[], avatarName?: string, avatarPersonality?: string, searchLimit?: number }} params
 * @returns {Promise<AssistantReply>}
 */
export async function askSafeLyfAssistant({
  query,
  conversationHistory = [],
  avatarName = 'SafeLyf Assistant',
  avatarPersonality = 'helpful and knowledgeable',
  searchLimit = 5,
}) {
  const trimmed = query.trim();
  if (!trimmed) {
    return { content: 'Please type a question and I\'ll search the SafeLyf knowledge base for you.', sources: [], delayMs: 400 };
  }

  const sources = await searchKnowledgeBase(trimmed, { limit: searchLimit });
  const prompt = buildRagPrompt({
    query: trimmed,
    searchResults: sources,
    conversationHistory,
    avatarName,
  });

  const content = generateRagResponse({
    prompt,
    searchResults: sources,
    avatarName,
    avatarPersonality,
  });

  return {
    content,
    sources,
    delayMs: estimateResponseDelay(content),
  };
}

export { searchKnowledgeBase, buildRagPrompt, generateRagResponse };
