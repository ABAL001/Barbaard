import { SERVICES } from './services';
import type { Service } from '@/types';
import { distance } from 'fastest-levenshtein';

/**
 * Normalize a string for matching:
 * - lowercase
 * - replace separators (+, &, en, /) with standardized separator
 * - trim whitespace
 * - remove accents
 */
function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/\s*[+&/]\s*/g, ' + ')
    .replace(/\s+en\s+/g, ' + ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenize a string into individual words
 */
function tokenize(str: string): string[] {
  return normalize(str)
    .split(/[\s+]+/)
    .filter(t => t.length > 1);
}

// Pre-computed normalized service names
const normalizedServices = SERVICES.map(s => ({
  service: s,
  normalized: normalize(s.name),
  tokens: tokenize(s.name),
}));

/**
 * Match a calendar event title to a service from the price list.
 * Uses a layered approach for best accuracy.
 *
 * Returns the matched service and confidence level, or null if no match.
 */
export function matchService(eventTitle: string): { service: Service; confidence: 'exact' | 'substring' | 'token' | 'fuzzy' } | null {
  const normalizedTitle = normalize(eventTitle);
  const titleTokens = tokenize(eventTitle);

  // Layer 1: Exact match after normalization
  for (const { service, normalized } of normalizedServices) {
    if (normalizedTitle === normalized) {
      return { service, confidence: 'exact' };
    }
  }

  // Layer 2: Substring match (service name contained in event title)
  // Try longest service names first to prefer more specific matches
  const sortedByLength = [...normalizedServices].sort((a, b) => b.normalized.length - a.normalized.length);
  for (const { service, normalized } of sortedByLength) {
    if (normalizedTitle.includes(normalized)) {
      return { service, confidence: 'substring' };
    }
  }

  // Layer 3: Token-based scoring
  let bestTokenMatch: { service: Service; score: number } | null = null;
  for (const { service, tokens } of normalizedServices) {
    if (tokens.length === 0) continue;
    const matchedTokens = tokens.filter(t => titleTokens.includes(t));
    const score = matchedTokens.length / tokens.length;
    if (score >= 0.6 && (!bestTokenMatch || score > bestTokenMatch.score)) {
      bestTokenMatch = { service, score };
    }
  }
  if (bestTokenMatch) {
    return { service: bestTokenMatch.service, confidence: 'token' };
  }

  // Layer 4: Levenshtein distance (fuzzy match)
  let bestFuzzyMatch: { service: Service; distance: number } | null = null;
  for (const { service, normalized } of normalizedServices) {
    const dist = distance(normalizedTitle, normalized);
    const maxLen = Math.max(normalizedTitle.length, normalized.length);
    const similarity = 1 - dist / maxLen;

    if (similarity >= 0.7 && (!bestFuzzyMatch || dist < bestFuzzyMatch.distance)) {
      bestFuzzyMatch = { service, distance: dist };
    }
  }
  if (bestFuzzyMatch) {
    return { service: bestFuzzyMatch.service, confidence: 'fuzzy' };
  }

  // No match found
  return null;
}
