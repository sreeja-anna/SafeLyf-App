/**
 * Active knowledge search implementation.
 * To switch to Typesense: change the import below to typesenseSearch.
 */
import { localSemanticSearch } from './localSemanticSearch';

/** @type {import('./types.js').KnowledgeSearchFn} */
export const searchKnowledgeBase = localSemanticSearch;

export default searchKnowledgeBase;
