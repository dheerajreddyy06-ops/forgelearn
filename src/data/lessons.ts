import type { Lesson } from '../types';

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-hash-maps',
    title: 'Hash Maps & Frequency Counting',
    trackId: 'fundamentals',
    language: 'javascript',
    readMinutes: 4,
    summary: 'Turn O(n²) nested loops into O(n) single-pass lookups using Map and Set.',
    relatedProblemId: 'two-sum-indices',
    sections: [
      {
        heading: 'Why Lookup Tables Beat Nested Loops',
        body: 'Whenever a problem asks whether you have seen a value before or how many times it appears, scanning the whole array repeatedly costs O(n²). Storing values in a `Map` or `Set` gives you O(1) average lookup time so the entire algorithm finishes in one clean pass.',
        code: `function countItems(items) {
  const counts = new Map();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return counts;
}`,
        codeLanguage: 'javascript',
        tip: 'Prefer `Map` over plain objects `{}` when keys are dynamic numbers, user strings, or could collide with prototype names like `"constructor"`.',
      },
      {
        heading: 'The Complement Pattern',
        body: 'For target-sum problems, compute `need = target - current` before inserting `current` into the map. Checking first prevents reusing the same index twice.',
      },
    ],
  },
  {
    id: 'lesson-sliding-window',
    title: 'Sliding Window Technique',
    trackId: 'arrays-strings',
    language: 'javascript',
    readMinutes: 5,
    summary: 'Maintain running state across contiguous subarrays without re-summing.',
    relatedProblemId: 'window-max-sum',
    sections: [
      {
        heading: 'Fixed-Size Windows',
        body: 'Instead of summing `k` elements from scratch at every index, keep a running window total. Each step forward simply adds the incoming element on the right and subtracts the outgoing element on the left.',
        code: `let sum = 0;
for (let i = 0; i < k; i++) sum += nums[i];
let best = sum;
for (let i = k; i < nums.length; i++) {
  sum += nums[i] - nums[i - k];
  best = Math.max(best, sum);
}`,
        codeLanguage: 'javascript',
      },
      {
        heading: 'Variable-Size Windows',
        body: 'Expand the right pointer to include new characters or numbers. Whenever a constraint breaks (such as a duplicate character), advance the left pointer until the invariant holds again.',
        tip: 'Both pointers only move forward, so the total work is O(n) even though there is a `while` loop inside a `for` loop.',
      },
    ],
  },
  {
    id: 'lesson-binary-search',
    title: 'Binary Search & Invariants',
    trackId: 'algorithms',
    language: 'javascript',
    readMinutes: 5,
    summary: 'Cut monotonic search spaces in half every step for guaranteed O(log n) speed.',
    relatedProblemId: 'binary-insert-index',
    sections: [
      {
        heading: 'Safe Midpoint & Inclusive Bounds',
        body: 'With inclusive bounds `lo = 0` and `hi = arr.length - 1`, loop while `lo <= hi`. Always compute `mid = lo + Math.floor((hi - lo) / 2)` so you avoid off-by-one bugs.',
        code: `let lo = 0, hi = sorted.length - 1;
while (lo <= hi) {
  const mid = lo + Math.floor((hi - lo) / 2);
  if (sorted[mid] === target) return mid;
  if (sorted[mid] < target) lo = mid + 1;
  else hi = mid - 1;
}
return lo; // exact insertion index`,
        codeLanguage: 'javascript',
        tip: 'Whenever you return after `while (lo <= hi)` finishes, `lo` points to the smallest index whose value is greater than or equal to `target`.',
      },
    ],
  },
  {
    id: 'lesson-python-idioms',
    title: 'Pythonic Collections & Comprehensions',
    trackId: 'python-core',
    language: 'python',
    readMinutes: 4,
    summary: 'Write concise, expressive Python using comprehensions, dict.get, and zip.',
    relatedProblemId: 'py-vowel-counter',
    sections: [
      {
        heading: 'Generator Expressions & Comprehensions',
        body: 'Python lets you express filtering, mapping, and aggregation in tight, readable expressions without boilerplate temporary lists.',
        code: `scores = [72, 91, 84, 65, 97]
passed = [s for s in scores if s >= 75]
high_count = sum(1 for s in scores if s >= 90)
print(passed, high_count)`,
        codeLanguage: 'python',
        tip: 'Use `list(dict.fromkeys(seq))` when you need order-preserving deduplication in Python 3.7+.',
      },
    ],
  },
  {
    id: 'lesson-sql-joins',
    title: 'SQL Joins, GROUP BY & HAVING',
    trackId: 'sql-databases',
    language: 'sql',
    readMinutes: 6,
    summary: 'Combine normalized tables and filter aggregated metrics correctly.',
    relatedProblemId: 'sql-completed-courses-join',
    sections: [
      {
        heading: 'WHERE vs HAVING',
        body: '`WHERE` filters individual rows **before** grouping and aggregation occur. `HAVING` filters whole groups **after** `GROUP BY` computes `COUNT`, `SUM`, or `AVG`.',
        code: `SELECT s.name, COUNT(*) AS completed_courses
FROM students s
JOIN enrollments e ON s.id = e.student_id
WHERE e.completed = 1
GROUP BY s.id, s.name
HAVING COUNT(*) >= 2
ORDER BY completed_courses DESC;`,
        codeLanguage: 'sql',
        tip: 'SQL logical execution order is: `FROM` -> `JOIN` -> `WHERE` -> `GROUP BY` -> `HAVING` -> `SELECT` -> `ORDER BY` -> `LIMIT`.',
      },
    ],
  },
];
