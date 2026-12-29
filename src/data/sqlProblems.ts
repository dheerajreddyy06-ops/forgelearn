import type { Problem } from '../types';

export const SQL_PROBLEMS: Problem[] = [
  {
    id: 'sql-spring-students',
    title: 'Filter Spring Cohort Students',
    slug: 'filter-spring-cohort-students',
    trackId: 'sql-databases',
    language: 'sql',
    difficulty: 'Easy',
    xp: 30,
    tags: ['sql', 'select', 'where'],
    functionName: 'query',
    signature: 'SELECT name, city FROM students WHERE ...',
    summary: 'List names and cities of students in the Spring cohort, sorted alphabetically.',
    description:
      'Query the `students` table to return `name` and `city` for every student whose `cohort` is `\'Spring\'`, ordered by `name` ascending.',
    constraints: ['Columns must be named `name`, `city`.', 'Order rows by `name ASC`.'],
    examples: [
      {
        input: 'students(id, name, cohort, city, joined_year)',
        output: '4 rows (Aarav Patel .. Priya Nair)',
      },
    ],
    hints: [
      'Filter with `WHERE cohort = \'Spring\'`.',
      'Sort with `ORDER BY name ASC`.',
    ],
    starterCode: `-- Return name and city for Spring cohort students, sorted by name
SELECT name, city
FROM students
`,
    solutionCode: `SELECT name, city
FROM students
WHERE cohort = 'Spring'
ORDER BY name ASC;`,
    testCases: [],
    sqlExpected: {
      columns: ['name', 'city'],
      values: [
        ['Aarav Patel', 'Ahmedabad'],
        ['Ananya Das', 'Kolkata'],
        ['Maya Lin', 'Bengaluru'],
        ['Priya Nair', 'Kochi'],
      ],
    },
  },
  {
    id: 'sql-hard-courses',
    title: 'High-Reward Courses',
    slug: 'high-reward-courses',
    trackId: 'sql-databases',
    language: 'sql',
    difficulty: 'Easy',
    xp: 30,
    tags: ['sql', 'where', 'order-by'],
    functionName: 'query',
    signature: 'SELECT title, xp_reward FROM courses ...',
    summary: 'Find all courses worth at least 240 XP, ranked highest first.',
    description:
      'Return `title` and `xp_reward` from `courses` where `xp_reward >= 240`, ordered by `xp_reward` descending.',
    constraints: ['Columns must be `title`, `xp_reward`.'],
    examples: [
      { input: 'courses(id, title, category, difficulty, xp_reward)', output: '3 rows' },
    ],
    hints: ['Combine `WHERE xp_reward >= 240` with `ORDER BY xp_reward DESC`.'],
    starterCode: `SELECT title, xp_reward
FROM courses
`,
    solutionCode: `SELECT title, xp_reward
FROM courses
WHERE xp_reward >= 240
ORDER BY xp_reward DESC;`,
    testCases: [],
    sqlExpected: {
      columns: ['title', 'xp_reward'],
      values: [
        ['Data & Objects', 340],
        ['Algorithmic Thinking', 260],
        ['SQL Essentials', 240],
      ],
    },
  },
  {
    id: 'sql-cohort-counts',
    title: 'Students Per Cohort',
    slug: 'students-per-cohort',
    trackId: 'sql-databases',
    language: 'sql',
    difficulty: 'Easy',
    xp: 40,
    tags: ['sql', 'group-by', 'count'],
    functionName: 'query',
    signature: 'SELECT cohort, COUNT(*) AS student_count ...',
    summary: 'Count how many students belong to each cohort using GROUP BY.',
    description:
      'Return `cohort` and `student_count` (the number of students in that cohort), ordered by `student_count` descending and `cohort` ascending.',
    constraints: ['Use alias `student_count` for `COUNT(*)`.'],
    examples: [
      { input: 'GROUP BY cohort', output: 'Spring: 4, Autumn: 2, Summer: 2' },
    ],
    hints: ['Use `ORDER BY student_count DESC, cohort ASC` for deterministic tie-breaking.'],
    starterCode: `SELECT cohort, COUNT(*) AS student_count
FROM students
`,
    solutionCode: `SELECT cohort, COUNT(*) AS student_count
FROM students
GROUP BY cohort
ORDER BY student_count DESC, cohort ASC;`,
    testCases: [],
    sqlExpected: {
      columns: ['cohort', 'student_count'],
      values: [
        ['Spring', 4],
        ['Autumn', 2],
        ['Summer', 2],
      ],
    },
  },
  {
    id: 'sql-completed-courses-join',
    title: 'Completed Enrollments Count',
    slug: 'completed-enrollments-count',
    trackId: 'sql-databases',
    language: 'sql',
    difficulty: 'Medium',
    xp: 65,
    tags: ['sql', 'join', 'group-by'],
    functionName: 'query',
    signature: 'SELECT s.name, COUNT(*) AS completed_courses ...',
    summary: 'Join students and enrollments to list learners with 2 or more completed courses.',
    description:
      'Join `students` (`s`) and `enrollments` (`e`) where `e.completed = 1`. Return `name` and `completed_courses` only for students who completed **at least 2 courses**, ordered by `completed_courses` descending then `name` ascending.',
    constraints: ['Use `HAVING COUNT(*) >= 2`.', 'Columns: `name`, `completed_courses`.'],
    examples: [
      { input: 'students INNER JOIN enrollments', output: '5 rows (Ananya Das: 4 .. Priya Nair: 2)' },
    ],
    hints: [
      'Filter `WHERE e.completed = 1` before grouping.',
      'Use `HAVING COUNT(*) >= 2` to filter aggregated groups.',
    ],
    starterCode: `SELECT s.name, COUNT(*) AS completed_courses
FROM students s
JOIN enrollments e ON s.id = e.student_id
`,
    solutionCode: `SELECT s.name, COUNT(*) AS completed_courses
FROM students s
JOIN enrollments e ON s.id = e.student_id
WHERE e.completed = 1
GROUP BY s.id, s.name
HAVING COUNT(*) >= 2
ORDER BY completed_courses DESC, s.name ASC;`,
    testCases: [],
    sqlExpected: {
      columns: ['name', 'completed_courses'],
      values: [
        ['Ananya Das', 4],
        ['Sneha Reddy', 3],
        ['Aarav Patel', 2],
        ['Maya Lin', 2],
        ['Priya Nair', 2],
      ],
    },
  },
  {
    id: 'sql-avg-score-by-course',
    title: 'Average Passing Score by Course',
    slug: 'average-passing-score-by-course',
    trackId: 'sql-databases',
    language: 'sql',
    difficulty: 'Medium',
    xp: 70,
    tags: ['sql', 'join', 'avg', 'round'],
    functionName: 'query',
    signature: 'SELECT c.title, ROUND(AVG(sub.score), 1) AS avg_score ...',
    summary: 'Calculate the rounded average score of passing submissions per course.',
    description:
      'Join `courses` (`c`) with `submissions` (`sub`) considering only passing submissions (`sub.passed = 1`). Return `title` and `avg_score` rounded to **1 decimal place**, ordered by `avg_score` descending then `title` ascending.',
    constraints: ['Use `ROUND(AVG(sub.score), 1) AS avg_score`.'],
    examples: [
      { input: 'courses JOIN submissions (passed = 1)', output: '6 rows ranked by avg_score' },
    ],
    hints: ['Filter `WHERE sub.passed = 1` and group by `c.id, c.title`.'],
    starterCode: `SELECT c.title, ROUND(AVG(sub.score), 1) AS avg_score
FROM courses c
JOIN submissions sub ON c.id = sub.course_id
`,
    solutionCode: `SELECT c.title, ROUND(AVG(sub.score), 1) AS avg_score
FROM courses c
JOIN submissions sub ON c.id = sub.course_id
WHERE sub.passed = 1
GROUP BY c.id, c.title
ORDER BY avg_score DESC, c.title ASC;`,
    testCases: [],
    sqlExpected: {
      columns: ['title', 'avg_score'],
      values: [
        ['Core Foundations', 97.4],
        ['Data & Objects', 97],
        ['SQL Essentials', 95.7],
        ['Python Core', 89.7],
        ['Algorithmic Thinking', 84.3],
        ['Arrays & Strings', 81.5],
      ],
    },
  },
  {
    id: 'sql-top-student-subquery',
    title: 'Above-Average Scorers',
    slug: 'above-average-scorers',
    trackId: 'sql-databases',
    language: 'sql',
    difficulty: 'Hard',
    xp: 100,
    tags: ['sql', 'subquery', 'distinct'],
    functionName: 'query',
    signature: 'SELECT DISTINCT s.name FROM students s ...',
    summary: 'Use a scalar subquery to find students whose average score exceeds 90.',
    description:
      'Find every student whose overall average score across all their `submissions` is strictly greater than `90`. Return `name` and `overall_avg` (rounded to 1 decimal place), ordered by `overall_avg` descending.',
    constraints: ['Columns: `name`, `overall_avg`.', 'Use `ROUND(AVG(sub.score), 1)`.'],
    examples: [
      { input: 'students JOIN submissions GROUP BY student', output: '3 rows (Ananya, Maya, Sneha)' },
    ],
    hints: [
      'Group by `s.id, s.name` and filter with `HAVING AVG(sub.score) > 90`.',
    ],
    starterCode: `SELECT s.name, ROUND(AVG(sub.score), 1) AS overall_avg
FROM students s
JOIN submissions sub ON s.id = sub.student_id
`,
    solutionCode: `SELECT s.name, ROUND(AVG(sub.score), 1) AS overall_avg
FROM students s
JOIN submissions sub ON s.id = sub.student_id
GROUP BY s.id, s.name
HAVING AVG(sub.score) > 90
ORDER BY overall_avg DESC, s.name ASC;`,
    testCases: [],
    sqlExpected: {
      columns: ['name', 'overall_avg'],
      values: [
        ['Ananya Das', 97.8],
        ['Sneha Reddy', 91.3],
        ['Maya Lin', 90.7],
      ],
    },
  },
];
