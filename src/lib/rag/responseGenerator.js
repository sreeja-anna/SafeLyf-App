import { RELEVANCE_THRESHOLD } from './promptBuilder';

const GREETING_RE = /^(hi|hello|hey|howdy|good\s(morning|afternoon|evening)|what'?s\s*up|sup)\b/i;
const THANKS_RE = /^(thanks|thank\s*you|thx|ty|appreciate)\b/i;
const BYE_RE = /^(bye|goodbye|see\s*ya|later)\b/i;

function isGreeting(text) {
  return GREETING_RE.test(text.trim());
}

function isThanks(text) {
  return THANKS_RE.test(text.trim());
}

function isBye(text) {
  return BYE_RE.test(text.trim());
}

function hasRelevantResults(results) {
  return results.some((r) => r.score >= RELEVANCE_THRESHOLD);
}

function extractSentences(content) {
  return (content.match(/[^.!?]+[.!?]+/g) || [content]).map((s) => s.trim()).filter(Boolean);
}

function scoreSentence(sentence, queryTokens) {
  const lower = sentence.toLowerCase();
  return queryTokens.reduce((acc, t) => acc + (lower.includes(t) ? 1 : 0), 0);
}

function pickSentences(content, queryTokens, max = 2) {
  const sentences = extractSentences(content);
  return sentences
    .map((s) => ({ s, score: scoreSentence(s, queryTokens) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => x.s);
}

function tokenizeQuery(query) {
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

function dedupeSentences(sentences) {
  const seen = new Set();
  return sentences.filter((s) => {
    const key = s.toLowerCase().slice(0, 40);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function openingForQuery(query, avatarName) {
  const q = query.toLowerCase();
  if (q.includes('how')) return `Here's how that works with SafeLyf:`;
  if (q.includes('what')) return `Great question!`;
  if (q.includes('why')) return `The reason comes down to health and safety:`;
  if (q.includes('when')) return `Timing matters for SafeLyf devices:`;
  if (q.includes('can') || q.includes('should')) return `Yes — here's what I recommend:`;
  return `${avatarName} here — I found this in the SafeLyf knowledge base:`;
}

function synthesizeFromResults(query, results, avatarName) {
  const tokens = tokenizeQuery(query);
  const picked = [];

  for (const result of results.slice(0, 5)) {
    const sentences = pickSentences(result.document.content, tokens, 2);
    picked.push(...sentences);
  }

  const unique = dedupeSentences(picked).slice(0, 4);
  if (!unique.length) {
    unique.push(results[0].document.content.split('.')[0] + '.');
  }

  const opening = openingForQuery(query, avatarName);
  const body = unique.join(' ');
  const topCategory = results[0]?.document.category;

  let closing = '';
  if (topCategory === 'SipSafe') closing = ' Open SipSafe in Devices for your live TDS and hydration data.';
  else if (topCategory === 'BreatheSafe') closing = ' Check BreatheSafe for your current PM2.5 readings.';
  else if (topCategory === 'HearSafe') closing = ' See HearSafe for your noise dose and recovery time.';
  else if (topCategory === 'App') closing = ' You can explore more in the app under Profile or Devices.';

  return `${opening} ${body}${closing}`.replace(/\s+/g, ' ').trim();
}

function generateFallbackResponse(query, avatarName) {
  const q = query.toLowerCase();

  if (q.includes('water') || q.includes('drink')) {
    return `I couldn't find a specific SafeLyf knowledge match for your question, but generally adults should aim for about 2–3 liters of fluids daily depending on activity and climate. SafeLyf's SipSafe device tracks your actual intake and TDS levels — add a device in the app for personalized guidance.`;
  }
  if (q.includes('air') || q.includes('pollution') || q.includes('smoke')) {
    return `No SafeLyf-specific information matched your question exactly. In general, PM2.5 below 35 µg/m³ is considered good air quality. SafeLyf's BreatheSafe monitor alerts you in real time when air quality drops — pair one to get localized readings and wildfire alerts.`;
  }
  if (q.includes('hear') || q.includes('noise') || q.includes('loud')) {
    return `I didn't find a direct match in the SafeLyf knowledge base. As a general guideline, prolonged exposure above 85 dB can damage hearing. SafeLyf's HearSafe clip tracks your daily noise dose and recovery time automatically.`;
  }
  if (q.includes('bluetooth') || q.includes('pair') || q.includes('connect')) {
    return `I couldn't locate an exact match, but to pair any SafeLyf device: enable Bluetooth, open Add Device, select your product, and hold the device button for 5 seconds until the LED blinks blue.`;
  }

  return `I searched the SafeLyf knowledge base but didn't find specific information matching "${query.trim()}". I'm ${avatarName}, and I'm best at questions about SipSafe, BreatheSafe, HearSafe, safety thresholds, and app features. Could you rephrase, or ask about a specific device?`;
}

/**
 * Generate an assistant reply from RAG prompt + search results.
 * Swap this function when connecting a real LLM to the same prompt structure.
 *
 * @param {{ prompt: ReturnType<import('./promptBuilder.js').buildRagPrompt>, searchResults: import('./search/types.js').SearchResult[], avatarName?: string, avatarPersonality?: string }} params
 */
export function generateRagResponse({
  prompt,
  searchResults,
  avatarName = 'SafeLyf Assistant',
  avatarPersonality = 'helpful and knowledgeable',
}) {
  const query = prompt.query;

  if (isGreeting(query)) {
    return `Hi! I'm ${avatarName}, your SafeLyf assistant — ${avatarPersonality}. I can help with hydration, air quality, hearing protection, device setup, and safety thresholds. What would you like to know?`;
  }
  if (isThanks(query)) {
    return `You're welcome! Stay safe out there. Tap me anytime if you have more questions about your SafeLyf devices.`;
  }
  if (isBye(query)) {
    return `Goodbye! Keep checking your devices and maintain that streak. I'll be here when you need me.`;
  }

  if (!hasRelevantResults(searchResults)) {
    return generateFallbackResponse(query, avatarName);
  }

  return synthesizeFromResults(query, searchResults, avatarName);
}

/** Simulated LLM latency for realistic UX */
export function estimateResponseDelay(text) {
  const base = 600;
  const perChar = 8;
  return Math.min(base + text.length * perChar, 2200);
}

export default generateRagResponse;
