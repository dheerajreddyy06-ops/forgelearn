import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Lightbulb } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { useApp } from '../context/AppContext';
import { LanguageBadge } from '../components/Badges';

export const LessonsPage: React.FC = () => {
  const { state, toggleLessonComplete } = useApp();
  const [activeId, setActiveId] = useState(LESSONS[0].id);

  const activeLesson = LESSONS.find((l) => l.id === activeId) ?? LESSONS[0];
  const isCompleted = state.completedLessonIds.includes(activeLesson.id);
  const completedCount = LESSONS.filter((l) => state.completedLessonIds.includes(l.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Study Guides</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Concise, practical notes covering core patterns in JavaScript, Python, and SQL.
          </p>
        </div>
        <div className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
          {completedCount}/{LESSONS.length} guides completed (+15 XP each)
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Lesson List */}
        <aside className="space-y-2.5 lg:col-span-4">
          {LESSONS.map((lesson) => {
            const done = state.completedLessonIds.includes(lesson.id);
            const selected = lesson.id === activeLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveId(lesson.id)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  selected
                    ? 'border-blue-500 bg-blue-50/70 dark:border-blue-500/60 dark:bg-blue-500/10'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <LanguageBadge language={lesson.language} />
                  {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                </div>
                <h2 className="mt-2.5 text-sm font-bold">{lesson.title}</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{lesson.summary}</p>
                <div className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" />
                  {lesson.readMinutes} min read
                </div>
              </button>
            );
          })}
        </aside>

        {/* Lesson Reader */}
        <article className="min-w-0 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-default)] pb-5">
            <div>
              <div className="flex items-center gap-2">
                <LanguageBadge language={activeLesson.language} />
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                  <BookOpen className="h-3.5 w-3.5" />
                  {activeLesson.readMinutes} min read
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">{activeLesson.title}</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{activeLesson.summary}</p>
            </div>

            <button
              type="button"
              onClick={() => toggleLessonComplete(activeLesson.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                isCompleted
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : 'Mark Complete (+15 XP)'}
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {activeLesson.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h3 className="text-base font-bold">{section.heading}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {section.body}
                </p>
                {section.code && (
                  <pre className="code-font overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                    {section.code}
                  </pre>
                )}
                {section.tip && (
                  <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>{section.tip}</p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {activeLesson.relatedProblemId && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Apply What You Learned
                </p>
                <p className="mt-0.5 text-sm font-medium">
                  Put this pattern straight into practice in an automated sandbox challenge.
                </p>
              </div>
              <Link
                to={`/practice/${activeLesson.relatedProblemId}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Solve Related Challenge
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};
