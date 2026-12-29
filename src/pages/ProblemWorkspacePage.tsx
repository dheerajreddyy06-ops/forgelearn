import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { runProblemTests } from '../lib/sandbox';
import { runPythonProblemTests } from '../lib/pythonSandbox';
import {
  getPracticeSchema,
  runFreeformSql,
  runSqlChallenge,
  type TableSchemaInfo,
} from '../lib/sqlSandbox';
import { CodeEditor } from '../components/CodeEditor';
import { DifficultyBadge, LanguageBadge, StatusBadge } from '../components/Badges';
import type { ExecutionResult } from '../types';

function renderInlineText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[12px] text-slate-900 dark:bg-slate-800 dark:text-slate-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const ProblemWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, problems, saveDraft, recordExecution } = useApp();

  const problem = useMemo(() => problems.find((p) => p.id === id), [problems, id]);
  const [code, setCode] = useState('');
  const [runningMode, setRunningMode] = useState<'sample' | 'submit' | null>(null);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [leftTab, setLeftTab] = useState<'prompt' | 'hints' | 'schema' | 'submissions'>('prompt');
  const [rightTab, setRightTab] = useState<'tests' | 'console' | 'table'>('tests');
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [schema, setSchema] = useState<TableSchemaInfo[]>([]);

  useEffect(() => {
    if (!problem) return;
    setCode(state.drafts[problem.id] ?? problem.starterCode);
    setResult(null);
    setRevealedHints(0);
    setShowSolution(false);
    setLeftTab('prompt');
    setRightTab('tests');
    if (problem.language === 'sql') {
      void getPracticeSchema().then(setSchema).catch(() => setSchema([]));
    }
  }, [problem?.id]);

  if (!problem) {
    return (
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-10 text-center">
        <h1 className="text-xl font-bold">Problem not found</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          This challenge may have been removed or the URL is incorrect.
        </p>
        <Link
          to="/practice"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isSolved = state.solvedProblemIds.includes(problem.id);
  const problemSubmissions = state.submissions.filter((s) => s.problemId === problem.id);

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveDraft(problem.id, next);
  };

  const handleReset = () => {
    setCode(problem.starterCode);
    saveDraft(problem.id, problem.starterCode);
    setResult(null);
  };

  const handleRun = async (mode: 'sample' | 'submit') => {
    setRunningMode(mode);
    let execResult: ExecutionResult;

    if (problem.language === 'sql') {
      if (mode === 'sample') {
        execResult = await runFreeformSql(code);
        setRightTab('table');
      } else {
        execResult = await runSqlChallenge(
          code,
          problem.sqlExpected ?? { columns: [], values: [] },
          problem.sqlIgnoreRowOrder,
        );
        setRightTab('tests');
      }
    } else if (problem.language === 'python') {
      const tests =
        mode === 'sample' ? problem.testCases.filter((t) => !t.hidden) : problem.testCases;
      execResult = await runPythonProblemTests(
        code,
        problem.functionName,
        tests.length > 0 ? tests : problem.testCases,
      );
      setRightTab('tests');
    } else {
      const tests =
        mode === 'sample' ? problem.testCases.filter((t) => !t.hidden) : problem.testCases;
      execResult = await runProblemTests(
        code,
        problem.functionName,
        tests.length > 0 ? tests : problem.testCases,
      );
      setRightTab('tests');
    }

    setResult(execResult);
    if (!(problem.language === 'sql' && mode === 'sample')) {
      recordExecution(problem, code, mode, execResult);
    }
    setRunningMode(null);
  };

  const sandboxLabel =
    problem.language === 'sql'
      ? 'SQLite via sql.js WASM (offline)'
      : problem.language === 'python'
        ? 'Python 3 via Pyodide WASM'
        : 'Isolated iframe sandbox (2.5s limit)';

  const editorLabel =
    problem.language === 'sql'
      ? 'SQLite Query · Ctrl+Enter to preview'
      : problem.language === 'python'
        ? 'Python 3 · First run loads Pyodide WASM'
        : 'JavaScript (ES2022) · Ctrl+Enter to run sample tests';

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/practice"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Catalog
          </Link>
          <h1 className="text-lg font-bold sm:text-xl">{problem.title}</h1>
          <LanguageBadge language={problem.language} />
          <DifficultyBadge difficulty={problem.difficulty} />
          {isSolved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Solved
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>{sandboxLabel}</span>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left Panel */}
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs xl:col-span-5">
          <div className="flex overflow-x-auto border-b border-[var(--border-default)] px-2 pt-2">
            {(
              [
                ['prompt', 'Description'],
                ...(problem.language === 'sql' ? ([['schema', 'Schema']] as const) : []),
                ['hints', `Hints (${problem.hints.length})`],
                ['submissions', `History (${problemSubmissions.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLeftTab(key)}
                className={`whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  leftTab === key
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-h-[680px] flex-1 space-y-5 overflow-y-auto p-5 text-sm leading-relaxed">
            {leftTab === 'prompt' && (
              <>
                <div>
                  <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {problem.signature}
                  </p>
                  <p className="mt-2.5 text-[var(--text-secondary)]">
                    {renderInlineText(problem.description)}
                  </p>
                </div>

                <div className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Examples
                  </h2>
                  {problem.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5 font-mono text-xs"
                    >
                      <p>
                        <span className="font-semibold text-[var(--text-muted)]">Input: </span>
                        {ex.input}
                      </p>
                      <p className="mt-1">
                        <span className="font-semibold text-[var(--text-muted)]">Output: </span>
                        {ex.output}
                      </p>
                      {ex.explanation && (
                        <p className="mt-1.5 font-sans text-[var(--text-secondary)]">
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Constraints
                  </h2>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
                    {problem.constraints.map((c, idx) => (
                      <li key={idx}>{renderInlineText(c)}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {problem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </>
            )}

            {leftTab === 'schema' && (
              <div className="space-y-3">
                {schema.map((tbl) => (
                  <div
                    key={tbl.name}
                    className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">
                        <Database className="h-3.5 w-3.5 text-rose-500" />
                        {tbl.name}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {tbl.rowCount} rows
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1 font-mono text-[11px]">
                      {tbl.columns.map((c) => (
                        <li key={c.name} className="flex justify-between text-[var(--text-secondary)]">
                          <span>
                            {c.name} {c.pk ? '🔑' : ''}
                          </span>
                          <span className="text-[var(--text-muted)]">{c.type}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {leftTab === 'hints' && (
              <div className="space-y-4">
                {problem.hints.slice(0, revealedHints).map((hint, idx) => (
                  <div
                    key={idx}
                    className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
                  >
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-semibold">Hint {idx + 1}</p>
                      <p className="mt-0.5">{renderInlineText(hint)}</p>
                    </div>
                  </div>
                ))}

                {revealedHints < problem.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((n) => n + 1)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                    Reveal Hint {revealedHints + 1}
                  </button>
                )}

                {!problem.isCustom && (
                  <div className="border-t border-[var(--border-default)] pt-4">
                    <button
                      type="button"
                      onClick={() => setShowSolution((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {showSolution ? 'Hide Reference Solution' : 'Show Reference Solution'}
                    </button>
                    {showSolution && (
                      <pre className="code-font mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                        {problem.solutionCode}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            )}

            {leftTab === 'submissions' && (
              <div className="space-y-2.5">
                {problemSubmissions.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    No runs recorded for this problem yet.
                  </p>
                ) : (
                  problemSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] p-3"
                    >
                      <div>
                        <StatusBadge status={sub.status} />
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          {sub.passedCount}/{sub.totalCount} tests · {sub.durationMs} ms ·{' '}
                          {sub.mode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCodeChange(sub.code)}
                        className="rounded-lg border border-[var(--border-default)] px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Load
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right Panel */}
        <section className="flex min-w-0 flex-col gap-4 xl:col-span-7">
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {editorLabel}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[var(--text-muted)] hover:bg-slate-100 hover:text-[var(--text-primary)] dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              onRunShortcut={() => handleRun('sample')}
              minHeight={300}
              label={`Solution code editor for ${problem.title}`}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--text-muted)]">
                Draft auto-saved locally · Worth <strong>{problem.xp} XP</strong>
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={runningMode !== null}
                  onClick={() => handleRun('sample')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-slate-100 disabled:opacity-60 dark:hover:bg-slate-800"
                >
                  {runningMode === 'sample' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  {problem.language === 'sql' ? 'Preview Query' : 'Run Samples'}
                </button>
                <button
                  type="button"
                  disabled={runningMode !== null}
                  onClick={() => handleRun('submit')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                >
                  {runningMode === 'submit' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {problem.language === 'sql' ? 'Check Solution' : 'Submit All Tests'}
                </button>
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4">
              <div className="flex">
                <button
                  type="button"
                  onClick={() => setRightTab('tests')}
                  className={`border-b-2 px-3 py-3 text-xs font-semibold ${
                    rightTab === 'tests'
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-[var(--text-muted)]'
                  }`}
                >
                  Test Results
                </button>
                {problem.language === 'sql' && (
                  <button
                    type="button"
                    onClick={() => setRightTab('table')}
                    className={`border-b-2 px-3 py-3 text-xs font-semibold ${
                      rightTab === 'table'
                        ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-[var(--text-muted)]'
                    }`}
                  >
                    Result Table ({result?.sqlTable?.values.length ?? 0})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setRightTab('console')}
                  className={`border-b-2 px-3 py-3 text-xs font-semibold ${
                    rightTab === 'console'
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-[var(--text-muted)]'
                  }`}
                >
                  Console ({result?.logs.length ?? 0})
                </button>
              </div>

              {result && (
                <div className="text-xs font-semibold tabular-nums">
                  <span
                    className={
                      result.ok &&
                      (result.totalCount === 0 || result.passedCount === result.totalCount)
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {result.timedOut
                      ? 'Timed Out'
                      : result.compileError || result.runtimeError
                        ? 'Execution Error'
                        : result.totalCount === 0
                          ? 'Preview Ready'
                          : `${result.passedCount}/${result.totalCount} Passed`}
                  </span>
                  <span className="ml-2 font-normal text-[var(--text-muted)]">
                    {result.totalDurationMs} ms
                  </span>
                </div>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto p-4">
              {!result ? (
                <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                  Run your solution to inspect automated checks and output.
                </p>
              ) : rightTab === 'table' ? (
                result.runtimeError ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 font-mono text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                    {result.runtimeError}
                  </div>
                ) : result.sqlTable ? (
                  <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                        <tr>
                          {result.sqlTable.columns.map((col) => (
                            <th key={col} className="whitespace-nowrap px-3 py-2 font-semibold">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-default)]">
                        {result.sqlTable.values.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="whitespace-nowrap px-3 py-1.5">
                                {cell === null ? 'NULL' : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">No rows returned.</p>
                )
              ) : rightTab === 'console' ? (
                result.logs.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No console output captured.</p>
                ) : (
                  <pre className="code-font rounded-lg bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100">
                    {result.logs.join('\n')}
                  </pre>
                )
              ) : result.compileError || result.runtimeError ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 font-mono text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                  {result.compileError || result.runtimeError}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {result.testResults.map((tr) => (
                    <div
                      key={tr.testId}
                      className={`rounded-xl border p-3 text-xs ${
                        tr.passed
                          ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                          : 'border-rose-200 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-500/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          {tr.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-600" />
                          )}
                          {tr.label}
                          {tr.hidden && (
                            <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              Edge Case
                            </span>
                          )}
                        </span>
                        <span className="tabular-nums text-[var(--text-muted)]">
                          {tr.durationMs} ms
                        </span>
                      </div>
                      <div className="mt-2 grid gap-1 font-mono text-[11px] sm:grid-cols-3">
                        <p className="truncate" title={tr.inputDisplay}>
                          <span className="text-[var(--text-muted)]">in: </span>
                          {tr.inputDisplay}
                        </p>
                        <p className="truncate" title={tr.expectedDisplay}>
                          <span className="text-[var(--text-muted)]">exp: </span>
                          {tr.expectedDisplay}
                        </p>
                        <p className="truncate" title={tr.error ?? tr.actualDisplay}>
                          <span className="text-[var(--text-muted)]">got: </span>
                          {tr.error ?? tr.actualDisplay}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
