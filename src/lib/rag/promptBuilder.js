/** Minimum relevance score to treat results as SafeLyf-specific matches */
export const RELEVANCE_THRESHOLD = 0.08;

/**
 * @typedef {{ role: 'user' | 'assistant', content: string }} ChatMessage
 */

/**
 * Build a RAG-style prompt identical to what a Typesense + LLM pipeline would use.
 * @param {{ query: string, searchResults: import('./search/types.js').SearchResult[], conversationHistory: ChatMessage[], avatarName?: string }} params
 */
export function buildRagPrompt({ query, searchResults, conversationHistory, avatarName = 'SafeLyf Assistant' }) {
  const contextBlock = searchResults.length
    ? searchResults
        .map(
          (r, i) =>
            `[${i + 1}] ${r.document.title} (${r.document.category})\n${r.document.content}`,
        )
        .join('\n\n')
    : 'No matching SafeLyf knowledge base entries found.';

  const historyBlock = conversationHistory
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  return {
    system: `You are ${avatarName}, the SafeLyf AI health and safety assistant. You help users understand SafeLyf devices (SipSafe, BreatheSafe, HearSafe), safety thresholds, and healthy habits.

Rules:
- Answer using ONLY the provided knowledge base context when relevant information exists.
- Be concise, friendly, and accurate. Use plain language.
- Reference specific SafeLyf features, thresholds, and device names when applicable.
- If context does not cover the question, say no SafeLyf-specific information matched and provide brief general guidance.
- Never invent product specs not in the context.
- Keep responses under 150 words unless the user asks for detail.`,
    context: contextBlock,
    history: historyBlock || '(no prior messages)',
    query,
    fullPrompt: [
      'SYSTEM:',
      `You are ${avatarName}, the SafeLyf AI health and safety assistant.`,
      '',
      'KNOWLEDGE BASE CONTEXT:',
      contextBlock,
      '',
      'CONVERSATION HISTORY:',
      historyBlock || '(none)',
      '',
      'USER QUESTION:',
      query,
      '',
      'ASSISTANT RESPONSE:',
    ].join('\n'),
  };
}

export default buildRagPrompt;
