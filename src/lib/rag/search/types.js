/**
 * @typedef {Object} KnowledgeEntry
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {string} content
 * @property {string[]} [tags]
 * @property {string[]} [keywords]
 */

/**
 * @typedef {Object} SearchResult
 * @property {KnowledgeEntry} document
 * @property {number} score - Relevance score 0–1
 * @property {string} [highlight]
 */

/**
 * @typedef {Object} SearchOptions
 * @property {number} [limit=5]
 * @property {number} [minScore=0]
 */

/**
 * Knowledge search interface — swap implementations in search/index.js.
 * @typedef {(query: string, options?: SearchOptions) => Promise<SearchResult[]>} KnowledgeSearchFn
 */

export {};
