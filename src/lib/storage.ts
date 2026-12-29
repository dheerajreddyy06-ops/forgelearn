import { ALL_SEED_PROBLEMS } from '../data/catalog';
import { PLAYGROUND_TEMPLATES } from '../data/snippetTemplates';
import type { AppState, PeerSnapshot, Problem, Submission } from '../types';

export const STORAGE_KEY = 'forgelearn_state_v1';
const STATE_VERSION = 2;

export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function daysAgoKey(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return toDateKey(d);
}

export function createSamplePeers(): PeerSnapshot[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-peer-1',
      name: 'Maya Lin',
      cohort: 'Sample Study Group',
      overallScore: 84,
      solvedCount: 21,
      totalXp: 1120,
      acceptanceRate: 88,
      currentStreak: 11,
      completedLessons: 5,
      updatedAt: now,
      isSample: true,
    },
    {
      id: 'sample-peer-2',
      name: 'Aarav Patel',
      cohort: 'Sample Study Group',
      overallScore: 71,
      solvedCount: 16,
      totalXp: 820,
      acceptanceRate: 79,
      currentStreak: 6,
      completedLessons: 4,
      updatedAt: now,
      isSample: true,
    },
    {
      id: 'sample-peer-3',
      name: 'Sneha Reddy',
      cohort: 'Sample Study Group',
      overallScore: 56,
      solvedCount: 12,
      totalXp: 540,
      acceptanceRate: 72,
      currentStreak: 4,
      completedLessons: 3,
      updatedAt: now,
      isSample: true,
    },
  ];
}

export function createInitialState(): AppState {
  const jsTemplate = PLAYGROUND_TEMPLATES[0];
  return {
    version: STATE_VERSION,
    settings: {
      studentName: 'Student',
      cohortLabel: 'Open Study Group',
      weeklyGoal: 4,
      theme: 'light',
    },
    solvedProblemIds: [],
    attemptedProblemIds: [],
    completedLessonIds: [],
    drafts: {},
    submissions: [],
    quizAttempts: [],
    customProblems: [],
    snippets: [
      {
        id: 'default-js-scratchpad',
        title: jsTemplate.label,
        mode: 'js',
        code: jsTemplate.code,
        updatedAt: new Date().toISOString(),
      },
    ],
    peers: [],
    activityByDate: {},
  };
}

