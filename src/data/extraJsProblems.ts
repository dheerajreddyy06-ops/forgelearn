import type { Problem } from '../types';

export const EXTRA_JS_PROBLEMS: Problem[] = [
  {
    id: 'chunk-array-groups',
    title: 'Array Chunk Splitter',
    slug: 'array-chunk-splitter',
    trackId: 'fundamentals',
    language: 'javascript',
    difficulty: 'Easy',
    xp: 30,
    tags: ['arrays', 'slicing', 'pagination'],
    functionName: 'chunkArray',
    signature: 'function chunkArray(items, size)',
    summary: 'Split an array into evenly sized subarrays (last chunk holds any remainder).',
    description:
      'Given an array `items` and a positive integer `size`, return a new array of subarrays each of length up to `size`. Return `[]` if `items` is empty or `size <= 0`.',
    constraints: ['Do not mutate `items`.', 'Target O(n) time.'],
    examples: [
      { input: 'chunkArray([1, 2, 3, 4, 5], 2)', output: '[[1, 2], [3, 4], [5]]' },
      { input: 'chunkArray([1, 2, 3], 0)', output: '[]' },
    ],
    hints: ['Step a loop index `i += size` and push `items.slice(i, i + size)`.'],
    starterCode: `function chunkArray(items, size) {
  if (!Array.isArray(items) || size <= 0) return [];
  // Split items into groups of length size
  return [];
}
`,
    solutionCode: `function chunkArray(items, size) {
  if (!Array.isArray(items) || size <= 0) return [];
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}
`,
    testCases: [
      { id: 'c1', args: [[1, 2, 3, 4, 5], 2], expected: [[1, 2], [3, 4], [5]], label: 'Remainder chunk' },
      { id: 'c2', args: [[1, 2, 3], 0], expected: [], label: 'Invalid size <= 0' },
      { id: 'c3', args: [['a', 'b'], 5], expected: [['a', 'b']], hidden: true, label: 'Size larger than array' },
      { id: 'c4', args: [[], 3], expected: [], hidden: true, label: 'Empty input array' },
    ],
  },
  {
    id: 'longest-unique-substring',
    title: 'Longest Unique Substring Length',
    slug: 'longest-unique-substring-length',
    trackId: 'arrays-strings',
    language: 'javascript',
    difficulty: 'Medium',
    xp: 75,
    tags: ['sliding-window', 'strings', 'hash-map'],
    functionName: 'longestUniqueLength',
    signature: 'function longestUniqueLength(text)',
    summary: 'Return the length of the longest substring without repeating characters.',
    description:
      'Given a string `text`, compute the length of the longest contiguous substring that contains **no repeated characters**. Solve in O(n) time using a variable-size sliding window.',
    constraints: ['0 <= text.length <= 50,000', 'Case-sensitive characters.'],
    examples: [
      { input: 'longestUniqueLength("abcabcbb")', output: '3', explanation: '"abc" has length 3.' },
      { input: 'longestUniqueLength("bbbbb")', output: '1' },
    ],
    hints: [
      'Track each character’s most recent index in a `Map`.',
      'Whenever `seen.get(ch) >= left`, jump `left` to `seen.get(ch) + 1`.',
    ],
    starterCode: `function longestUniqueLength(text) {
  let left = 0;
  let best = 0;
  // Variable sliding window with last-seen index map
  return best;
}
`,
    solutionCode: `function longestUniqueLength(text) {
  const lastSeen = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    const ch = text[right];
    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {
      left = lastSeen.get(ch) + 1;
    }
    lastSeen.set(ch, right);
    const len = right - left + 1;
    if (len > best) best = len;
  }
  return best;
}
`,
    testCases: [
      { id: 'lu1', args: ['abcabcbb'], expected: 3, label: 'Repeating cycle' },
      { id: 'lu2', args: ['bbbbb'], expected: 1, label: 'Single repeated char' },
      { id: 'lu3', args: ['pwwkew'], expected: 3, hidden: true, label: 'Window jump mid-string' },
      { id: 'lu4', args: [''], expected: 0, hidden: true, label: 'Empty string' },
    ],
  },
  {
    id: 'climbing-stairs-dp',
    title: 'Step Combinations (DP)',
    slug: 'step-combinations-dp',
    trackId: 'algorithms',
    language: 'javascript',
    difficulty: 'Easy',
    xp: 45,
    tags: ['dynamic-programming', 'math'],
    functionName: 'countClimbWays',
    signature: 'function countClimbWays(steps)',
    summary: 'Count distinct ways to climb `steps` taking 1 or 2 steps at a time.',
    description:
      'You are climbing a staircase of `steps` steps. Each move advances either `1` or `2` steps. Return the total number of distinct ways to reach the top. Return `0` when `steps <= 0`.',
    constraints: ['0 <= steps <= 50', 'Use O(1) space iterative DP instead of exponential recursion.'],
    examples: [
      { input: 'countClimbWays(3)', output: '3', explanation: '1+1+1, 1+2, 2+1.' },
      { input: 'countClimbWays(5)', output: '8' },
    ],
    hints: ['Each state depends only on the previous two totals: `ways(n) = ways(n-1) + ways(n-2)`.'],
    starterCode: `function countClimbWays(steps) {
  if (steps <= 0) return 0;
  if (steps <= 2) return steps;
  // Iterative bottom-up DP
  return 0;
}
`,
    solutionCode: `function countClimbWays(steps) {
  if (steps <= 0) return 0;
  if (steps <= 2) return steps;
  let prev2 = 1;
  let prev1 = 2;
  for (let i = 3; i <= steps; i++) {
    const next = prev1 + prev2;
    prev2 = prev1;
    prev1 = next;
  }
  return prev1;
}
`,
    testCases: [
      { id: 'dp1', args: [3], expected: 3, label: '3 steps' },
      { id: 'dp2', args: [5], expected: 8, label: '5 steps' },
      { id: 'dp3', args: [0], expected: 0, hidden: true, label: 'Zero boundary' },
      { id: 'dp4', args: [10], expected: 89, hidden: true, label: '10 steps' },
    ],
  },
  {
    id: 'rotate-matrix-90',
    title: 'Rotate Square Matrix 90°',
    slug: 'rotate-square-matrix-90',
    trackId: 'algorithms',
    language: 'javascript',
    difficulty: 'Medium',
    xp: 80,
    tags: ['matrix', 'arrays', 'geometry'],
    functionName: 'rotateMatrix90',
    signature: 'function rotateMatrix90(matrix)',
    summary: 'Return a new n×n matrix rotated 90 degrees clockwise.',
    description:
      'Given an `n × n` 2D array `matrix`, return a **new** matrix rotated 90 degrees clockwise without mutating the original matrix.',
    constraints: ['0 <= n <= 100', 'All rows have length equal to matrix.length.'],
    examples: [
      {
        input: 'rotateMatrix90([[1, 2], [3, 4]])',
        output: '[[3, 1], [4, 2]]',
      },
    ],
    hints: ['Cell `(r, c)` moves to `(c, n - 1 - r)` in the rotated matrix.'],
    starterCode: `function rotateMatrix90(matrix) {
  const n = matrix.length;
  if (n === 0) return [];
  // Build and return a rotated n x n matrix
  return [];
}
`,
    solutionCode: `function rotateMatrix90(matrix) {
  const n = matrix.length;
  if (n === 0) return [];
  const out = Array.from({ length: n }, () => new Array(n));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out[c][n - 1 - r] = matrix[r][c];
    }
  }
  return out;
}
`,
    testCases: [
      {
        id: 'rm1',
        args: [[[1, 2], [3, 4]]],
        expected: [[3, 1], [4, 2]],
        label: '2x2 clockwise rotation',
      },
      {
        id: 'rm2',
        args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]],
        expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]],
        hidden: true,
        label: '3x3 clockwise rotation',
      },
      { id: 'rm3', args: [[]], expected: [], hidden: true, label: 'Empty matrix' },
    ],
  },
];
