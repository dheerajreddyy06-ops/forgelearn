import React, { useState } from 'react';
import { X } from 'lucide-react';
import { TRACKS } from '../data/tracks';
import type { Difficulty, Problem, TrackId } from '../types';

interface CustomProblemModalProps {
  onClose: () => void;
  onCreate: (problem: Problem) => void;
}

const DEFAULT_TESTS_JSON = `[
  { "label": "Basic case", "args": [2, 3], "expected": 5 },
  { "label": "Zero values", "args": [0, 0], "expected": 0, "hidden": true }
]`;

export const CustomProblemModal: React.FC<CustomProblemModalProps> = ({ onClose, onCreate }) => {
  const [title, setTitle] = useState('');
  const [functionName, setFunctionName] = useState('addNumbers');
  const [trackId, setTrackId] = useState<TrackId>('fundamentals');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [starterCode, setStarterCode] = useState(
    'function addNumbers(a, b) {\n  // Return the result\n  return 0;\n}\n',
  );
  const [testsJson, setTestsJson] = useState(DEFAULT_TESTS_JSON);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter a problem title.');
      return;
    }
    if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(functionName.trim())) {
      setError('Function name must be a valid JavaScript identifier.');
      return;
    }

    let parsedTests: unknown;
    try {
      parsedTests = JSON.parse(testsJson);
    } catch {
      setError('Test cases must be valid JSON.');
      return;
    }

    if (!Array.isArray(parsedTests) || parsedTests.length === 0) {
      setError('Provide at least one test case inside a JSON array.');
      return;
    }

    const testCases = parsedTests.map((raw, idx) => {
      const t = raw as Record<string, unknown>;
      if (!Array.isArray(t.args) || !('expected' in t)) {
        throw new Error(`Test case ${idx + 1} must include "args" (array) and "expected".`);
      }
      return {
        id: `custom_t_${idx + 1}`,
        label: typeof t.label === 'string' ? t.label : `Test ${idx + 1}`,
        args: t.args,
        expected: t.expected,
        hidden: Boolean(t.hidden),
      };
    });

    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const xpMap: Record<Difficulty, number> = { Easy: 30, Medium: 65, Hard: 110 };

    const problem: Problem = {
      id: `custom-${slug}-${Date.now().toString(36)}`,
      title: title.trim(),
      slug: slug || 'custom-problem',
      trackId,
      language: 'javascript',
      difficulty,
      xp: xpMap[difficulty],
      tags: ['custom'],
      functionName: functionName.trim(),
      signature: `function ${functionName.trim()}(...)`,
      summary: summary.trim() || 'Custom practice problem created locally.',
      description: description.trim() || summary.trim() || 'Solve the problem to pass all tests.',
      constraints: ['Runs in the isolated browser sandbox.'],
      examples: [
        {
          input: `${functionName.trim()}(${testCases[0].args.map((a) => JSON.stringify(a)).join(', ')})`,
          output: JSON.stringify(testCases[0].expected),
        },
      ],
      hints: ['Review the example inputs and expected return types.'],
      starterCode,
      solutionCode: starterCode,
      testCases,
      isCustom: true,
    };

    onCreate(problem);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-problem-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-6 py-4">
          <div>
            <h2 id="custom-problem-title" className="text-lg font-bold">
              Add Custom Problem
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Create your own practice problems with automated tests for your study group.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sum Two Numbers"
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Function Name
              </label>
              <input
                type="text"
                value={functionName}
                onChange={(e) => setFunctionName(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Track
              </label>
              <select
                value={trackId}
                onChange={(e) => setTrackId(e.target.value as TrackId)}
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                {TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="Easy">Easy (30 XP)</option>
                <option value="Medium">Medium (65 XP)</option>
                <option value="Hard">Hard (110 XP)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Short Summary
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Return the sum of two numeric inputs."
              className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Full Prompt Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe inputs, outputs, and edge cases..."
              className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Starter Code
            </label>
            <textarea
              rows={4}
              value={starterCode}
              onChange={(e) => setStarterCode(e.target.value)}
              className="code-font w-full rounded-lg border border-[var(--border-default)] bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Test Cases (JSON Array)
            </label>
            <textarea
              rows={4}
              value={testsJson}
              onChange={(e) => setTestsJson(e.target.value)}
              className="code-font w-full rounded-lg border border-[var(--border-default)] bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--border-default)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border-default)] px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create Problem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
