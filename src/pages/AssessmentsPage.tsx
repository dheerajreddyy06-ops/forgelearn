import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUIZZES } from '../data/quizzes';
import { useApp } from '../context/AppContext';
import { DifficultyBadge } from '../components/Badges';
import type { Quiz, QuizAttempt } from '../types';

export const AssessmentsPage: React.FC = () => {
  const { state, recordQuizAttempt } = useApp();
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    if (!activeQuiz || submittedAttempt) return;
    if (secondsLeft <= 0) {
      finishQuiz(activeQuiz, answers);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuiz, submittedAttempt, secondsLeft]);

  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setQuestionIdx(0);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setSecondsLeft(quiz.durationMinutes * 60);
    setStartedAt(Date.now());
    setSubmittedAttempt(null);
  };

  const finishQuiz = (quiz: Quiz, currentAnswers: number[]) => {
    const correctCount = quiz.questions.reduce(
      (sum, q, idx) => sum + (currentAnswers[idx] === q.correctIndex ? 1 : 0),
      0,
    );
    const totalCount = quiz.questions.length;
    const attempt: QuizAttempt = {
      id: `quiz_${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      correctCount,
      totalCount,
      scorePercent: Math.round((correctCount / totalCount) * 100),
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      timestamp: new Date().toISOString(),
      answers: currentAnswers,
    };
    recordQuizAttempt(attempt);
    setSubmittedAttempt(attempt);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Review mode after submitting
  if (activeQuiz && submittedAttempt) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveQuiz(null);
              setSubmittedAttempt(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Assessments
          </button>
          <button
            type="button"
            onClick={() => startQuiz(activeQuiz)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retake Quiz
          </button>
        </div>

        <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {activeQuiz.title}
          </p>
          <p className="mt-2 text-5xl font-extrabold tabular-nums text-blue-600">
            {submittedAttempt.scorePercent}%
          </p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {submittedAttempt.correctCount} / {submittedAttempt.totalCount} correct in{' '}
            {submittedAttempt.durationSeconds}s · Earned{' '}
            <strong>+{submittedAttempt.correctCount * 10} XP</strong>
          </p>
        </section>

        <div className="space-y-4">
          {activeQuiz.questions.map((q, idx) => {
            const picked = submittedAttempt.answers[idx];
            const isCorrect = picked === q.correctIndex;
            return (
              <section
                key={q.id}
                className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-xs"
              >
                <div className="flex items-start gap-2.5">
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  )}
                  <div className="min-w-0 flex-1 space-y-2">
                    <h2 className="text-sm font-bold">
                      Q{idx + 1}. {q.prompt}
                    </h2>
                    {q.code && (
                      <pre className="code-font overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs text-slate-100">
                        {q.code}
                      </pre>
                    )}
                    <p className="text-xs text-[var(--text-secondary)]">
                      Your answer:{' '}
                      <strong className={isCorrect ? 'text-emerald-600' : 'text-rose-600'}>
                        {picked >= 0 ? q.options[picked] : 'Not answered'}
                      </strong>
                      {!isCorrect && (
                        <>
                          {' '}
                          · Correct:{' '}
                          <strong className="text-emerald-600">{q.options[q.correctIndex]}</strong>
                        </>
                      )}
                    </p>
                    <p className="rounded-lg bg-[var(--bg-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                      {q.explanation}
                    </p>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // Active timed quiz runner
  if (activeQuiz) {
    const q = activeQuiz.questions[questionIdx];
    const picked = answers[questionIdx];
    const isLast = questionIdx === activeQuiz.questions.length - 1;
    const progressPct = Math.round(((questionIdx + 1) / activeQuiz.questions.length) * 100);

    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveQuiz(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit
          </button>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${
              secondsLeft <= 30
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
                : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {formatTimer(secondsLeft)}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <section className="space-y-5 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Question {questionIdx + 1} of {activeQuiz.questions.length}
            </p>
            <h2 className="mt-1.5 text-lg font-bold leading-snug">{q.prompt}</h2>
            {q.code && (
              <pre className="code-font mt-3 overflow-x-auto rounded-xl bg-slate-950 p-3.5 font-mono text-xs text-slate-100">
                {q.code}
              </pre>
            )}
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = picked === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[questionIdx] = idx;
                    setAnswers(next);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50 font-semibold text-blue-900 dark:border-blue-500 dark:bg-blue-500/15 dark:text-blue-200'
                      : 'border-[var(--border-default)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      selected
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 text-[var(--text-muted)] dark:border-slate-600'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-default)] pt-4">
            <button
              type="button"
              disabled={questionIdx === 0}
              onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-[var(--border-default)] px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={() => finishQuiz(activeQuiz, answers)}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Submit Assessment
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setQuestionIdx((i) => i + 1)}
                className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Next Question
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // Assessment catalog
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Timed Assessments</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Self-graded concept quizzes with explanations, countdown timers, and +10 XP per correct answer.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {QUIZZES.map((quiz) => {
          const attempts = state.quizAttempts.filter((a) => a.quizId === quiz.id);
          const best = attempts.reduce((m, a) => Math.max(m, a.scorePercent), 0);
          return (
            <section
              key={quiz.id}
              className="flex flex-col rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {quiz.category}
                </span>
                <DifficultyBadge difficulty={quiz.difficulty} />
              </div>
              <h2 className="mt-3 text-lg font-bold">{quiz.title}</h2>
              <p className="mt-1 flex-1 text-sm text-[var(--text-secondary)]">{quiz.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] pt-4">
                <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    {quiz.questions.length} Qs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {quiz.durationMinutes} min
                  </span>
                  {attempts.length > 0 && (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Best: {best}%
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => startQuiz(quiz)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start Quiz
                </button>
              </div>
            </section>
          );
        })}
      </div>

      {/* Attempt history */}
      {state.quizAttempts.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
          <div className="border-b border-[var(--border-default)] px-6 py-4">
            <h2 className="text-base font-bold">Assessment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="bg-[var(--bg-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-6 py-3">Assessment</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Correct</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-6 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {state.quizAttempts.map((a) => (
                  <tr key={a.id}>
                    <td className="px-6 py-3 font-medium">{a.quizTitle}</td>
                    <td className="px-4 py-3 font-bold tabular-nums text-blue-600">
                      {a.scorePercent}%
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--text-secondary)]">
                      {a.correctCount}/{a.totalCount}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--text-secondary)]">
                      {a.durationSeconds}s
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-right text-xs text-[var(--text-muted)]">
                      {new Date(a.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
