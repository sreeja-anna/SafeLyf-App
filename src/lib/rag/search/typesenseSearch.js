/**
 * Typesense search stub — replace localSemanticSearch with this when Typesense is ready.
 *
 * Expected env vars (future):
 *   VITE_TYPESENSE_HOST, VITE_TYPESENSE_API_KEY, VITE_TYPESENSE_COLLECTION
 *
 * @param {string} query
 * @param {{ limit?: number, minScore?: number }} [options]
 * @returns {Promise<import('./types.js').SearchResult[]>}
 */
export async function typesenseSearch(_query, _options = {}) {
  throw new Error(
    'Typesense search is not configured. Set VITE_TYPESENSE_* env vars and implement typesenseSearch, ' +
    'then swap the export in search/index.js.',
  );
}

export default typesenseSearch;
