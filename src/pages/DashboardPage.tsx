import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Info,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { buildActivityHeatmap, buildScoreTrend } from '../lib/performance';
import { DifficultyBadge, StatusBadge } from '../components/Badges';

export const DashboardPage: React.FC = () => {
  const { state, problems, performance, loadDemoData } = useApp();
  const [showFormula, setShowFormula] = useState(false);

  const heatmap = useMemo(
    () => buildActivityHeatmap(state.activityByDate, 12),
    [state.activityByDate],
  );
  const trend = useMemo(() => buildScoreTrend(state, problems), [state, problems]);

  const recommended = useMemo(() => {
    const solvedSet = new Set(state.solvedProblemIds);
    const unsolved = problems.filter((p) => !solvedSet.has(p.id));
    return unsolved.slice(0, 3);
  }, [problems, state.solvedProblemIds]);

  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset =
    ringCircumference - (performance.overallScore / 100) * ringCircumference;

  const isDark = state.settings.theme === 'dark';
  const isFresh =
    state.submissions.length === 0 && state.solvedProblemIds.length === 0;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Student Performance Index
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            A transparent, locally computed measure of problem mastery, accuracy, and consistency.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isFresh && (
            <button
              type="button"
              onClick={loadDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Sparkles className="h-4 w-4 text-amber-500" />
              Load Demo Data
            </button>
          )}
          <Link
            to="/practice"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
          >
            Start Practicing
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Hero Performance Index + KPIs */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs xl:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Composite Score
              </p>
              <h2 className="mt-1 text-lg font-bold">{performance.tier}</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--border-default)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Info className="h-3.5 w-3.5" />
              {showFormula ? 'Hide formula' : 'Formula'}
            </button>
          </div>

          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold tabular-nums">
                  {performance.overallScore}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-muted)]">/ 100</span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-2.5">
              {[
                { label: 'Completion', weight: '35%', val: performance.completionScore, color: 'bg-blue-600' },
                { label: 'Accuracy', weight: '25%', val: performance.accuracyScore, color: 'bg-emerald-600' },
                { label: 'Difficulty', weight: '25%', val: performance.difficultyScore, color: 'bg-violet-600' },
                { label: 'Consistency', weight: '15%', val: performance.consistencyScore, color: 'bg-amber-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="min-w-0 truncate font-medium text-[var(--text-secondary)]">
                      {item.label}{' '}
                      <span className="text-[var(--text-muted)]">({item.weight})</span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{item.val}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {showFormula && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs leading-relaxed text-blue-950 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
              <p className="font-semibold">Score = 0.35×Completion + 0.25×Accuracy + 0.25×Difficulty + 0.15×Consistency</p>
              <p className="mt-1 opacity-90">
                Difficulty weights Easy = 1, Medium = 2, Hard = 3. Consistency scales to 100% when
                you practice at least 7 distinct days across the last 14 days.
              </p>
            </div>
          )}
        </section>

        {/* 4 KPI cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-7">
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Problems Solved
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums">
              {performance.solvedCount}
              <span className="text-base font-medium text-[var(--text-muted)]">
                {' '}
                / {performance.totalProblems}
              </span>
            </p>
            <div className="mt-3 flex gap-3 text-xs text-[var(--text-secondary)]">
              {performance.difficultyStats.map((d) => (
                <span key={d.difficulty}>
                  <strong className="font-semibold">{d.solved}</strong>/{d.total} {d.difficulty}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Acceptance Rate
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Target className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums">
              {performance.acceptanceRate}%
            </p>
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Based on {state.submissions.filter((s) => s.mode === 'submit').length} graded
              submission{state.submissions.filter((s) => s.mode === 'submit').length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Active Streak
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                <Flame className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums">
              {performance.currentStreak}{' '}
              <span className="text-base font-medium text-[var(--text-muted)]">days</span>
            </p>
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Longest streak: <strong className="font-semibold">{performance.longestStreak} days</strong>
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Experience Points
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                <Award className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold tabular-nums">
              {performance.totalXp}
              <span className="text-base font-medium text-[var(--text-muted)]"> XP</span>
            </p>
            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Weekly goal: {performance.solvedThisWeek} of {state.settings.weeklyGoal} solved
            </p>
          </div>
        </div>
      </div>

      {/* Track / Language Quick Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {performance.languageStats.map((ls) => (
          <Link
            key={ls.language}
            to="/practice"
            className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 shadow-xs transition-colors hover:border-blue-400"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {ls.label}
            </p>
            <p className="mt-1 text-lg font-extrabold tabular-nums">
              {ls.solved}
              <span className="text-xs font-medium text-[var(--text-muted)]"> / {ls.total}</span>
            </p>
          </Link>
        ))}
        <Link
          to="/lessons"
          className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 shadow-xs transition-colors hover:border-blue-400"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Study Guides
          </p>
          <p className="mt-1 text-lg font-extrabold tabular-nums">
            {performance.completedLessonsCount}
            <span className="text-xs font-medium text-[var(--text-muted)]"> done</span>
          </p>
        </Link>
        <Link
          to="/assessments"
          className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 shadow-xs transition-colors hover:border-blue-400"
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Quiz Average
          </p>
          <p className="mt-1 text-lg font-extrabold tabular-nums">
            {performance.quizAveragePercent}%
          </p>
        </Link>
      </div>

      {/* Trend Chart + Track Mastery */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">14-Day Mastery Trend</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Tracks cumulative completion & difficulty-weighted growth
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    color: isDark ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Mastery Score"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fill="url(#scoreFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Track Mastery</h2>
            <Link to="/tracks" className="text-xs font-semibold text-blue-600 hover:underline">
              View tracks
            </Link>
          </div>
          <div className="mt-5 space-y-4">
            {performance.trackStats.map((track) => (
              <div key={track.trackId}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{track.title}</span>
                  <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                    {track.solved}/{track.total} ({track.percent}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${track.percent}%`, backgroundColor: track.accent }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Heatmap + Recommended Next */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">12-Week Practice Activity</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Every sample run or submission lights up a day
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span>Less</span>
              <span className="h-3 w-3 rounded-xs bg-slate-200 dark:bg-slate-800" />
              <span className="h-3 w-3 rounded-xs bg-blue-200 dark:bg-blue-900" />
              <span className="h-3 w-3 rounded-xs bg-blue-400 dark:bg-blue-600" />
              <span className="h-3 w-3 rounded-xs bg-blue-600 dark:bg-blue-400" />
              <span>More</span>
            </div>
          </div>
          <div className="mt-5 overflow-x-auto">
            <div className="grid min-w-[420px] grid-flow-col grid-rows-7 gap-1.5">
              {heatmap.map((cell) => {
                let colorClass = 'bg-slate-200/80 dark:bg-slate-800';
                if (cell.count >= 4) colorClass = 'bg-blue-600 dark:bg-blue-400';
                else if (cell.count >= 2) colorClass = 'bg-blue-400 dark:bg-blue-600';
                else if (cell.count === 1) colorClass = 'bg-blue-200 dark:bg-blue-900';
                return (
                  <div
                    key={cell.dateKey}
                    title={`${cell.label}: ${cell.count} run${cell.count === 1 ? '' : 's'}`}
                    className={`h-4 w-full rounded-[4px] transition-colors ${colorClass}`}
                  />
                );
              })}
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs xl:col-span-5">
          <h2 className="text-base font-bold">Recommended Next</h2>
          <div className="mt-4 space-y-3">
            {recommended.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                You solved every problem in the catalog! Add custom problems in Practice to keep
                pushing further.
              </div>
            ) : (
              recommended.map((p) => (
                <Link
                  key={p.id}
                  to={`/practice/${p.id}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] p-3.5 transition-colors hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-blue-500/10"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {p.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{p.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <DifficultyBadge difficulty={p.difficulty} />
                    <ArrowRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Recent Submissions */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-6 py-4">
          <h2 className="text-base font-bold">Recent Activity</h2>
          <span className="text-xs text-[var(--text-muted)]">
            {state.submissions.length} total recorded run{state.submissions.length === 1 ? '' : 's'}
          </span>
        </div>
        {state.submissions.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              No submissions yet.
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Solve a problem in the Practice workspace or load demo data to preview your analytics.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[var(--bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-6 py-3">Problem</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tests</th>
                  <th className="px-4 py-3">Runtime</th>
                  <th className="px-6 py-3 text-right">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {state.submissions.slice(0, 8).map((sub) => (
                  <tr
                    key={sub.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-3.5 font-medium">
                      <Link
                        to={`/practice/${sub.problemId}`}
                        className="hover:text-blue-600 hover:underline"
                      >
                        {sub.problemTitle}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs uppercase text-[var(--text-muted)]">
                      {sub.mode}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={sub.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--text-secondary)]">
                      {sub.passedCount}/{sub.totalCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-[var(--text-secondary)]">
                      {sub.durationMs} ms
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right text-xs text-[var(--text-muted)]">
                      {new Date(sub.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
