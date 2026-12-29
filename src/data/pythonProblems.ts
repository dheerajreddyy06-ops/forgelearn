import type { Problem } from '../types';

export const PYTHON_PROBLEMS: Problem[] = [
  {
    id: 'py-vowel-counter',
    title: 'Python Vowel Counter',
    slug: 'python-vowel-counter',
    trackId: 'python-core',
    language: 'python',
    difficulty: 'Easy',
    xp: 30,
    tags: ['python', 'strings', 'comprehensions'],
    functionName: 'count_vowels',
    signature: 'def count_vowels(text: str) -> int:',
    summary: 'Count ASCII vowels (a, e, i, o, u) case-insensitively using Python.',
    description:
      'Given a string `text`, return the total number of vowels (`a`, `e`, `i`, `o`, `u`), ignoring letter case.',
    constraints: ['0 <= len(text) <= 50,000', 'Only count standard ASCII vowels.'],
    examples: [
      { input: 'count_vowels("ForgeLearn Studio")', output: '7' },
      { input: 'count_vowels("rhythm")', output: '0' },
    ],
    hints: [
      'Use a set `vowels = {"a", "e", "i", "o", "u"}` for fast membership checks.',
      'A generator expression inside `sum(...)` solves this in one readable line.',
    ],
    starterCode: `def count_vowels(text):
    # Return the number of vowels in text (case-insensitive)
    return 0
`,
    solutionCode: `def count_vowels(text):
    vowels = set("aeiou")
    return sum(1 for ch in text.lower() if ch in vowels)
`,
    testCases: [
      { id: 'pt1', args: ['ForgeLearn Studio'], expected: 7, label: 'Mixed case phrase' },
      { id: 'pt2', args: ['rhythm'], expected: 0, label: 'No vowels' },
      { id: 'pt3', args: ['AEIOUaeiou'], expected: 10, hidden: true, label: 'All vowels' },
      { id: 'pt4', args: [''], expected: 0, hidden: true, label: 'Empty string' },
    ],
  },
  {
    id: 'py-word-frequency',
    title: 'Normalized Word Frequency',
    slug: 'normalized-word-frequency',
    trackId: 'python-core',
    language: 'python',
    difficulty: 'Easy',
    xp: 35,
    tags: ['python', 'dict', 'strings'],
    functionName: 'word_freq',
    signature: 'def word_freq(sentence: str) -> dict:',
    summary: 'Build a lowercase frequency dictionary stripping punctuation around words.',
    description:
      'Split `sentence` on whitespace, lowercase each token, strip leading/trailing punctuation (`.,!?;:`), skip empty tokens, and return a dictionary mapping each word to its occurrence count.',
    constraints: ['0 <= len(sentence) <= 10,000'],
    examples: [
      {
        input: 'word_freq("Code, practice, code!")',
        output: '{"code": 2, "practice": 1}',
      },
    ],
    hints: [
      'Call `token.lower().strip(".,!?;:")` on each whitespace-split token.',
      'Use `counts.get(word, 0) + 1` to accumulate frequencies safely.',
    ],
    starterCode: `def word_freq(sentence):
    counts = {}
    # Tokenize, normalize, and count each word
    return counts
`,
    solutionCode: `def word_freq(sentence):
    counts = {}
    for raw in sentence.split():
        word = raw.lower().strip(".,!?;:")
        if word:
            counts[word] = counts.get(word, 0) + 1
    return counts
`,
    testCases: [
      {
        id: 'pt1',
        args: ['Code, practice, code!'],
        expected: { code: 2, practice: 1 },
        label: 'Sentence with punctuation',
      },
      { id: 'pt2', args: ['   !!!   '], expected: {}, label: 'Only punctuation' },
      {
        id: 'pt3',
        args: ['SQL sql Python.'],
        expected: { sql: 2, python: 1 },
        hidden: true,
        label: 'Mixed case words',
      },
    ],
  },
  {
    id: 'py-dedupe-preserve',
    title: 'Deduplicate Preserving Order',
    slug: 'deduplicate-preserving-order',
    trackId: 'python-core',
    language: 'python',
    difficulty: 'Easy',
    xp: 35,
    tags: ['python', 'lists', 'sets'],
    functionName: 'dedupe_order',
    signature: 'def dedupe_order(items: list) -> list:',
    summary: 'Remove duplicate values from a list while preserving first-seen order.',
    description:
      'Given a list of hashable items `items`, return a new list containing only the first occurrence of each element in its original order.',
    constraints: ['Do not mutate the input list.', 'Target O(n) average time.'],
    examples: [
      { input: 'dedupe_order([3, 1, 3, 2, 1, 4])', output: '[3, 1, 2, 4]' },
    ],
    hints: [
      'In Python 3.7+, `dict.fromkeys(items)` preserves insertion order automatically.',
    ],
    starterCode: `def dedupe_order(items):
    # Return unique items in first-seen order
    return []
`,
    solutionCode: `def dedupe_order(items):
    return list(dict.fromkeys(items))
`,
    testCases: [
      { id: 'pt1', args: [[3, 1, 3, 2, 1, 4]], expected: [3, 1, 2, 4], label: 'Numbers with repeats' },
      { id: 'pt2', args: [['a', 'b', 'a', 'c']], expected: ['a', 'b', 'c'], label: 'String list' },
      { id: 'pt3', args: [[]], expected: [], hidden: true, label: 'Empty list' },
    ],
  },
  {
    id: 'py-matrix-transpose',
    title: 'Matrix Transpose',
    slug: 'matrix-transpose',
    trackId: 'python-core',
    language: 'python',
    difficulty: 'Medium',
    xp: 65,
    tags: ['python', 'matrix', 'zip'],
    functionName: 'transpose_matrix',
    signature: 'def transpose_matrix(grid: list[list[int]]) -> list[list[int]]:',
    summary: 'Flip rows into columns for any rectangular 2D list.',
    description:
      'Given a rectangular 2D matrix `grid`, return its transpose so element `[r][c]` moves to `[c][r]`. Return `[]` if `grid` is empty.',
    constraints: ['All rows share the same length.'],
    examples: [
      {
        input: 'transpose_matrix([[1, 2, 3], [4, 5, 6]])',
        output: '[[1, 4], [2, 5], [3, 6]]',
      },
    ],
    hints: [
      'Try `[list(row) for row in zip(*grid)]`!',
    ],
    starterCode: `def transpose_matrix(grid):
    if not grid:
        return []
    # Transpose rows and columns
    return []
`,
    solutionCode: `def transpose_matrix(grid):
    if not grid:
        return []
    return [list(row) for row in zip(*grid)]
`,
    testCases: [
      {
        id: 'pt1',
        args: [[[1, 2, 3], [4, 5, 6]]],
        expected: [[1, 4], [2, 5], [3, 6]],
        label: '2x3 rectangle',
      },
      { id: 'pt2', args: [[]], expected: [], label: 'Empty grid' },
      {
        id: 'pt3',
        args: [[[7], [8], [9]]],
        expected: [[7, 8, 9]],
        hidden: true,
        label: 'Single column to single row',
      },
    ],
  },
  {
    id: 'py-second-largest',
    title: 'Second Largest Distinct',
    slug: 'second-largest-distinct',
    trackId: 'python-core',
    language: 'python',
    difficulty: 'Medium',
    xp: 70,
    tags: ['python', 'loops', 'edge-cases'],
    functionName: 'second_largest',
    signature: 'def second_largest(nums: list[int]) -> int | None:',
    summary: 'Find the second highest distinct number in a single pass.',
    description:
      'Given a list of integers `nums`, return the **second largest distinct** integer. If fewer than two distinct values exist, return `None`.',
    constraints: ['Handles negative integers cleanly.', 'Target O(n) time and O(1) extra space.'],
    examples: [
      { input: 'second_largest([10, 20, 20, 8])', output: '10' },
      { input: 'second_largest([5, 5, 5])', output: 'None' },
    ],
    hints: [
      'Track `first = None` and `second = None` as you iterate.',
      'Skip values already equal to `first`.',
    ],
    starterCode: `def second_largest(nums):
    first = None
    second = None
    # Update first and second in one pass
    return second
`,
    solutionCode: `def second_largest(nums):
    first = None
    second = None
    for num in nums:
        if num == first:
            continue
        if first is None or num > first:
            second = first
            first = num
        elif second is None or num > second:
            second = num
    return second
`,
    testCases: [
      { id: 'pt1', args: [[10, 20, 20, 8]], expected: 10, label: 'Duplicate max value' },
      { id: 'pt2', args: [[5, 5, 5]], expected: null, label: 'Only one distinct number' },
      { id: 'pt3', args: [[-10, -3, -7]], expected: -7, hidden: true, label: 'All negatives' },
      { id: 'pt4', args: [[42]], expected: null, hidden: true, label: 'Single item list' },
    ],
  },
];
