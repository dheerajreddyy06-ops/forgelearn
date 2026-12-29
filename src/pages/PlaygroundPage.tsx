import React, { useEffect, useMemo, useState } from 'react';
import {
  Code2,
  Database,
  Download,
  Globe,
  Loader2,
  Monitor,
  Play,
  Save,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { PLAYGROUND_TEMPLATES } from '../data/snippetTemplates';
import { useApp } from '../context/AppContext';
import { buildWebPreviewDoc, runFreeformJs } from '../lib/sandbox';
import { runFreeformPython } from '../lib/pythonSandbox';
import { getPracticeSchema, runFreeformSql, type TableSchemaInfo } from '../lib/sqlSandbox';
import { CodeEditor } from '../components/CodeEditor';
import type { ExecutionResult } from '../types';

type LabMode = 'js' | 'python' | 'sql' | 'web';

export const PlaygroundPage: React.FC = () => {
  const { state, saveSnippet, deleteSnippet } = useApp();
  const [mode, setMode] = useState<LabMode>('js');
  const [title, setTitle] = useState('Untitled Snippet');
  const [activeId, setActiveId] = useState<string | null>(null);

  const webTpl = PLAYGROUND_TEMPLATES.find((t) => t.mode === 'web')!;
  const pyTpl = PLAYGROUND_TEMPLATES.find((t) => t.mode === 'python')!;
  const sqlTpl = PLAYGROUND_TEMPLATES.find((t) => t.mode === 'sql')!;

  const [jsCode, setJsCode] = useState(PLAYGROUND_TEMPLATES[0].code);
  const [pyCode, setPyCode] = useState(pyTpl.code);
  const [sqlCode, setSqlCode] = useState(sqlTpl.code);
  const [htmlCode, setHtmlCode] = useState(webTpl.html ?? '');
  const [cssCode, setCssCode] = useState(webTpl.css ?? '');
  const [webJsCode, setWebJsCode] = useState(webTpl.code);
  const [webTab, setWebTab] = useState<'html' | 'css' | 'js'>('html');
  const [viewport, setViewport] = useState<'full' | 'tablet' | 'mobile'>('full');

  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [schema, setSchema] = useState<TableSchemaInfo[]>([]);
  const [previewKey, setPreviewKey] = useState(0);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (mode === 'sql' && schema.length === 0) {
      void getPracticeSchema().then(setSchema).catch(() => setSchema([]));
    }
  }, [mode, schema.length]);

  const previewDoc = useMemo(
    () => buildWebPreviewDoc(htmlCode, cssCode, webJsCode),
    [htmlCode, cssCode, webJsCode],
  );

  const handleRun = async () => {
    if (mode === 'web') {
      setPreviewKey((k) => k + 1);
      return;
    }
    setRunning(true);
    let res: ExecutionResult;
    if (mode === 'js') res = await runFreeformJs(jsCode);
    else if (mode === 'python') res = await runFreeformPython(pyCode);
    else res = await runFreeformSql(sqlCode);
    setResult(res);
    setRunning(false);
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([previewDoc], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'forgelearn-web'}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadTemplate = (templateId: string) => {
    const tpl = PLAYGROUND_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setActiveId(null);
    setTitle(tpl.label);
    setMode(tpl.mode);
    setResult(null);
    if (tpl.mode === 'js') setJsCode(tpl.code);
    else if (tpl.mode === 'python') setPyCode(tpl.code);
    else if (tpl.mode === 'sql') setSqlCode(tpl.code);
    else {
      setHtmlCode(tpl.html ?? '');
      setCssCode(tpl.css ?? '');
      setWebJsCode(tpl.code);
      setPreviewKey((k) => k + 1);
    }
  };

  const handleSave = () => {
    const id = activeId ?? `snip_${Date.now()}`;
    setActiveId(id);
    saveSnippet({
      id,
      title: title.trim() || 'Untitled Snippet',
      mode,
      code: mode === 'js' ? jsCode : mode === 'python' ? pyCode : mode === 'sql' ? sqlCode : webJsCode,
      html: mode === 'web' ? htmlCode : undefined,
      css: mode === 'web' ? cssCode : undefined,
      updatedAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const previewWidthClass =
    viewport === 'mobile' ? 'w-[375px] mx-auto border-x border-slate-200' : viewport === 'tablet' ? 'w-[768px] max-w-full mx-auto border-x border-slate-200' : 'w-full';

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Polyglot Lab</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Run JavaScript, Python 3 (Pyodide), SQLite (sql.js), or live HTML/CSS/JS — entirely in
            your browser.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Client-side sandboxed execution</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-0.5">
            {(
              [
                ['js', 'JavaScript', Code2],
                ['python', 'Python 3', Code2],
                ['sql', 'SQLite', Database],
                ['web', 'Web Lab', Globe],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setResult(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === key
                    ? 'bg-[var(--bg-surface)] text-blue-600 shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <input
            type="text"
            aria-label="Snippet title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-40 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Load starter template"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) handleLoadTemplate(e.target.value);
              e.target.value = '';
            }}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium outline-none"
          >
            <option value="" disabled>
              Load template...
            </option>
            {PLAYGROUND_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          {mode === 'web' && (
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export HTML
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Save className="h-3.5 w-3.5" />
            {savedNotice ? 'Saved!' : 'Save'}
          </button>

          <button
            type="button"
            disabled={running}
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            {mode === 'web' ? 'Refresh Preview' : mode === 'sql' ? 'Run Query' : 'Run Code'}
          </button>
        </div>
      </div>

      {/* Main Editor + Output */}
      {mode === 'web' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 space-y-2 lg:col-span-6">
            <div className="inline-flex rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-0.5">
              {(['html', 'css', 'js'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setWebTab(tab)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold uppercase ${
                    webTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'text-[var(--text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            {webTab === 'html' && (
              <CodeEditor value={htmlCode} onChange={setHtmlCode} minHeight={420} label="HTML editor" />
            )}
            {webTab === 'css' && (
              <CodeEditor value={cssCode} onChange={setCssCode} minHeight={420} label="CSS editor" />
            )}
            {webTab === 'js' && (
              <CodeEditor value={webJsCode} onChange={setWebJsCode} minHeight={420} label="Web preview JS editor" />
            )}
          </div>
          <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-white shadow-xs lg:col-span-6">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-600">
              <span>Live Preview</span>
              <div className="flex items-center gap-1">
                {(
                  [
                    ['full', Monitor, 'Desktop'],
                    ['tablet', Tablet, 'Tablet'],
                    ['mobile', Smartphone, 'Mobile'],
                  ] as const
                ).map(([v, Icon, label]) => (
                  <button
                    key={v}
                    type="button"
                    aria-label={`${label} preview width`}
                    onClick={() => setViewport(v)}
                    className={`rounded p-1 ${
                      viewport === v ? 'bg-blue-100 text-blue-700' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto bg-slate-100">
              <iframe
                key={previewKey}
                title="Live HTML/CSS/JS preview"
                sandbox="allow-scripts"
                srcDoc={previewDoc}
                className={`block h-[420px] border-0 bg-white ${previewWidthClass}`}
              />
            </div>
          </div>
        </div>
      ) : mode === 'sql' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <aside className="min-w-0 space-y-2.5 lg:col-span-3">
            <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-xs">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                SQLite Schema
              </h2>
              <div className="mt-3 space-y-3">
                {schema.map((tbl) => (
                  <div key={tbl.name} className="text-xs">
                    <div className="flex items-center justify-between font-mono font-bold">
                      <span className="inline-flex items-center gap-1">
                        <Database className="h-3 w-3 text-rose-500" />
                        {tbl.name}
                      </span>
                      <span className="text-[10px] font-normal text-[var(--text-muted)]">
                        {tbl.rowCount}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] leading-relaxed text-[var(--text-muted)]">
                      {tbl.columns.map((c) => c.name).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-4 lg:col-span-9">
            <CodeEditor
              value={sqlCode}
              onChange={setSqlCode}
              onRunShortcut={handleRun}
              minHeight={220}
              label="SQLite query editor"
            />
            <div className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs">
              <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-2.5 text-xs font-semibold">
                <span>Query Result</span>
                {result && (
                  <span className="font-normal text-[var(--text-muted)]">
                    {result.totalDurationMs} ms
                  </span>
                )}
              </div>
              <div className="max-h-72 overflow-auto p-3">
                {!result ? (
                  <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                    Click &ldquo;Run Query&rdquo; (or Ctrl+Enter) to execute against the local SQLite database.
                  </p>
                ) : result.runtimeError ? (
                  <div className="rounded-lg bg-rose-50 p-3 font-mono text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                    {result.runtimeError}
                  </div>
                ) : result.sqlTable ? (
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
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">{result.logs.join(' ')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <CodeEditor
              value={mode === 'js' ? jsCode : pyCode}
              onChange={mode === 'js' ? setJsCode : setPyCode}
              onRunShortcut={handleRun}
              minHeight={420}
              label={mode === 'js' ? 'Freeform JavaScript editor' : 'Freeform Python 3 editor'}
            />
          </div>
          <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xs lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-3 text-xs font-semibold">
              <span>{mode === 'python' ? 'Python 3 Console (Pyodide)' : 'Console Output'}</span>
              {result && (
                <span className="font-normal text-[var(--text-muted)]">
                  {result.totalDurationMs} ms
                </span>
              )}
            </div>
            <div className="flex-1 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
              {!result ? (
                <p className="text-slate-500">
                  {mode === 'python'
                    ? 'Click "Run Code" to load Pyodide WASM and run your Python script.'
                    : 'Click "Run Code" (or Ctrl+Enter) to see console output.'}
                </p>
              ) : (
                <>
                  {result.logs.map((line, idx) => (
                    <div key={idx} className="whitespace-pre-wrap">
                      <span className="select-none text-slate-600">&gt; </span>
                      {line}
                    </div>
                  ))}
                  {result.runtimeError && <p className="mt-2 text-rose-400">{result.runtimeError}</p>}
                  {result.logs.length === 0 && !result.runtimeError && (
                    <p className="text-slate-500">Finished with no console output.</p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Saved Snippets */}
      <section className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-xs">
        <h2 className="text-sm font-bold">Saved Local Snippets ({state.snippets.length})</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {state.snippets.map((snip) => (
            <div
              key={snip.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-default)] p-3"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveId(snip.id);
                  setTitle(snip.title);
                  setMode(snip.mode);
                  setResult(null);
                  if (snip.mode === 'js') setJsCode(snip.code);
                  else if (snip.mode === 'python') setPyCode(snip.code);
                  else if (snip.mode === 'sql') setSqlCode(snip.code);
                  else {
                    setHtmlCode(snip.html ?? '');
                    setCssCode(snip.css ?? '');
                    setWebJsCode(snip.code);
                    setPreviewKey((k) => k + 1);
                  }
                }}
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate text-sm font-semibold hover:text-blue-600">{snip.title}</p>
                <p className="text-[11px] uppercase text-[var(--text-muted)]">{snip.mode}</p>
              </button>
              <button
                type="button"
                aria-label={`Delete snippet ${snip.title}`}
                onClick={() => deleteSnippet(snip.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
