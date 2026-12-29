import React, { useMemo, useRef, useState } from 'react';
import { Award, Flame, Printer, Sparkles, Trash2, Upload, Users, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PeerSnapshot } from '../types';

export const LeaderboardPage: React.FC = () => {
  const { state, performance, addPeerFromBackup, removePeer, loadSamplePeers } = useApp();
  const [sortBy, setSortBy] = useState<'overallScore' | 'totalXp' | 'currentStreak'>(
    'overallScore',
  );
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const selfEntry: PeerSnapshot = useMemo(
    () => ({
      id: '__self__',
      name: `${state.settings.studentName} (You)`,
      cohort: state.settings.cohortLabel,
      overallScore: performance.overallScore,
      solvedCount: performance.solvedCount,
      totalXp: performance.totalXp,
      acceptanceRate: performance.acceptanceRate,
      currentStreak: performance.currentStreak,
      completedLessons: performance.completedLessonsCount,
      updatedAt: new Date().toISOString(),
    }),
    [state.settings, performance],
  );

  const ranked = useMemo(() => {
    return [selfEntry, ...state.peers].sort((a, b) => b[sortBy] - a[sortBy] || b.totalXp - a.totalXp);
  }, [selfEntry, state.peers, sortBy]);

  const handleImportPeer = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = addPeerFromBackup(String(reader.result ?? ''));
      setMessage(
        res.ok
          ? { type: 'ok', text: `Added ${res.peer?.name} to your study group leaderboard.` }
          : { type: 'err', text: res.error ?? 'Failed to import peer backup.' },
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Study Group & Report Card
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Compare progress privately with classmates by importing their exported ForgeLearn JSON
            backups — no server account needed.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {state.peers.length === 0 && (
            <button
              type="button"
              onClick={() => {
                loadSamplePeers();
                setMessage({ type: 'ok', text: 'Loaded sample study group classmates.' });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Load Sample Group
            </button>
          )}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Peer JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportPeer}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm print:hidden ${
            message.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Printable Progress Report Card */}
      <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-default)] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Award className="h-6 w-6" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                ForgeLearn Open Practice Report
              </p>
              <h2 className="text-xl font-bold">{state.settings.studentName}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{state.settings.cohortLabel}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-[var(--text-muted)]">Performance Index</p>
            <p className="text-3xl font-extrabold tabular-nums text-blue-600">
              {performance.overallScore}
              <span className="text-sm font-medium text-[var(--text-muted)]">/100</span>
            </p>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">{performance.tier}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
            <p className="text-xs text-[var(--text-muted)]">Challenges Solved</p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {performance.solvedCount}/{performance.totalProblems}
            </p>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
            <p className="text-xs text-[var(--text-muted)]">Study Guides</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{performance.completedLessonsCount}</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
            <p className="text-xs text-[var(--text-muted)]">Quiz Average</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{performance.quizAveragePercent}%</p>
          </div>
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
            <p className="text-xs text-[var(--text-muted)]">Total XP</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{performance.totalXp} XP</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
          {performance.languageStats.map((ls) => (
            <span
              key={ls.language}
              className="rounded-lg border border-[var(--border-default)] px-3 py-1.5 font-medium"
            >
              {ls.label}: <strong>{ls.solved}</strong>/{ls.total}
            </span>
          ))}
        </div>
      </section>

      {/* Leaderboard table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)] px-6 py-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-600" />
            <h2 className="text-base font-bold">Leaderboard ({ranked.length})</h2>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[var(--text-muted)]">Rank by:</span>
            {(
              [
                ['overallScore', 'Index'],
                ['totalXp', 'XP'],
                ['currentStreak', 'Streak'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSortBy(key)}
                className={`rounded-lg px-2.5 py-1 font-semibold ${
                  sortBy === key
                    ? 'bg-blue-600 text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="bg-[var(--bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="w-14 px-6 py-3">Rank</th>
                <th className="px-4 py-3">Learner</th>
                <th className="px-4 py-3">Index</th>
                <th className="px-4 py-3">Solved</th>
                <th className="px-4 py-3">Accuracy</th>
                <th className="px-4 py-3">Streak</th>
                <th className="px-4 py-3">XP</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {ranked.map((entry, idx) => {
                const isSelf = entry.id === '__self__';
                return (
                  <tr
                    key={entry.id}
                    className={
                      isSelf
                        ? 'bg-blue-50/50 dark:bg-blue-500/10'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }
                  >
                    <td className="px-6 py-3.5 font-bold tabular-nums">#{idx + 1}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">
                        {entry.name}
                        {entry.isSample && (
                          <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            Sample
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">{entry.cohort}</p>
                    </td>
                    <td className="px-4 py-3.5 font-extrabold tabular-nums text-blue-600">
                      {entry.overallScore}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">{entry.solvedCount}</td>
                    <td className="px-4 py-3.5 tabular-nums">{entry.acceptanceRate}%</td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 tabular-nums text-amber-700 dark:text-amber-300">
                        <Flame className="h-3.5 w-3.5" />
                        {entry.currentStreak}d
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                        <Zap className="h-3.5 w-3.5 text-blue-600" />
                        {entry.totalXp}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          aria-label={`Remove ${entry.name}`}
                          onClick={() => removePeer(entry.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
