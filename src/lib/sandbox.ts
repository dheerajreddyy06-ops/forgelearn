import type { ExecutionResult, TestCase, TestCaseResult } from '../types';

const SANDBOX_CHANNEL = 'forgelearn_sandbox_v1';
const DEFAULT_TIMEOUT_MS = 2500;

interface SandboxPayload {
  channel: string;
  requestId: string;
  ok: boolean;
  compileError?: string;
  runtimeError?: string;
  logs: string[];
  testResults: TestCaseResult[];
  totalDurationMs: number;
}

/**
 * Builds an isolated HTML document executed inside `<iframe sandbox="allow-scripts">`
 * (opaque null origin — NO access to parent DOM, cookies, or localStorage).
 */
function buildRunnerSrcDoc(): string {
  return `<!doctype html>
<html>
<head><meta charset="utf-8" /></head>
<body>
<script>
(function () {
  const CHANNEL = ${JSON.stringify(SANDBOX_CHANNEL)};

  function safeFormat(value, depth) {
    if (depth === undefined) depth = 0;
    if (depth > 4) return '[MaxDepth]';
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'string') return JSON.stringify(value);
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (typeof value === 'function') return '[Function ' + (value.name || 'anonymous') + ']';
    if (value instanceof Error) return value.name + ': ' + value.message;
    try {
      return JSON.stringify(value);
    } catch (_) {
      return Object.prototype.toString.call(value);
    }
  }

  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== typeof b || a === null || b === null) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (typeof a === 'object') {
      const aKeys = Object.keys(a).sort();
      const bKeys = Object.keys(b).sort();
      if (aKeys.length !== bKeys.length) return false;
      for (let i = 0; i < aKeys.length; i++) {
        if (aKeys[i] !== bKeys[i]) return false;
        if (!deepEqual(a[aKeys[i]], b[bKeys[i]])) return false;
      }
      return true;
    }
    return false;
  }

  function cloneValue(val) {
    try {
      return structuredClone(val);
    } catch (_) {
      return JSON.parse(JSON.stringify(val));
    }
  }

  window.addEventListener('message', function (event) {
    const data = event.data;
    if (!data || data.channel !== CHANNEL || !data.requestId) return;

    const requestId = data.requestId;
    const logs = [];
    const customConsole = {
      log: function () { logs.push(Array.prototype.map.call(arguments, (v) => typeof v === 'string' ? v : safeFormat(v)).join(' ')); },
      info: function () { logs.push('[info] ' + Array.prototype.map.call(arguments, (v) => typeof v === 'string' ? v : safeFormat(v)).join(' ')); },
      warn: function () { logs.push('[warn] ' + Array.prototype.map.call(arguments, (v) => typeof v === 'string' ? v : safeFormat(v)).join(' ')); },
      error: function () { logs.push('[error] ' + Array.prototype.map.call(arguments, (v) => typeof v === 'string' ? v : safeFormat(v)).join(' ')); },
    };

    const startAll = performance.now();

    if (data.mode === 'freeform') {
      try {
        const fn = new Function('console', '"use strict";\\n' + data.code);
        fn(customConsole);
        parent.postMessage({
          channel: CHANNEL,
          requestId,
          ok: true,
          logs: logs.slice(0, 200),
          testResults: [],
          totalDurationMs: Math.max(0, Math.round((performance.now() - startAll) * 100) / 100),
        }, '*');
      } catch (err) {
        parent.postMessage({
          channel: CHANNEL,
          requestId,
          ok: false,
          runtimeError: err instanceof Error ? (err.name + ': ' + err.message) : String(err),
          logs: logs.slice(0, 200),
          testResults: [],
          totalDurationMs: Math.max(0, Math.round((performance.now() - startAll) * 100) / 100),
        }, '*');
      }
      return;
    }

    // Problem test-suite mode
    let targetFn;
    try {
      const factory = new Function(
        'console',
        '"use strict";\\n' + data.code + '\\n;return (typeof ' + data.functionName + ' === "function" ? ' + data.functionName + ' : undefined);'
      );
      targetFn = factory(customConsole);
    } catch (err) {
      parent.postMessage({
        channel: CHANNEL,
        requestId,
        ok: false,
        compileError: err instanceof Error ? (err.name + ': ' + err.message) : String(err),
        logs: logs.slice(0, 200),
        testResults: [],
        totalDurationMs: Math.max(0, Math.round((performance.now() - startAll) * 100) / 100),
      }, '*');
      return;
    }

    if (typeof targetFn !== 'function') {
      parent.postMessage({
        channel: CHANNEL,
        requestId,
        ok: false,
        compileError: 'Expected function "' + data.functionName + '" to be defined.',
        logs: logs.slice(0, 200),
        testResults: [],
        totalDurationMs: Math.max(0, Math.round((performance.now() - startAll) * 100) / 100),
      }, '*');
      return;
    }

    const testResults = [];
    for (let i = 0; i < data.testCases.length; i++) {
      const tc = data.testCases[i];
      const argsClone = cloneValue(tc.args);
      const t0 = performance.now();
      try {
        const actual = targetFn.apply(null, argsClone);
        const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
        const passed = deepEqual(actual, tc.expected);
        testResults.push({
          testId: tc.id,
          label: tc.label || ('Test ' + (i + 1)),
          hidden: Boolean(tc.hidden),
          passed,
          inputDisplay: tc.args.map((a) => safeFormat(a)).join(', '),
          expectedDisplay: safeFormat(tc.expected),
          actualDisplay: safeFormat(actual),
          durationMs: dt,
        });
      } catch (err) {
        const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
        testResults.push({
          testId: tc.id,
          label: tc.label || ('Test ' + (i + 1)),
          hidden: Boolean(tc.hidden),
          passed: false,
          inputDisplay: tc.args.map((a) => safeFormat(a)).join(', '),
          expectedDisplay: safeFormat(tc.expected),
          actualDisplay: 'Error',
          error: err instanceof Error ? (err.name + ': ' + err.message) : String(err),
          durationMs: dt,
        });
      }
    }

    parent.postMessage({
      channel: CHANNEL,
      requestId,
      ok: true,
      logs: logs.slice(0, 200),
      testResults,
      totalDurationMs: Math.max(0, Math.round((performance.now() - startAll) * 100) / 100),
    }, '*');
  });
})();
</script>
</body>
</html>`;
}

