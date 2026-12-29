import type { ExecutionResult, TestCase, TestCaseResult } from '../types';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (line: string) => void }) => void;
  setStderr: (options: { batched: (line: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (options?: { indexURL?: string }) => Promise<PyodideInstance>;
  }
}

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/';
let pyodidePromise: Promise<PyodideInstance> | null = null;
let stdoutBuffer: string[] = [];

function injectPyodideScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.loadPyodide) {
      resolve();
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-pyodide="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Pyodide CDN script.')));
      return;
    }
    const script = document.createElement('script');
    script.src = `${PYODIDE_CDN}pyodide.js`;
    script.async = true;
    script.dataset.pyodide = 'true';
    script.onload = () => resolve();
    script.onerror = () =>
      reject(
        new Error(
          'Could not download Pyodide Python runtime (CDN unreachable or offline). Try JS/SQL/Web Lab offline.',
        ),
      );
    document.head.appendChild(script);
  });
}

export async function loadPythonRuntime(): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await injectPyodideScript();
      if (!window.loadPyodide) {
        throw new Error('Pyodide loader was not initialized.');
      }
      const instance = await window.loadPyodide({ indexURL: PYODIDE_CDN });
      instance.setStdout({
        batched: (line: string) => {
          stdoutBuffer.push(line);
        },
      });
      instance.setStderr({
        batched: (line: string) => {
          stdoutBuffer.push(`[stderr] ${line}`);
        },
      });
      return instance;
    })().catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  return pyodidePromise;
}

export function isPythonLoaded(): boolean {
  return pyodidePromise !== null;
}

export async function runFreeformPython(code: string): Promise<ExecutionResult> {
  const t0 = performance.now();
  stdoutBuffer = [];
  try {
    const py = await loadPythonRuntime();
    await py.runPythonAsync(code);
    const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
    return {
      ok: true,
      timedOut: false,
      logs: stdoutBuffer.slice(0, 200),
      testResults: [],
      totalDurationMs: dt,
      passedCount: 0,
      totalCount: 0,
    };
  } catch (err) {
    const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
    return {
      ok: false,
      timedOut: false,
      runtimeError: err instanceof Error ? err.message : String(err),
      logs: stdoutBuffer.slice(0, 200),
      testResults: [],
      totalDurationMs: dt,
      passedCount: 0,
      totalCount: 0,
    };
  }
}

export async function runPythonProblemTests(
  code: string,
  functionName: string,
  testCases: TestCase[],
): Promise<ExecutionResult> {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(functionName)) {
    return {
      ok: false,
      timedOut: false,
      compileError: `Invalid Python function name: "${functionName}".`,
      logs: [],
      testResults: [],
      totalDurationMs: 0,
      passedCount: 0,
      totalCount: testCases.length,
    };
  }

  const t0 = performance.now();
  stdoutBuffer = [];
  try {
    const py = await loadPythonRuntime();
    const testsJson = JSON.stringify(
      testCases.map((tc) => ({
        id: tc.id,
        label: tc.label ?? tc.id,
        hidden: Boolean(tc.hidden),
        args: tc.args,
        expected: tc.expected,
      })),
    );

    const harness = `
import json, time
_ns = {}
_user_code = ${JSON.stringify(code)}
exec(compile(_user_code, "<solution>", "exec"), _ns)
if "${functionName}" not in _ns or not callable(_ns["${functionName}"]):
    raise NameError("Expected function '${functionName}' to be defined.")
_fn = _ns["${functionName}"]
_tests = json.loads(${JSON.stringify(testsJson)})
_results = []
for _tc in _tests:
    _t0 = time.perf_counter()
    try:
        _actual = _fn(*_tc["args"])
        _dt = round((time.perf_counter() - _t0) * 1000, 2)
        _passed = (_actual == _tc["expected"])
        _results.append({
            "testId": _tc["id"],
            "label": _tc["label"],
            "hidden": _tc["hidden"],
            "passed": bool(_passed),
            "inputDisplay": ", ".join(json.dumps(a) for a in _tc["args"]),
            "expectedDisplay": json.dumps(_tc["expected"]),
            "actualDisplay": json.dumps(_actual, default=str),
            "durationMs": _dt,
        })
    except Exception as _exc:
        _dt = round((time.perf_counter() - _t0) * 1000, 2)
        _results.append({
            "testId": _tc["id"],
            "label": _tc["label"],
            "hidden": _tc["hidden"],
            "passed": False,
            "inputDisplay": ", ".join(json.dumps(a) for a in _tc["args"]),
            "expectedDisplay": json.dumps(_tc["expected"]),
            "actualDisplay": "Error",
            "error": type(_exc).__name__ + ": " + str(_exc),
            "durationMs": _dt,
        })
json.dumps(_results)
`;
    const rawJson = String(await py.runPythonAsync(harness));
    const testResults = JSON.parse(rawJson) as TestCaseResult[];
    const passedCount = testResults.filter((t) => t.passed).length;
    const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);

    return {
      ok: true,
      timedOut: false,
      logs: stdoutBuffer.slice(0, 200),
      testResults,
      totalDurationMs: dt,
      passedCount,
      totalCount: testResults.length,
    };
  } catch (err) {
    const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
    return {
      ok: false,
      timedOut: false,
      compileError: err instanceof Error ? err.message : String(err),
      logs: stdoutBuffer.slice(0, 200),
      testResults: [],
      totalDurationMs: dt,
      passedCount: 0,
      totalCount: testCases.length,
    };
  }
}
