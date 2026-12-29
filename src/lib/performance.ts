import { TRACKS } from '../data/tracks';
import type {
  AppState,
  Difficulty,
  LanguageId,
  PerformanceBreakdown,
  Problem,
} from '../types';
import { daysAgoKey } from './storage';

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

function computeStreaks(activityByDate: Record<string, number>): {
  currentStreak: number;
  longestStreak: number;
} {
  let currentStreak = 0;
  const todayCount = activityByDate[daysAgoKey(0)] ?? 0;
  const startOffset = todayCount > 0 ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    if ((activityByDate[daysAgoKey(i)] ?? 0) > 0) {
      currentStreak++;
    } else {
      break;
    }
  }

  let longestStreak = 0;
  let running = 0;
  for (let i = 180; i >= 0; i--) {
    if ((activityByDate[daysAgoKey(i)] ?? 0) > 0) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  return { currentStreak, longestStreak };
}

export function computePerformance(
  state: AppState,
  problems: Problem[],
): PerformanceBreakdown {
  const solvedSet = new Set(state.solvedProblemIds);
  const solvedProblems = problems.filter((p) => solvedSet.has(p.id));
  const totalProblems = Math.max(1, problems.length);
  const solvedCount = solvedProblems.length;

  // 1. Completion score (35%)
  const completionScore = Math.round((solvedCount / totalProblems) * 100);

  // 2. Accuracy score (25%) from formal submit runs
  const submitRuns = state.submissions.filter((s) => s.mode === 'submit');
  const acceptedRuns = submitRuns.filter((s) => s.status === 'Accepted');
  const acceptanceRate =
    submitRuns.length > 0 ? Math.round((acceptedRuns.length / submitRuns.length) * 100) : 0;
  const accuracyScore = acceptanceRate;

  // 3. Difficulty-weighted mastery (25%)
  const maxDifficultyPoints = problems.reduce(
    (sum, p) => sum + DIFFICULTY_WEIGHT[p.difficulty],
    0,
  );
  const earnedDifficultyPoints = solvedProblems.reduce(
    (sum, p) => sum + DIFFICULTY_WEIGHT[p.difficulty],
    0,
  );
  const difficultyScore =
    maxDifficultyPoints > 0
      ? Math.round((earnedDifficultyPoints / maxDifficultyPoints) * 100)
      : 0;

  // 4. Consistency score (15%) — 7 distinct active days across last 14 days
  const { currentStreak, longestStreak } = computeStreaks(state.activityByDate);
  let activeLast14 = 0;
  for (let i = 0; i < 14; i++) {
    if ((state.activityByDate[daysAgoKey(i)] ?? 0) > 0) activeLast14++;
  }
  const consistencyScore = Math.min(100, Math.round((activeLast14 / 7) * 100));

  const overallScore = Math.round(
    completionScore * 0.35 +
      accuracyScore * 0.25 +
      difficultyScore * 0.25 +
      consistencyScore * 0.15,
  );

  let tier: PerformanceBreakdown['tier'] = 'Starter';
  if (overallScore >= 90) tier = 'Grandmaster';
  else if (overallScore >= 72) tier = 'Architect';
  else if (overallScore >= 48) tier = 'Problem Solver';
  else if (overallScore >= 20) tier = 'Builder';

  const lessonXp = state.completedLessonIds.length * 15;
  const quizXp = state.quizAttempts.reduce((sum, q) => sum + q.correctCount * 10, 0);
  const totalXp = solvedProblems.reduce((sum, p) => sum + p.xp, 0) + lessonXp + quizXp;

  const weekCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekSolvedIds = new Set(
    acceptedRuns
      .filter((s) => new Date(s.timestamp).getTime() >= weekCutoff)
      .map((s) => s.problemId),
  );

  const trackStats = TRACKS.map((track) => {
    const trackProblems = problems.filter((p) => p.trackId === track.id);
    const trackSolved = trackProblems.filter((p) => solvedSet.has(p.id)).length;
    return {
      trackId: track.id,
      title: track.title,
      language: track.language,
      solved: trackSolved,
      total: trackProblems.length,
      percent:
        trackProblems.length > 0 ? Math.round((trackSolved / trackProblems.length) * 100) : 0,
      accent: track.accent,
    };
  });

  const difficultyStats: PerformanceBreakdown['difficultyStats'] = (
    ['Easy', 'Medium', 'Hard'] as Difficulty[]
  ).map((difficulty) => ({
    difficulty,
    solved: solvedProblems.filter((p) => p.difficulty === difficulty).length,
    total: problems.filter((p) => p.difficulty === difficulty).length,
  }));

  const languageLabels: Record<LanguageId, string> = {
    javascript: 'JavaScript',
    python: 'Python 3',
    sql: 'SQL (SQLite)',
  };

  const languageStats: PerformanceBreakdown['languageStats'] = (
    ['javascript', 'python', 'sql'] as LanguageId[]
  ).map((lang) => {
    const langProblems = problems.filter((p) => p.language === lang);
    const langSolved = langProblems.filter((p) => solvedSet.has(p.id)).length;
    return {
      language: lang,
      label: languageLabels[lang],
      solved: langSolved,
      total: langProblems.length,
    };
  });

  const quizAveragePercent =
    state.quizAttempts.length > 0
      ? Math.round(
          state.quizAttempts.reduce((sum, q) => sum + q.scorePercent, 0) /
            state.quizAttempts.length,
        )
      : 0;

  return {
    overallScore,
    tier,
    completionScore,
    accuracyScore,
    difficultyScore,
    consistencyScore,
    totalXp,
    solvedCount,
    totalProblems: problems.length,
    acceptanceRate,
    currentStreak,
    longestStreak,
    solvedThisWeek: weekSolvedIds.size,
    completedLessonsCount: state.completedLessonIds.length,
    quizAveragePercent,
    trackStats,
    difficultyStats,
    languageStats,
  };
}