function executeInSandboxIframe(
  message: Record<string, unknown>,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<ExecutionResult> {
  return new Promise((resolve) => {
    const requestId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.display = 'none';

    let settled = false;

    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener('message', handleMessage);
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    };

    const handleMessage = (event: MessageEvent) => {
      const payload = event.data as SandboxPayload | undefined;
      if (
        !payload ||
        event.source !== iframe.contentWindow ||
        payload.channel !== SANDBOX_CHANNEL ||
        payload.requestId !== requestId
      ) {
        return;
      }
      if (settled) return;
      settled = true;
      cleanup();

      const testResults = Array.isArray(payload.testResults) ? payload.testResults : [];
      const passedCount = testResults.filter((t) => t.passed).length;

      resolve({
        ok: Boolean(payload.ok),
        timedOut: false,
        compileError: payload.compileError,
        runtimeError: payload.runtimeError,
        logs: Array.isArray(payload.logs) ? payload.logs : [],
        testResults,
        totalDurationMs: payload.totalDurationMs ?? 0,
        passedCount,
        totalCount: testResults.length,
      });
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        timedOut: true,
        runtimeError: `Execution exceeded the ${timeoutMs}ms limit (possible infinite loop).`,
        logs: [],
        testResults: [],
        totalDurationMs: timeoutMs,
        passedCount: 0,
        totalCount: Array.isArray(message.testCases) ? message.testCases.length : 0,
      });
    }, timeoutMs);

    window.addEventListener('message', handleMessage);

    iframe.addEventListener('load', () => {
      if (!settled && iframe.contentWindow) {
        iframe.contentWindow.postMessage(
          { ...message, channel: SANDBOX_CHANNEL, requestId },
          '*',
        );
      }
    });

    iframe.srcdoc = buildRunnerSrcDoc();
    document.body.appendChild(iframe);
  });
}

export function runProblemTests(
  code: string,
  functionName: string,
  testCases: TestCase[],
): Promise<ExecutionResult> {
  // Validate functionName is a safe JS identifier
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(functionName)) {
    return Promise.resolve({
      ok: false,
      timedOut: false,
      compileError: `Invalid function name: "${functionName}".`,
      logs: [],
      testResults: [],
      totalDurationMs: 0,
      passedCount: 0,
      totalCount: testCases.length,
    });
  }
  return executeInSandboxIframe({
    mode: 'problem',
    code,
    functionName,
    testCases,
  });
}

export function runFreeformJs(code: string): Promise<ExecutionResult> {
  return executeInSandboxIframe({
    mode: 'freeform',
    code,
  });
}

export function buildWebPreviewDoc(html: string, css: string, js: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>${css}</style>
</head>
<body>
${html}
<script>
try {
${js}
} catch (err) {
  const banner = document.createElement('pre');
  banner.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;padding:10px 12px;border-radius:8px;font:12px/1.4 monospace;margin:0;white-space:pre-wrap;';
  banner.textContent = err instanceof Error ? err.name + ': ' + err.message : String(err);
  document.body.appendChild(banner);
}
</script>
</body>
</html>`;
}
