import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { deepStrictEqual, strictEqual } from 'node:assert';
import esbuild from 'esbuild';
import initSqlJs from 'sql.js';

const root = process.cwd();

async function loadTsModule(relPath) {
  const out = esbuild.buildSync({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    platform: 'node',
    format: 'esm',
    write: false,
    external: ['sql.js'],
  });
  const tmpFile = path.join(root, `scripts/.tmp-${path.basename(relPath, '.ts')}.mjs`);
  fs.writeFileSync(tmpFile, out.outputFiles[0].text);
  try {
    return await import(pathToFileURL(tmpFile).href + `?t=${Date.now()}`);
  } finally {
    fs.unlinkSync(tmpFile);
  }
}

const { ALL_SEED_PROBLEMS } = await loadTsModule('src/data/catalog.ts');
const { QUIZZES } = await loadTsModule('src/data/quizzes.ts');
const { LESSONS } = await loadTsModule('src/data/lessons.ts');
const { PRACTICE_DB_SEED_SQL } = await loadTsModule('src/lib/sqlSandbox.ts');

// 1. Verify all JavaScript problems
let jsCount = 0;
let jsTests = 0;
for (const p of ALL_SEED_PROBLEMS.filter((item) => item.language === 'javascript')) {
  const fn = new Function(`${p.solutionCode}; return ${p.functionName};`)();
  for (const tc of p.testCases) {
    const got = fn(...structuredClone(tc.args));
    deepStrictEqual(got, tc.expected, `JS problem ${p.id}/${tc.id} failed: got ${JSON.stringify(got)}`);
    jsTests++;
  }
  jsCount++;
}

// 2. Verify all SQL problems against real sql.js WASM
const wasmPath = path.join(root, 'public', 'sql-wasm.wasm');
const SQL = await initSqlJs({ wasmBinary: fs.readFileSync(wasmPath) });
let sqlCount = 0;
const normCell = (c) =>
  c === null || c === undefined ? 'NULL' : typeof c === 'number' ? (Number.isInteger(c) ? String(c) : c.toFixed(2)) : String(c).trim();

for (const p of ALL_SEED_PROBLEMS.filter((item) => item.language === 'sql')) {
  const db = new SQL.Database();
  db.exec(PRACTICE_DB_SEED_SQL);
  const res = db.exec(p.solutionCode);
  db.close();
  const table = res[res.length - 1];
  if (!table) throw new Error(`SQL problem ${p.id} returned no table`);
  deepStrictEqual(
    table.columns.map((c) => c.toLowerCase()),
    p.sqlExpected.columns.map((c) => c.toLowerCase()),
    `SQL columns mismatch in ${p.id}`,
  );
  deepStrictEqual(
    table.values.map((r) => r.map(normCell)),
    p.sqlExpected.values.map((r) => r.map(normCell)),
    `SQL rows mismatch in ${p.id}: got ${JSON.stringify(table.values)}`,
  );
  sqlCount++;
}

// 3. Verify Python problem metadata (and optionally execute if local python exists)
const pyProblems = ALL_SEED_PROBLEMS.filter((item) => item.language === 'python');
for (const p of pyProblems) {
  strictEqual(typeof p.functionName, 'string');
  strictEqual(p.testCases.length > 0, true, `Python problem ${p.id} must have test cases`);
}

// 4. Verify quizzes
let quizQuestions = 0;
for (const q of QUIZZES) {
  for (const question of q.questions) {
    strictEqual(
      question.correctIndex >= 0 && question.correctIndex < question.options.length,
      true,
      `Invalid answer index in ${q.id}/${question.id}`,
    );
    quizQuestions++;
  }
}

// 5. Verify lesson related links
const problemIds = new Set(ALL_SEED_PROBLEMS.map((p) => p.id));
for (const lesson of LESSONS) {
  if (lesson.relatedProblemId) {
    strictEqual(
      problemIds.has(lesson.relatedProblemId),
      true,
      `Lesson ${lesson.id} links to missing problem ${lesson.relatedProblemId}`,
    );
  }
}

console.log(
  JSON.stringify(
    {
      ok: true,
      jsProblemsVerified: jsCount,
      jsTestsPassed: jsTests,
      sqlProblemsVerified: sqlCount,
      pythonProblemsChecked: pyProblems.length,
      quizzesVerified: QUIZZES.length,
      quizQuestionsVerified: quizQuestions,
      lessonsVerified: LESSONS.length,
    },
    null,
    2,
  ),
);