export function createDemoState(existing: AppState): AppState {
  const solvedIds = [
    'fizzbuzz-rules',
    'clean-palindrome',
    'unique-element-sum',
    'chunk-array-groups',
    'window-max-sum',
    'two-sum-indices',
    'balanced-delimiters',
    'sql-spring-students',
    'sql-hard-courses',
    'sql-cohort-counts',
  ];
  const attemptedIds = [...solvedIds, 'run-length-compress', 'group-anagrams'];

  const activityByDate: Record<string, number> = {};
  const activeOffsets = [0, 1, 2, 3, 5, 6, 8, 9, 11, 13, 14, 16, 19, 22, 24, 27, 30, 34, 38, 42];
  activeOffsets.forEach((offset, idx) => {
    activityByDate[daysAgoKey(offset)] = ((idx * 3) % 4) + 1;
  });

  const makeSubmission = (
    id: string,
    problemId: string,
    daysAgo: number,
    status: Submission['status'],
    passed: number,
    total: number,
    durationMs: number,
  ): Submission => {
    const problem = ALL_SEED_PROBLEMS.find((p) => p.id === problemId);
    const ts = new Date();
    ts.setDate(ts.getDate() - daysAgo);
    return {
      id,
      problemId,
      problemTitle: problem?.title ?? problemId,
      language: problem?.language ?? 'javascript',
      difficulty: problem?.difficulty ?? 'Easy',
      status,
      passedCount: passed,
      totalCount: total,
      durationMs,
      xpEarned: status === 'Accepted' ? (problem?.xp ?? 25) : 0,
      code: problem?.solutionCode ?? '',
      timestamp: ts.toISOString(),
      mode: 'submit',
    };
  };

  return {
    ...existing,
    solvedProblemIds: solvedIds,
    attemptedProblemIds: attemptedIds,
    completedLessonIds: ['lesson-hash-maps', 'lesson-sliding-window', 'lesson-sql-joins'],
    activityByDate,
    quizAttempts: [
      {
        id: 'demo-quiz-1',
        quizId: 'quiz-js-core',
        quizTitle: 'JavaScript Fundamentals Check',
        correctCount: 4,
        totalCount: 5,
        scorePercent: 80,
        durationSeconds: 142,
        timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
        answers: [1, 3, 1, 2, 0],
      },
    ],
    submissions: [
      makeSubmission('demo-1', 'balanced-delimiters', 0, 'Accepted', 4, 4, 12),
      makeSubmission('demo-2', 'sql-cohort-counts', 0, 'Accepted', 1, 1, 5),
      makeSubmission('demo-3', 'group-anagrams', 1, 'Wrong Answer', 2, 3, 15),
      makeSubmission('demo-4', 'two-sum-indices', 2, 'Accepted', 4, 4, 9),
      makeSubmission('demo-5', 'sql-hard-courses', 2, 'Accepted', 1, 1, 4),
      makeSubmission('demo-6', 'window-max-sum', 3, 'Accepted', 4, 4, 11),
      makeSubmission('demo-7', 'sql-spring-students', 3, 'Accepted', 1, 1, 4),
      makeSubmission('demo-8', 'run-length-compress', 5, 'Wrong Answer', 3, 4, 14),
      makeSubmission('demo-9', 'chunk-array-groups', 6, 'Accepted', 4, 4, 7),
      makeSubmission('demo-10', 'unique-element-sum', 6, 'Accepted', 4, 4, 8),
      makeSubmission('demo-11', 'clean-palindrome', 8, 'Accepted', 4, 4, 7),
      makeSubmission('demo-12', 'fizzbuzz-rules', 9, 'Accepted', 3, 3, 6),
    ],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    const base = createInitialState();
    return {
      version: STATE_VERSION,
      settings: {
        studentName:
          typeof parsed.settings?.studentName === 'string' && parsed.settings.studentName.trim()
            ? parsed.settings.studentName
            : base.settings.studentName,
        cohortLabel:
          typeof parsed.settings?.cohortLabel === 'string'
            ? parsed.settings.cohortLabel
            : base.settings.cohortLabel,
        weeklyGoal:
          typeof parsed.settings?.weeklyGoal === 'number' && parsed.settings.weeklyGoal >= 1
            ? Math.min(50, Math.round(parsed.settings.weeklyGoal))
            : base.settings.weeklyGoal,
        theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light',
      },
      solvedProblemIds: Array.isArray(parsed.solvedProblemIds)
        ? parsed.solvedProblemIds.filter((id): id is string => typeof id === 'string')
        : [],
      attemptedProblemIds: Array.isArray(parsed.attemptedProblemIds)
        ? parsed.attemptedProblemIds.filter((id): id is string => typeof id === 'string')
        : [],
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds.filter((id): id is string => typeof id === 'string')
        : [],
      drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions.slice(0, 250) : [],
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts.slice(0, 100) : [],
      customProblems: Array.isArray(parsed.customProblems)
        ? parsed.customProblems.filter(isValidCustomProblem).map((p) => ({
            ...p,
            language: p.language === 'python' || p.language === 'sql' ? p.language : 'javascript',
          }))
        : [],
      snippets:
        Array.isArray(parsed.snippets) && parsed.snippets.length > 0
          ? parsed.snippets
          : base.snippets,
      peers: Array.isArray(parsed.peers) ? parsed.peers : [],
      activityByDate:
        parsed.activityByDate && typeof parsed.activityByDate === 'object'
          ? parsed.activityByDate
          : {},
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function isValidCustomProblem(candidate: unknown): candidate is Problem {
  if (!candidate || typeof candidate !== 'object') return false;
  const p = candidate as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.title === 'string' &&
    typeof p.functionName === 'string' &&
    typeof p.starterCode === 'string' &&
    (Array.isArray(p.testCases) || Boolean(p.sqlExpected))
  );
}
