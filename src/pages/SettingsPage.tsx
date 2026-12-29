import React, { useRef, useState } from 'react';
import { Download, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    state,
    updateSettings,
    exportStateJson,
    importStateJson,
    loadDemoData,
    resetAllProgress,
  } = useApp();
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const blob = new Blob([exportStateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `forgelearn-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ type: 'ok', text: 'Backup exported as JSON.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importStateJson(String(reader.result ?? ''));
      setMessage(
        res.ok
          ? { type: 'ok', text: 'Backup imported successfully.' }
          : { type: 'err', text: res.error ?? 'Failed to import JSON.' },
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Settings & Backups</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Everything in ForgeLearn is stored locally in your browser so you own your progress and
          can share custom problem packs as JSON.
        </p>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Profile */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs">
        <h2 className="text-base font-bold">Student Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Display Name
            </label>
            <input
              type="text"
              value={state.settings.studentName}
              onChange={(e) => updateSettings({ studentName: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Study Group / Cohort Label
            </label>
            <input
              type="text"
              value={state.settings.cohortLabel}
              onChange={(e) => updateSettings({ cohortLabel: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
        <div className="max-w-xs">
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            Weekly Problem Goal
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={state.settings.weeklyGoal}
            onChange={(e) =>
              updateSettings({ weeklyGoal: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })
            }
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </section>

      {/* Data portability */}
      <section className="space-y-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xs">
        <h2 className="text-base font-bold">Export, Import & Demo Data</h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Export includes your solved problems, submissions, saved snippets, and any custom problems
          you authored — handy for sharing exercises with classmates.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Upload className="h-4 w-4" />
            Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => {
              loadDemoData();
              setMessage({ type: 'ok', text: 'Loaded demo progress into your dashboard.' });
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-default)] px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            Load Demo Data
          </button>
        </div>
      </section>

      {/* Danger zone */}
      <section className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/40 p-6 dark:border-rose-500/30 dark:bg-rose-500/5">
        <h2 className="text-base font-bold text-rose-800 dark:text-rose-300">Reset Progress</h2>
        <p className="text-xs text-rose-700/90 dark:text-rose-200/80">
          Clears solved challenges, submission history, drafts, and streak heatmap. Your profile
          settings and custom problems are preserved.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-transparent dark:text-rose-300 dark:hover:bg-rose-500/15"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Progress
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
                setMessage({ type: 'ok', text: 'Practice progress has been reset.' });
              }}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
