import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Plus, Search, Trash2, Zap } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { useApp } from '../context/AppContext';
import { DifficultyBadge, LanguageBadge } from '../components/Badges';
import { CustomProblemModal } from '../components/CustomProblemModal';
import type { Difficulty, LanguageId, TrackId } from '../types';

export const PracticePage: React.FC = () => {
  const { state, problems, addCustomProblem, deleteCustomProblem } = useApp();
  const [query, setQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<LanguageId | 'all'>('all');
  const [trackFilter, setTrackFilter] = useState<TrackId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'solved' | 'todo'>('all');
  const [showModal, setShowModal] = useState(false);

  const solvedSet = useMemo(() => new Set(state.solvedProblemIds), [state.solvedProblemIds]);
  const trackMap = useMemo(() => new Map(TRACKS.map((t) => [t.id, t])), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (languageFilter !== 'all' && p.language !== languageFilter) return false;
      if (trackFilter !== 'all' && p.trackId !== trackFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      const isSolved = solvedSet.has(p.id);
      if (statusFilter === 'solved' && !isSolved) return false;
      if (statusFilter === 'todo' && isSolved) return false;
      if (q) {
        const hay = `${p.title} ${p.summary} ${p.language} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, query, languageFilter, trackFilter, difficultyFilter, statusFilter, solvedSet]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Practice Catalog</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {problems.length} original challenges across JavaScript, Python 3, and SQLite.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Custom Problem
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-xs md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems or tags..."
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] py-2 pr-3 pl-9 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div className="md:col-span-2">
          <select
            aria-label="Filter by language"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value as LanguageId | 'all')}
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All languages</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python 3</option>
            <option value="sql">SQL (SQLite)</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            aria-label="Filter by track"
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value as TrackId | 'all')}
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All tracks</option>
            {TRACKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'solved' | 'todo')}
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All status</option>
            <option value="solved">Solved</option>
            <option value="todo">Unsolved</option>
          </select>
        </div>
      </div>

      {/* Problem Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="w-12 px-5 py-3.5 text-center">Done</th>
                <th className="px-4 py-3.5">Challenge</th>
                <th className="px-4 py-3.5">Lang</th>
                <th className="px-4 py-3.5">Track</th>
                <th className="px-4 py-3.5">Difficulty</th>
                <th className="px-4 py-3.5">Reward</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-[var(--text-muted)]">
                    No matching problems found. Try adjusting your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((problem) => {
                  const isSolved = solvedSet.has(problem.id);
                  const track = trackMap.get(problem.trackId);
                  return (
                    <tr
                      key={problem.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 text-center">
                        {isSolved ? (
                          <CheckCircle2 className="mx-auto h-4.5 w-4.5 text-emerald-600" />
                        ) : (
                          <Circle className="mx-auto h-4.5 w-4.5 text-slate-300 dark:text-slate-600" />
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          to={`/practice/${problem.id}`}
                          className="font-semibold hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          {problem.title}
                        </Link>
                        {problem.isCustom && (
                          <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            Custom
                          </span>
                        )}
                        <p className="mt-0.5 text-xs text-[var(--text-muted)]">{problem.summary}</p>
                      </td>
                      <td className="px-4 py-4">
                        <LanguageBadge language={problem.language} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-[var(--text-secondary)]">
                        {track?.title ?? problem.trackId}
                      </td>
                      <td className="px-4 py-4">
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
                          <Zap className="h-3 w-3" />
                          {problem.xp} XP
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/practice/${problem.id}`}
                            className="rounded-lg border border-[var(--border-default)] px-3 py-1.5 text-xs font-semibold transition-colors hover:border-blue-500 hover:text-blue-600"
                          >
                            {isSolved ? 'Review' : 'Solve'}
                          </Link>
                          {problem.isCustom && (
                            <button
                              type="button"
                              aria-label={`Delete ${problem.title}`}
                              onClick={() => deleteCustomProblem(problem.id)}
                              className="rounded-lg border border-transparent p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <CustomProblemModal
          onClose={() => setShowModal(false)}
          onCreate={(problem) => addCustomProblem(problem)}
        />
      )}
    </div>
  );
};
