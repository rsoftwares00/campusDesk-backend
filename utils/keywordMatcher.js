const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'was', 'are', 'were', 'it', 'my', 'near', 'around',
  'lost', 'found', 'item', 'missing', 'please', 'help', 'campus', 'block', 'room',
]);

export function extractKeywords(text = '') {
  if (typeof text !== 'string') return [];
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return [...new Set(words)];
}

export function findKeywordMatches(targetItem, candidateItems = []) {
  const targetKeywords = new Set(
    targetItem.keywords?.length
      ? targetItem.keywords
      : extractKeywords(`${targetItem.title} ${targetItem.description} ${targetItem.category}`)
  );

  if (targetKeywords.size === 0) return [];

  const matches = [];
  for (const candidate of candidateItems) {
    if (String(candidate._id) === String(targetItem._id)) continue;
    if (candidate.type === targetItem.type) continue;
    if (candidate.status !== 'Pending') continue;

    const candKeywords = candidate.keywords?.length
      ? candidate.keywords
      : extractKeywords(`${candidate.title} ${candidate.description} ${candidate.category}`);

    const overlap = candKeywords.filter((k) => targetKeywords.has(k));
    const sameCategory =
      candidate.category && targetItem.category && candidate.category === targetItem.category;

    if (overlap.length > 0 || (sameCategory && targetKeywords.size > 0)) {
      const score = overlap.length * 2 + (sameCategory ? 1 : 0);
      if (score >= 2 || overlap.length >= 1) {
        matches.push({
          item: candidate,
          matchedKeywords: overlap,
          score,
        });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 5);
}
