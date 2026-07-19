import { getAllKnowledgeEntries } from '../knowledgeBase';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
  'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between',
  'out', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here',
  'there', 'when', 'where', 'why', 'how', 'all', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 'just', 'and', 'but', 'if', 'or', 'because', 'until',
  'while', 'about', 'against', 'what', 'which', 'who', 'whom', 'this', 'that',
  'these', 'those', 'am', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he',
  'she', 'it', 'they', 'them', 'their', 'tell', 'know', 'get', 'got',
]);

/** Synonym expansion for semantic-like matching */
const SYNONYMS = {
  water: ['hydration', 'tds', 'sipsafe', 'drink', 'sip'],
  hydration: ['water', 'sipsafe', 'drink', 'ml'],
  air: ['breathesafe', 'pm25', 'pm2.5', 'pollution', 'smoke'],
  noise: ['hearsafe', 'decibel', 'db', 'volume', 'hearing', 'loud'],
  filter: ['replace', 'maintenance', 'cartridge', 'lifespan'],
  device: ['sensor', 'keychain', 'bluetooth', 'safelyf'],
  streak: ['daily', 'check-in', 'habit'],
  family: ['household', 'share', 'report', 'children'],
  safe: ['safe', 'threshold', 'risk', 'level'],
  wildfire: ['smoke', 'fire', 'breathesafe'],
  tds: ['water quality', 'ppm', 'dissolved'],
  pm25: ['pm2.5', 'particulate', 'air quality'],
  db: ['decibel', 'noise', 'volume'],
};

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s.]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

function expandTokens(tokens) {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    expanded.add(token);
    const syns = SYNONYMS[token];
    if (syns) syns.forEach((s) => expanded.add(s.replace(/\s+/g, '')));
    for (const [key, values] of Object.entries(SYNONYMS)) {
      if (values.some((v) => v.replace(/\s+/g, '') === token || v === token)) {
        expanded.add(key);
        values.forEach((v) => expanded.add(v.replace(/\s+/g, '')));
      }
    }
  }
  return [...expanded];
}

function buildDocumentText(entry) {
  return [
    entry.title,
    entry.category,
    entry.content,
    ...(entry.tags || []),
    ...(entry.keywords || []),
  ].join(' ');
}

function computeTf(tokens) {
  const tf = {};
  for (const t of tokens) {
    tf[t] = (tf[t] || 0) + 1;
  }
  const max = Math.max(...Object.values(tf), 1);
  for (const k of Object.keys(tf)) {
    tf[k] = 0.5 + 0.5 * (tf[k] / max);
  }
  return tf;
}

function dotProduct(a, b) {
  let sum = 0;
  for (const k of Object.keys(a)) {
    if (b[k]) sum += a[k] * b[k];
  }
  return sum;
}

function magnitude(v) {
  return Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0));
}

function cosineSimilarity(a, b) {
  const magA = magnitude(a);
  const magB = magnitude(b);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(a, b) / (magA * magB);
}

let idfCache = null;

function buildIdf(entries) {
  const df = {};
  const n = entries.length;
  for (const entry of entries) {
    const unique = new Set(tokenize(buildDocumentText(entry)));
    for (const t of unique) {
      df[t] = (df[t] || 0) + 1;
    }
  }
  const idf = {};
  for (const [term, count] of Object.entries(df)) {
    idf[term] = Math.log(1 + n / count);
  }
  return idf;
}

function tfIdfVector(tokens, idf) {
  const tf = computeTf(tokens);
  const vec = {};
  for (const [term, freq] of Object.entries(tf)) {
    vec[term] = freq * (idf[term] || 1);
  }
  return vec;
}

function phraseBoost(queryTokens, entry) {
  const text = buildDocumentText(entry).toLowerCase();
  let boost = 0;
  for (let i = 0; i < queryTokens.length - 1; i++) {
    const phrase = `${queryTokens[i]} ${queryTokens[i + 1]}`;
    if (text.includes(phrase)) boost += 0.15;
  }
  if (entry.title && queryTokens.some((t) => entry.title.toLowerCase().includes(t))) {
    boost += 0.12;
  }
  if (entry.keywords?.some((k) => queryTokens.includes(k.toLowerCase()))) {
    boost += 0.1;
  }
  return boost;
}

function highlightSnippet(content, queryTokens) {
  const sentences = content.match(/[^.!?]+[.!?]+/g) || [content];
  let best = sentences[0];
  let bestScore = 0;
  for (const s of sentences) {
    const lower = s.toLowerCase();
    const score = queryTokens.reduce((acc, t) => acc + (lower.includes(t) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best.trim();
}

/**
 * Local semantic-style search using TF-IDF + cosine similarity.
 * @param {string} query
 * @param {{ limit?: number, minScore?: number }} [options]
 * @returns {Promise<import('./types.js').SearchResult[]>}
 */
export async function localSemanticSearch(query, options = {}) {
  const { limit = 5, minScore = 0 } = options;
  const entries = getAllKnowledgeEntries();

  if (!idfCache || idfCache.length !== entries.length) {
    idfCache = buildIdf(entries);
  }

  const rawTokens = tokenize(query);
  const queryTokens = expandTokens(rawTokens);
  const queryVec = tfIdfVector(queryTokens, idfCache);

  const scored = entries.map((entry) => {
    const docTokens = expandTokens(tokenize(buildDocumentText(entry)));
    const docVec = tfIdfVector(docTokens, idfCache);
    let score = cosineSimilarity(queryVec, docVec);
    score += phraseBoost(rawTokens, entry);
    score = Math.min(1, score);

    return {
      document: entry,
      score,
      highlight: highlightSnippet(entry.content, rawTokens),
    };
  });

  return scored
    .filter((r) => r.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export default localSemanticSearch;