export function buildActivityHeatmap(
  activityByDate: Record<string, number>,
  weeks = 12,
): Array<{ dateKey: string; count: number; label: string }> {
  const totalDays = weeks * 7;
  const cells: Array<{ dateKey: string; count: number; label: string }> = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const dateKey = daysAgoKey(i);
    cells.push({
      dateKey,
      count: activityByDate[dateKey] ?? 0,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    });
  }
  return cells;
}

export function buildScoreTrend(state: AppState, problems: Problem[]) {
  const days = 14;
  const problemMap = new Map(problems.map((p) => [p.id, p]));
  const totalWeight = Math.max(
    1,
    problems.reduce((sum, p) => sum + DIFFICULTY_WEIGHT[p.difficulty], 0),
  );
  const solvedSoFar = new Set<string>();
  const acceptedByDay = new Map<string, string[]>();

  const orderedAccepted = [...state.submissions]
    .filter((s) => s.mode === 'submit' && s.status === 'Accepted')
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  for (const sub of orderedAccepted) {
    const key = sub.timestamp.slice(0, 10);
    const list = acceptedByDay.get(key) ?? [];
    list.push(sub.problemId);
    acceptedByDay.set(key, list);
  }

  const cutoffKey = daysAgoKey(days);
  for (const [key, ids] of acceptedByDay.entries()) {
    if (key < cutoffKey) {
      ids.forEach((id) => solvedSoFar.add(id));
    }
  }

  const series: Array<{ day: string; score: number; solved: number }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = daysAgoKey(i);
    const dayIds = acceptedByDay.get(key) ?? [];
    dayIds.forEach((id) => solvedSoFar.add(id));

    const completionPct = (solvedSoFar.size / Math.max(1, problems.length)) * 100;
    const earnedWeight = Array.from(solvedSoFar).reduce((sum, id) => {
      const p = problemMap.get(id);
      return sum + (p ? DIFFICULTY_WEIGHT[p.difficulty] : 1);
    }, 0);
    const masteryPct = (earnedWeight / totalWeight) * 100;
    const approxScore = Math.round(completionPct * 0.55 + masteryPct * 0.45);

    const d = new Date();
    d.setDate(d.getDate() - i);
    series.push({
      day: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      score: approxScore,
      solved: solvedSoFar.size,
    });
  }
  return series;
}
