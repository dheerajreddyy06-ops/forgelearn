export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type TrackId =
  | 'fundamentals'
  | 'arrays-strings'
  | 'algorithms'
  | 'data-objects'
  | 'python-core'
  | 'sql-databases';

export type LanguageId = 'javascript' | 'python' | 'sql';

export interface Track {
  id: TrackId;
  title: string;
  subtitle: string;
  description: string;
  estimatedHours: number;
  accent: string;
  language: LanguageId;
  topics: string[];
}

export interface TestCase {
  id: string;
  args: unknown[];
  expected: unknown;
  hidden?: boolean;
  label?: string;
}

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface SqlExpectedResult {
  columns: string[];
  values: Array<Array<string | number | null | Uint8Array>>;
}

export interface Problem {
  id: string;
  title: string;
  slug: string;
  trackId: TrackId;
  language: LanguageId;
  difficulty: Difficulty;
  xp: number;
  tags: string[];
  functionName: string;
  signature: string;
  summary: string;
  description: string;
  constraints: string[];
  examples: ProblemExample[];
  hints: string[];
  starterCode: string;
  solutionCode: string;
  testCases: TestCase[];
  sqlExpected?: SqlExpectedResult;
  sqlIgnoreRowOrder?: boolean;
  isCustom?: boolean;
}

export interface TestCaseResult {
  testId: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  inputDisplay: string;
  expectedDisplay: string;
  actualDisplay: string;
  error?: string;
  durationMs: number;
}

export interface ExecutionResult {
  ok: boolean;
  timedOut: boolean;
  compileError?: string;
  runtimeError?: string;
  logs: string[];
  testResults: TestCaseResult[];
  totalDurationMs: number;
  passedCount: number;
  totalCount: number;
  sqlTable?: {
    columns: string[];
    values: Array<Array<string | number | null | Uint8Array>>;
  };
}

export type SubmissionStatus = 'Accepted' | 'Wrong Answer' | 'Error' | 'Timeout';

export interface Submission {
  id: string;
  problemId: string;
  problemTitle: string;
  language?: LanguageId;
  difficulty: Difficulty;
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  durationMs: number;
  xpEarned: number;
  code: string;
  timestamp: string; // ISO string
  mode: 'sample' | 'submit';
}

export interface SavedSnippet {
  id: string;
  title: string;
  mode: 'js' | 'web' | 'python' | 'sql';
  code: string;
  html?: string;
  css?: string;
  updatedAt: string;
}

export interface LessonSection {
  heading: string;
  body: string;
  code?: string;
  codeLanguage?: 'javascript' | 'python' | 'sql';
  tip?: string;
}

export interface Lesson {
  id: string;
  title: string;
  trackId: TrackId;
  language: LanguageId;
  readMinutes: number;
  summary: string;
  sections: LessonSection[];
  relatedProblemId?: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  category: 'JavaScript' | 'DSA' | 'SQL' | 'Web';
  difficulty: Difficulty;
  durationMinutes: number;
  description: string;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  correctCount: number;
  totalCount: number;
  scorePercent: number;
  durationSeconds: number;
  timestamp: string;
  answers: number[];
}

export interface PeerSnapshot {
  id: string;
  name: string;
  cohort: string;
  overallScore: number;
  solvedCount: number;
  totalXp: number;
  acceptanceRate: number;
  currentStreak: number;
  completedLessons: number;
  updatedAt: string;
  isSample?: boolean;
}

export interface AppSettings {
  studentName: string;
  cohortLabel: string;
  weeklyGoal: number;
  theme: 'light' | 'dark';
}

export interface AppState {
  version: number;
  settings: AppSettings;
  solvedProblemIds: string[];
  attemptedProblemIds: string[];
  completedLessonIds: string[];
  drafts: Record<string, string>;
  submissions: Submission[];
  quizAttempts: QuizAttempt[];
  customProblems: Problem[];
  snippets: SavedSnippet[];
  peers: PeerSnapshot[];
  activityByDate: Record<string, number>; // YYYY-MM-DD -> run/submit count
}

export interface PerformanceBreakdown {
  overallScore: number; // 0..100
  tier: 'Starter' | 'Builder' | 'Problem Solver' | 'Architect' | 'Grandmaster';
  completionScore: number; // 0..100 (weight 35%)
  accuracyScore: number; // 0..100 (weight 25%)
  difficultyScore: number; // 0..100 (weight 25%)
  consistencyScore: number; // 0..100 (weight 15%)
  totalXp: number;
  solvedCount: number;
  totalProblems: number;
  acceptanceRate: number; // 0..100
  currentStreak: number;
  longestStreak: number;
  solvedThisWeek: number;
  completedLessonsCount: number;
  quizAveragePercent: number;
  trackStats: Array<{
    trackId: TrackId;
    title: string;
    language: LanguageId;
    solved: number;
    total: number;
    percent: number;
    accent: string;
  }>;
  difficultyStats: Array<{
    difficulty: Difficulty;
    solved: number;
    total: number;
  }>;
  languageStats: Array<{
    language: LanguageId;
    label: string;
    solved: number;
    total: number;
  }>;
}
