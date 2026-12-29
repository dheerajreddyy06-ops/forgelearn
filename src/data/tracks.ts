import type { Track } from '../types';

export const TRACKS: Track[] = [
  {
    id: 'fundamentals',
    title: 'Core Foundations',
    subtitle: 'Control flow, math utilities, and clean decomposition',
    description:
      'Build rock-solid programming habits with deterministic edge-case handling, loops, sets, and string normalization.',
    estimatedHours: 3,
    accent: '#2563eb',
    language: 'javascript',
    topics: ['Loops & Branching', 'Sets & Deduplication', 'String Normalization'],
  },
  {
    id: 'arrays-strings',
    title: 'Arrays & Strings',
    subtitle: 'Sliding windows, grouping maps, and compression',
    description:
      'Master linear-time sequence transforms that power everyday frontend, backend, and technical interview tasks.',
    estimatedHours: 5,
    accent: '#0d9488',
    language: 'javascript',
    topics: ['Sliding Window', 'Frequency Maps', 'Run-Length Encoding'],
  },
  {
    id: 'algorithms',
    title: 'Algorithmic Thinking',
    subtitle: 'Search, stacks, and pointer-driven problem solving',
    description:
      'Move beyond brute force by recognizing invariants, monotonic search spaces, stack symmetry, and hash lookups.',
    estimatedHours: 6,
    accent: '#7c3aed',
    language: 'javascript',
    topics: ['Binary Search', 'Stacks', 'Dynamic Programming'],
  },
  {
    id: 'data-objects',
    title: 'Data & Real-World Logic',
    subtitle: 'Nested transforms, event aggregation, and scheduling',
    description:
      'Solve practical engineering problems involving recursive object traversal, log summarization, and interval merging.',
    estimatedHours: 6,
    accent: '#d97706',
    language: 'javascript',
    topics: ['Recursion', 'Aggregation', 'Interval Merging'],
  },
  {
    id: 'python-core',
    title: 'Python 3 Core',
    subtitle: 'Idiomatic Python executed in WebAssembly (Pyodide)',
    description:
      'Practice list comprehensions, dictionaries, string slicing, and algorithmic problem solving directly in Python 3.',
    estimatedHours: 5,
    accent: '#0284c7',
    language: 'python',
    topics: ['Comprehensions', 'Dictionaries', 'Slices & Sets'],
  },
  {
    id: 'sql-databases',
    title: 'SQL & Relational Data',
    subtitle: 'Real SQLite queries run offline via sql.js WASM',
    description:
      'Query a seeded multi-table learning dataset using filtering, joins, grouping, aggregations, and subqueries.',
    estimatedHours: 4,
    accent: '#e11d48',
    language: 'sql',
    topics: ['SELECT & WHERE', 'JOIN & GROUP BY', 'Subqueries & HAVING'],
  },
];
