/**
 * Lightweight fuzzy search with scoring.
 *
 * Matching strategy (in priority order):
 *  1. Exact substring match           → highest score
 *  2. Word-start / prefix match       → high score
 *  3. Acronym match (first letters)   → medium score
 *  4. Character-sequence match (fuzzy) → scored by gap penalty
 *
 * Returns null when there is no reasonable match,
 * or { score, highlighted } when a match is found.
 */

function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim();
}

function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function fuzzyMatch(query, target) {
  const q = normalize(query);
  const t = normalize(target);

  if (!q) return null;

  // 1) Exact substring
  if (t.includes(q)) {
    const idx = t.indexOf(q);
    const atStart = idx === 0 || t[idx - 1] === ' ';
    return { score: atStart ? 100 : 90 };
  }

  // 2) Every query word is a prefix of some target word
  const qWords = q.split(/\s+/);
  const tWords = t.split(/\s+/);
  const allPrefixMatch = qWords.every((qw) =>
    tWords.some((tw) => tw.startsWith(qw))
  );
  if (allPrefixMatch) {
    return { score: 80 };
  }

  // 3) Acronym match (e.g. "pvc" → "PVC Pipe Cement")
  const acronym = tWords.map((w) => w[0]).join('');
  if (acronym.includes(q)) {
    return { score: 70 };
  }

  // 4) Fuzzy character sequence match
  let qi = 0;
  let gaps = 0;
  let lastMatchIdx = -1;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      if (lastMatchIdx >= 0 && ti - lastMatchIdx > 1) {
        gaps += ti - lastMatchIdx - 1;
      }
      lastMatchIdx = ti;
      qi++;
    }
  }
  if (qi === q.length) {
    const coverage = q.length / t.length;
    const gapPenalty = Math.min(gaps * 2, 30);
    const score = Math.max(10, 60 * coverage + 20 - gapPenalty);
    return { score };
  }

  // 5) Edit distance for short queries (handles transpositions / single typo)
  if (q.length >= 3) {
    for (const tw of tWords) {
      const maxDist = q.length <= 4 ? 1 : 2;
      const dist = editDistance(q, tw.slice(0, q.length + maxDist));
      if (dist <= maxDist) {
        return { score: 50 - dist * 10 };
      }
    }
    // Also check edit distance against full target substrings
    if (q.length <= t.length) {
      for (let i = 0; i <= t.length - q.length; i++) {
        const sub = t.slice(i, i + q.length);
        const dist = editDistance(q, sub);
        if (dist <= 1) {
          return { score: 45 };
        }
      }
    }
  }

  return null;
}

/**
 * Search a list of items with fuzzy matching.
 *
 * @param {string} query          - user input
 * @param {Array}  items          - array of objects to search
 * @param {Array}  fields         - keys to match against (e.g. ['name', 'category'])
 * @param {number} [limit=10]     - max results
 * @param {number} [threshold=15] - minimum score to include
 * @returns {Array} items sorted by best match score (descending)
 */
export function fuzzySearch(query, items, fields, limit = 10, threshold = 15) {
  if (!query.trim()) return [];

  const scored = [];

  for (const item of items) {
    let bestScore = 0;
    for (const field of fields) {
      const val = item[field];
      if (typeof val !== 'string') continue;
      const result = fuzzyMatch(query, val);
      if (result && result.score > bestScore) {
        bestScore = result.score;
      }
    }
    if (bestScore >= threshold) {
      scored.push({ item, score: bestScore });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

/**
 * Fuzzy-filter categories.
 */
export function fuzzyFilterCategories(query, cats, limit = 3) {
  if (!query.trim()) return [];
  return cats
    .filter((c) => c !== 'All')
    .map((c) => ({ cat: c, match: fuzzyMatch(query, c) }))
    .filter((r) => r.match !== null)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, limit)
    .map((r) => r.cat);
}
