import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import { useApp } from '../context/AppContext';
import { DifficultyBadge, LanguageBadge } from '../components/Badges';

export const TracksPage: React.FC = () => {
  const { state, problems } = useApp();
  const solvedSet = new Set(state.solvedProblemIds);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Learning Tracks</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Follow a structured sequence from core programming fundamentals to real-world data logic.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {TRACKS.map((track) => {
          const trackProblems = problems.filter((p) => p.trackId === track.id);
          const solvedCount = trackProblems.filter((p) => solvedSet.has(p.id)).length;
          const percent =
            trackProblems.length > 0
              ? Math.round((solvedCount / trackProblems.length) * 100)
              : 0;

          return (
            <section
              key={track.id}
              className="flex flex-col rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                      style={{ backgroundColor: track.accent }}
                    >
                      {percent}% complete
                    </span>
                    <LanguageBadge language={track.language} />
                  </div>
                  <h2 className="mt-2.5 text-xl font-bold">{track.title}</h2>
                  <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)]">
                    {track.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
                  <Clock className="h-3.5 w-3.5" />
                  {track.estimatedHours}h
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {track.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {track.topics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                  >
                    {topic}
                  </span>
                ))}
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${percent}%`, backgroundColor: track.accent }}
                />
              </div>

              <div className="mt-5 flex-1 space-y-2 border-t border-[var(--border-default)] pt-4">
                {trackProblems.map((p) => {
                  const isSolved = solvedSet.has(p.id);
                  return (
                    <Link
                      key={p.id}
                      to={`/practice/${p.id}`}
                      className="group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-[var(--bg-subtle)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {isSolved ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                        )}
                        <span className="truncate font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {p.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <DifficultyBadge difficulty={p.difficulty} />
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
