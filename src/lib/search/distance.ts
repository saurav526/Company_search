// Calculates typo edit distances and character bigram similarity scores between query words and company names.
/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) edit distance.
 * Treats adjacent character transpositions (e.g. "Chnadika" -> "Chandika" or
 * "100173" -> "100137") as cost 1 rather than 2.
 */
export function damerauLevenshtein(a: string, b: string, maxDist = Infinity): number {
  const m = a.length;
  const n = b.length;
  if (a === b) return 0;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;

  // Reuse flat arrays for speed across 600 companies
  const cols = n + 1;
  const d = new Int32Array((m + 1) * cols);

  for (let i = 0; i <= m; i++) d[i * cols] = i;
  for (let j = 0; j <= n; j++) d[j] = j;

  for (let i = 1; i <= m; i++) {
    let rowMin = Infinity;
    const ai = a.charCodeAt(i - 1);
    const prevAi = i > 1 ? a.charCodeAt(i - 2) : -1;

    for (let j = 1; j <= n; j++) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;

      let best = d[(i - 1) * cols + j] + 1; // deletion
      const ins = d[i * cols + (j - 1)] + 1; // insertion
      if (ins < best) best = ins;
      const sub = d[(i - 1) * cols + (j - 1)] + cost; // substitution
      if (sub < best) best = sub;

      if (
        i > 1 &&
        j > 1 &&
        ai === b.charCodeAt(j - 2) &&
        prevAi === bj
      ) {
        const trans = d[(i - 2) * cols + (j - 2)] + cost;
        if (trans < best) best = trans;
      }

      d[i * cols + j] = best;
      if (best < rowMin) rowMin = best;
    }

    if (rowMin > maxDist && i < m - maxDist) {
      // Safe early bail only when length diff cannot pull score back below maxDist
      if (rowMin - (m - i) > maxDist) return maxDist + 1;
    }
  }

  return d[m * cols + n];
}

/**
 * Character bigram Sorensen-Dice coefficient in [0, 1].
 */
export function bigramDice(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigramsA = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    bigramsA.set(bg, (bigramsA.get(bg) ?? 0) + 1);
  }

  let matches = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const bg = b.slice(i, i + 2);
    const count = bigramsA.get(bg) ?? 0;
    if (count > 0) {
      matches++;
      bigramsA.set(bg, count - 1);
    }
  }

  return (2 * matches) / (a.length - 1 + (b.length - 1));
}
