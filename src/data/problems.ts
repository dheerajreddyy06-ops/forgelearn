import type { Problem } from '../types';

export const SEED_PROBLEMS: Array<Omit<Problem, 'language'>> = [
  // Track 1: Core Foundations
  {
    id: 'fizzbuzz-rules',
    title: 'Modular Label Sequence',
    slug: 'modular-label-sequence',
    trackId: 'fundamentals',
    difficulty: 'Easy',
    xp: 25,
    tags: ['loops', 'conditionals', 'math'],
    functionName: 'buildLabels',
    signature: 'function buildLabels(n)',
    summary: 'Generate labels from 1 to n replacing multiples of 3, 5, and 15.',
    description:
      'Return an array of length `n` for integers `1` through `n`. Replace multiples of `3` with `"Fizz"`, multiples of `5` with `"Buzz"`, multiples of both `3` and `5` with `"FizzBuzz"`, and keep all other numbers as their decimal string representation.',
    constraints: ['0 <= n <= 500', 'Return an empty array when n is 0.'],
    examples: [
      {
        input: 'buildLabels(5)',
        output: '["1", "2", "Fizz", "4", "Buzz"]',
      },
      {
        input: 'buildLabels(15) (last item)',
        output: '"FizzBuzz"',
        explanation: '15 is divisible by both 3 and 5.',
      },
    ],
    hints: [
      'Check divisibility by 15 before checking 3 or 5 separately.',
      'Convert plain integers with String(i) so every array item has the same type.',
    ],
    starterCode: `function buildLabels(n) {
  // Return an array of strings from 1 to n
  const result = [];
  for (let i = 1; i <= n; i++) {
    // Write your logic here
  }
  return result;
}
`,
    solutionCode: `function buildLabels(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) result.push('FizzBuzz');
    else if (i % 3 === 0) result.push('Fizz');
    else if (i % 5 === 0) result.push('Buzz');
    else result.push(String(i));
  }
  return result;
}
`,
    testCases: [
      { id: 't1', args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'], label: 'Basic range 1..5' },
      { id: 't2', args: [0], expected: [], label: 'Empty boundary n = 0' },
      {
        id: 't3',
        args: [15],
        expected: [
          '1', '2', 'Fizz', '4', 'Buzz',
          'Fizz', '7', '8', 'Fizz', 'Buzz',
          '11', 'Fizz', '13', '14', 'FizzBuzz',
        ],
        hidden: true,
        label: 'Includes multiple of 15',
      },
    ],
  },
  {
    id: 'clean-palindrome',
    title: 'Alphanumeric Palindrome Check',
    slug: 'alphanumeric-palindrome-check',
    trackId: 'fundamentals',
    difficulty: 'Easy',
    xp: 25,
    tags: ['strings', 'two-pointers', 'regex'],
    functionName: 'isNormalizedPalindrome',
    signature: 'function isNormalizedPalindrome(text)',
    summary: 'Verify if a string reads the same forward and backward ignoring case and punctuation.',
    description:
      'Given a string `text`, keep only ASCII letters (`a-z`, `A-Z`) and digits (`0-9`), convert letters to lowercase, and return `true` if the cleaned string is a palindrome; otherwise return `false`.',
    constraints: ['0 <= text.length <= 10,000', 'An empty string after cleaning is a palindrome.'],
    examples: [
      { input: 'isNormalizedPalindrome("Never odd, or even!")', output: 'true' },
      { input: 'isNormalizedPalindrome("Code Lab 42")', output: 'false' },
    ],
    hints: [
      'Normalize first with text.toLowerCase().replace(/[^a-z0-9]/g, "").',
      'Compare characters with two pointers moving inward from both ends.',
    ],
    starterCode: `function isNormalizedPalindrome(text) {
  // Ignore punctuation, spaces, and letter casing
  return false;
}
`,
    solutionCode: `function isNormalizedPalindrome(text) {
  const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  let left = 0;
  let right = cleaned.length - 1;
  while (left < right) {
    if (cleaned[left] !== cleaned[right]) return false;
    left++;
    right--;
  }
  return true;
}
`,
    testCases: [
      { id: 't1', args: ['Never odd, or even!'], expected: true, label: 'Phrase with punctuation' },
      { id: 't2', args: ['Code Lab 42'], expected: false, label: 'Non-palindrome with digits' },
      { id: 't3', args: ['   ...   '], expected: true, hidden: true, label: 'Only punctuation' },
      { id: 't4', args: ['12a21'], expected: true, hidden: true, label: 'Mixed digits and letter' },
    ],
  },
  {
    id: 'unique-element-sum',
    title: 'Sum of Non-Repeating Numbers',
    slug: 'sum-of-non-repeating-numbers',
    trackId: 'fundamentals',
    difficulty: 'Easy',
    xp: 30,
    tags: ['frequency-map', 'arrays'],
    functionName: 'sumUnique',
    signature: 'function sumUnique(nums)',
    summary: 'Add up only the values that appear exactly once in an array.',
    description:
      'Given an array of integers `nums`, return the sum of every number whose frequency in `nums` is **exactly 1**. If every value repeats or the array is empty, return `0`.',
    constraints: ['0 <= nums.length <= 10,000', '-10^5 <= nums[i] <= 10^5'],
    examples: [
      { input: 'sumUnique([2, 3, 2, 4])', output: '7', explanation: 'Only 3 and 4 appear once.' },
      { input: 'sumUnique([5, 5, 5])', output: '0' },
    ],
    hints: [
      'Use a Map<number, number> to count how many times each integer appears.',
      'Loop over the Map entries and add keys where count === 1.',
    ],
    starterCode: `function sumUnique(nums) {
  // Sum numbers that appear exactly once
  return 0;
}
`,
    solutionCode: `function sumUnique(nums) {
  const counts = new Map();
  for (const num of nums) {
    counts.set(num, (counts.get(num) ?? 0) + 1);
  }
  let total = 0;
  for (const [num, count] of counts.entries()) {
    if (count === 1) total += num;
  }
  return total;
}
`,
    testCases: [
      { id: 't1', args: [[2, 3, 2, 4]], expected: 7, label: 'Mixed duplicates and uniques' },
      { id: 't2', args: [[5, 5, 5]], expected: 0, label: 'All duplicates' },
      { id: 't3', args: [[-3, 10, -3, -2]], expected: 8, hidden: true, label: 'Handles negative numbers' },
      { id: 't4', args: [[]], expected: 0, hidden: true, label: 'Empty input' },
    ],
  },

  // Track 2: Arrays & Strings
  {
    id: 'window-max-sum',
    title: 'Fixed-Window Maximum Sum',
    slug: 'fixed-window-maximum-sum',
    trackId: 'arrays-strings',
    difficulty: 'Easy',
    xp: 40,
    tags: ['sliding-window', 'arrays'],
    functionName: 'maxWindowSum',
    signature: 'function maxWindowSum(nums, k)',
    summary: 'Find the largest sum among all contiguous subarrays of length k.',
    description:
      'Given an array of integers `nums` and a window size `k`, return the maximum possible sum of any contiguous subarray of exactly `k` elements. Return `null` if `k <= 0` or `k > nums.length`.',
    constraints: ['0 <= nums.length <= 50,000', 'Target O(n) time using a sliding window.'],
    examples: [
      { input: 'maxWindowSum([2, 1, 5, 1, 3, 2], 3)', output: '9', explanation: '[5, 1, 3] has sum 9.' },
      { input: 'maxWindowSum([4, 2], 3)', output: 'null' },
    ],
    hints: [
      'Compute the sum of the first k elements once.',
      'For each step forward, add nums[i] and subtract nums[i - k].',
    ],
    starterCode: `function maxWindowSum(nums, k) {
  if (k <= 0 || k > nums.length) return null;
  // Slide the window across nums
  return 0;
}
`,
    solutionCode: `function maxWindowSum(nums, k) {
  if (k <= 0 || k > nums.length) return null;
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += nums[i];
  let best = windowSum;
  for (let i = k; i < nums.length; i++) {
    windowSum += nums[i] - nums[i - k];
    if (windowSum > best) best = windowSum;
  }
  return best;
}
`,
    testCases: [
      { id: 't1', args: [[2, 1, 5, 1, 3, 2], 3], expected: 9, label: 'Standard positive array' },
      { id: 't2', args: [[4, 2], 3], expected: null, label: 'Window larger than array' },
      { id: 't3', args: [[-5, -2, -8, -1, -3], 2], expected: -4, hidden: true, label: 'All negative numbers' },
      { id: 't4', args: [[7, 4, 2], 0], expected: null, hidden: true, label: 'Zero window size' },
    ],
  },
  {
    id: 'run-length-compress',
    title: 'Run-Length String Encoder',
    slug: 'run-length-string-encoder',
    trackId: 'arrays-strings',
    difficulty: 'Medium',
    xp: 60,
    tags: ['strings', 'compression', 'two-pointers'],
    functionName: 'encodeRuns',
    signature: 'function encodeRuns(input)',
    summary: 'Compress consecutive duplicate characters into char+count tokens.',
    description:
      'Encode consecutive runs of identical characters as `<char><count>`. Return an empty string for empty input. Note: even single characters carry the count `1` so decoding is unambiguous.',
    constraints: ['0 <= input.length <= 10,000', 'Case-sensitive: "a" and "A" are distinct runs.'],
    examples: [
      { input: 'encodeRuns("aaabbc")', output: '"a3b2c1"' },
      { input: 'encodeRuns("aAAa")', output: '"a1A2a1"' },
    ],
    hints: [
      'Track the start index of each run and advance while input[j] === input[i].',
      'Push tokens into an array and join("") at the end.',
    ],
    starterCode: `function encodeRuns(input) {
  if (!input) return '';
  // Build run-length encoded output
  return '';
}
`,
    solutionCode: `function encodeRuns(input) {
  if (!input) return '';
  const parts = [];
  let i = 0;
  while (i < input.length) {
    let j = i + 1;
    while (j < input.length && input[j] === input[i]) j++;
    parts.push(input[i] + String(j - i));
    i = j;
  }
  return parts.join('');
}
`,
    testCases: [
      { id: 't1', args: ['aaabbc'], expected: 'a3b2c1', label: 'Simple runs' },
      { id: 't2', args: ['aAAa'], expected: 'a1A2a1', label: 'Case sensitivity' },
      { id: 't3', args: [''], expected: '', hidden: true, label: 'Empty string' },
      { id: 't4', args: ['zzzzz'], expected: 'z5', hidden: true, label: 'Single long run' },
    ],
  },
  {
    id: 'group-anagrams',
    title: 'Canonical Anagram Grouper',
    slug: 'canonical-anagram-grouper',
    trackId: 'arrays-strings',
    difficulty: 'Medium',
    xp: 70,
    tags: ['hash-map', 'sorting', 'strings'],
    functionName: 'groupAnagrams',
    signature: 'function groupAnagrams(words)',
    summary: 'Cluster words that contain the exact same characters, sorted deterministically.',
    description:
      'Given an array of lowercase strings `words`, group anagrams together. Sort words inside each group alphabetically, and sort the outer list of groups by each group’s first word so output is completely deterministic.',
    constraints: ['0 <= words.length <= 2,000', 'Preserve duplicate words if present.'],
    examples: [
      {
        input: 'groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])',
        output: '[["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]',
      },
    ],
    hints: [
      'A word sorted by its characters (`word.split("").sort().join("")`) makes a great grouping key.',
      'Sort each bucket with `.sort()`, then sort buckets by `a[0].localeCompare(b[0])`.',
    ],
    starterCode: `function groupAnagrams(words) {
  // Group anagrams and sort both inner and outer arrays
  return [];
}
`,
    solutionCode: `function groupAnagrams(words) {
  const buckets = new Map();
  for (const word of words) {
    const key = word.split('').sort().join('');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(word);
  }
  return Array.from(buckets.values())
    .map((group) => group.sort())
    .sort((a, b) => a[0].localeCompare(b[0]));
}
`,
    testCases: [
      {
        id: 't1',
        args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
        expected: [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']],
        label: 'Classic anagram set',
      },
      { id: 't2', args: [[]], expected: [], label: 'Empty list' },
      {
        id: 't3',
        args: [['ab', 'ba', 'ab', 'c']],
        expected: [['ab', 'ab', 'ba'], ['c']],
        hidden: true,
        label: 'Preserves duplicate entries',
      },
    ],
  },

  // Track 3: Algorithmic Thinking
  {
    id: 'two-sum-indices',
    title: 'Target Pair Lookup',
    slug: 'target-pair-lookup',
    trackId: 'algorithms',
    difficulty: 'Easy',
    xp: 40,
    tags: ['hash-map', 'arrays'],
    functionName: 'findTargetPair',
    signature: 'function findTargetPair(nums, target)',
    summary: 'Return indices [i, j] with i < j whose values add up to target in O(n) time.',
    description:
      'Given an array of integers `nums` and a number `target`, return the two distinct indices `[i, j]` (`i < j`) such that `nums[i] + nums[j] === target`. Return `null` if no valid pair exists.',
    constraints: ['You may not use the same index twice.', 'Return the first pair discovered when scanning left to right.'],
    examples: [
      { input: 'findTargetPair([2, 7, 11, 15], 9)', output: '[0, 1]' },
      { input: 'findTargetPair([3, 3], 6)', output: '[0, 1]' },
    ],
    hints: [
      'Store each seen value and its index in a Map.',
      'Before inserting nums[i], check whether target - nums[i] is already in the Map.',
    ],
    starterCode: `function findTargetPair(nums, target) {
  // Return [i, j] or null
  return null;
}
`,
    solutionCode: `function findTargetPair(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}
`,
    testCases: [
      { id: 't1', args: [[2, 7, 11, 15], 9], expected: [0, 1], label: 'First two elements match' },
      { id: 't2', args: [[3, 3], 6], expected: [0, 1], label: 'Duplicate values' },
      { id: 't3', args: [[1, 4, 8], 20], expected: null, hidden: true, label: 'No solution exists' },
      { id: 't4', args: [[-4, 5, 9, -2], 3], expected: [1, 3], hidden: true, label: 'Negative complement' },
    ],
  },
  {
    id: 'balanced-delimiters',
    title: 'Balanced Bracket Validator',
    slug: 'balanced-bracket-validator',
    trackId: 'algorithms',
    difficulty: 'Medium',
    xp: 65,
    tags: ['stack', 'parsing'],
    functionName: 'areBracketsBalanced',
    signature: 'function areBracketsBalanced(expr)',
    summary: 'Validate nested (), [], and {} brackets while ignoring non-bracket characters.',
    description:
      'Given an expression string `expr`, return `true` if every opening bracket `(`, `[`, `{` is closed by the matching type in proper LIFO order. Ignore all other characters (letters, operators, spaces).',
    constraints: ['0 <= expr.length <= 20,000', 'An expression without brackets is considered balanced.'],
    examples: [
      { input: 'areBracketsBalanced("fn(a[0], { b: 1 })")', output: 'true' },
      { input: 'areBracketsBalanced("([)]")', output: 'false' },
    ],
    hints: [
      'Push opening brackets onto a stack array.',
      'On a closing bracket, pop the stack and verify it matches the expected opener.',
    ],
    starterCode: `function areBracketsBalanced(expr) {
  const stack = [];
  // Validate (), [], and {} nesting
  return true;
}
`,
    solutionCode: `function areBracketsBalanced(expr) {
  const stack = [];
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const openers = new Set(['(', '[', '{']);
  for (const ch of expr) {
    if (openers.has(ch)) {
      stack.push(ch);
    } else if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}
`,
    testCases: [
      { id: 't1', args: ['fn(a[0], { b: 1 })'], expected: true, label: 'Code expression with text' },
      { id: 't2', args: ['([)]'], expected: false, label: 'Crossed nesting' },
      { id: 't3', args: ['((('], expected: false, hidden: true, label: 'Unclosed openers' },
      { id: 't4', args: ['plain text'], expected: true, hidden: true, label: 'No brackets present' },
    ],
  },
  {
    id: 'binary-insert-index',
    title: 'Binary Search Insert Position',
    slug: 'binary-search-insert-position',
    trackId: 'algorithms',
    difficulty: 'Medium',
    xp: 65,
    tags: ['binary-search', 'arrays'],
    functionName: 'searchInsertPos',
    signature: 'function searchInsertPos(sortedNums, target)',
    summary: 'Locate target in a sorted array or the index where it belongs in O(log n).',
    description:
      'Given a strictly ascending array `sortedNums` and a `target` number, return the index if `target` is present. Otherwise, return the smallest index where inserting `target` keeps `sortedNums` sorted.',
    constraints: ['0 <= sortedNums.length <= 100,000', 'Target O(log n) time complexity.'],
    examples: [
      { input: 'searchInsertPos([1, 3, 5, 6], 5)', output: '2' },
      { input: 'searchInsertPos([1, 3, 5, 6], 2)', output: '1' },
    ],
    hints: [
      'Maintain inclusive bounds lo = 0 and hi = sortedNums.length - 1.',
      'When the loop finishes without an exact match, lo is the exact insert position.',
    ],
    starterCode: `function searchInsertPos(sortedNums, target) {
  let lo = 0;
  let hi = sortedNums.length - 1;
  // Implement binary search
  return lo;
}
`,
    solutionCode: `function searchInsertPos(sortedNums, target) {
  let lo = 0;
  let hi = sortedNums.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (sortedNums[mid] === target) return mid;
    if (sortedNums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return lo;
}
`,
    testCases: [
      { id: 't1', args: [[1, 3, 5, 6], 5], expected: 2, label: 'Target found' },
      { id: 't2', args: [[1, 3, 5, 6], 2], expected: 1, label: 'Middle insertion' },
      { id: 't3', args: [[1, 3, 5, 6], 7], expected: 4, hidden: true, label: 'Insert at end' },
      { id: 't4', args: [[], 10], expected: 0, hidden: true, label: 'Empty sorted array' },
    ],
  },

  // Track 4: Data & Real-World Logic
  {
    id: 'flatten-dot-keys',
    title: 'Flatten Nested Config Object',
    slug: 'flatten-nested-config-object',
    trackId: 'data-objects',
    difficulty: 'Medium',
    xp: 75,
    tags: ['recursion', 'objects', 'json'],
    functionName: 'flattenObject',
    signature: 'function flattenObject(obj)',
    summary: 'Convert deeply nested plain objects into a flat map with dot-delimited keys.',
    description:
      'Given a nested plain object `obj`, return a single-level object whose keys are dot-separated paths (e.g., `db.host`). Treat arrays, `null`, and primitives as leaf values.',
    constraints: ['Nested depth up to 20.', 'Empty nested objects produce no keys.'],
    examples: [
      {
        input: 'flattenObject({ app: { name: "Forge", port: 5173 }, debug: false })',
        output: '{ "app.name": "Forge", "app.port": 5173, "debug": false }',
      },
    ],
    hints: [
      'Pass a prefix string down a recursive helper.',
      'Check `val !== null && typeof val === "object" && !Array.isArray(val)` before recursing.',
    ],
    starterCode: `function flattenObject(obj) {
  const result = {};
  // Recursively flatten plain nested objects
  return result;
}
`,
    solutionCode: `function flattenObject(obj) {
  const result = {};
  function walk(node, prefix) {
    for (const [key, value] of Object.entries(node)) {
      const nextKey = prefix ? prefix + '.' + key : key;
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        walk(value, nextKey);
      } else {
        result[nextKey] = value;
      }
    }
  }
  walk(obj, '');
  return result;
}
`,
    testCases: [
      {
        id: 't1',
        args: [{ app: { name: 'Forge', port: 5173 }, debug: false }],
        expected: { 'app.name': 'Forge', 'app.port': 5173, debug: false },
        label: 'Basic nested config',
      },
      {
        id: 't2',
        args: [{ a: { b: { c: [1, 2] } }, n: null }],
        expected: { 'a.b.c': [1, 2], n: null },
        hidden: true,
        label: 'Treats arrays and null as leaves',
      },
      { id: 't3', args: [{ empty: {} }], expected: {}, hidden: true, label: 'Skips empty object branch' },
    ],
  },
  {
    id: 'top-k-events',
    title: 'Event Log Top-K Aggregator',
    slug: 'event-log-top-k-aggregator',
    trackId: 'data-objects',
    difficulty: 'Hard',
    xp: 110,
    tags: ['aggregation', 'sorting', 'maps'],
    functionName: 'topEvents',
    signature: 'function topEvents(events, k)',
    summary: 'Return the k most frequent event names with tie-breaking alphabetically.',
    description:
      'Given an array of event name strings `events` and a positive integer `k`, return up to `k` objects of shape `{ name, count }` sorted by `count` descending. Break ties alphabetically by `name` ascending.',
    constraints: ['0 <= events.length <= 20,000', 'Return [] when k <= 0 or events is empty.'],
    examples: [
      {
        input: 'topEvents(["run", "submit", "run", "hint", "submit", "run"], 2)',
        output: '[{ name: "run", count: 3 }, { name: "submit", count: 2 }]',
      },
    ],
    hints: [
      'Accumulate counts in a Map.',
      'Convert entries to `{ name, count }` objects and sort with `b.count - a.count || a.name.localeCompare(b.name)`.',
    ],
    starterCode: `function topEvents(events, k) {
  if (k <= 0 || events.length === 0) return [];
  // Count occurrences, sort by count desc then name asc, slice(0, k)
  return [];
}
`,
    solutionCode: `function topEvents(events, k) {
  if (k <= 0 || events.length === 0) return [];
  const counts = new Map();
  for (const name of events) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, k);
}
`,
    testCases: [
      {
        id: 't1',
        args: [['run', 'submit', 'run', 'hint', 'submit', 'run'], 2],
        expected: [
          { name: 'run', count: 3 },
          { name: 'submit', count: 2 },
        ],
        label: 'Ranks by frequency',
      },
      {
        id: 't2',
        args: [['beta', 'alpha', 'gamma', 'alpha', 'beta'], 2],
        expected: [
          { name: 'alpha', count: 2 },
          { name: 'beta', count: 2 },
        ],
        hidden: true,
        label: 'Alphabetical tie-breaker',
      },
      { id: 't3', args: [['click'], 0], expected: [], hidden: true, label: 'Zero k limit' },
    ],
  },
  {
    id: 'merge-study-intervals',
    title: 'Merge Overlapping Schedules',
    slug: 'merge-overlapping-schedules',
    trackId: 'data-objects',
    difficulty: 'Hard',
    xp: 120,
    tags: ['intervals', 'sorting', 'greedy'],
    functionName: 'mergeIntervals',
    signature: 'function mergeIntervals(intervals)',
    summary: 'Combine overlapping or touching [start, end] time ranges without mutating input.',
    description:
      'Given an array of `[start, end]` numeric intervals (where `start <= end`), merge all overlapping or touching intervals (e.g., `[1, 3]` and `[3, 5]` become `[1, 5]`). Return the merged intervals sorted by `start`. Do **not** mutate the input array.',
    constraints: ['0 <= intervals.length <= 20,000', 'Return [] for empty input.'],
    examples: [
      {
        input: 'mergeIntervals([[1, 3], [8, 10], [2, 6], [15, 18]])',
        output: '[[1, 6], [8, 10], [15, 18]]',
      },
    ],
    hints: [
      'Copy and sort intervals by start ascending (`a[0] - b[0] || a[1] - b[1]`).',
      'Compare each interval’s start with the last merged interval’s end.',
    ],
    starterCode: `function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  // Sort a shallow copy and merge overlaps
  return [];
}
`,
    solutionCode: `function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals
    .map(([start, end]) => [start, end])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
`,
    testCases: [
      {
        id: 't1',
        args: [[[1, 3], [8, 10], [2, 6], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
        label: 'Unsorted overlapping intervals',
      },
      {
        id: 't2',
        args: [[[1, 4], [4, 5]]],
        expected: [[1, 5]],
        label: 'Touching endpoints merge',
      },
      {
        id: 't3',
        args: [[[1, 10], [2, 5], [6, 8]]],
        expected: [[1, 10]],
        hidden: true,
        label: 'Nested intervals collapse',
      },
      { id: 't4', args: [[]], expected: [], hidden: true, label: 'Empty schedule' },
    ],
  },
];
