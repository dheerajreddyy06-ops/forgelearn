import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import type { ExecutionResult, SqlExpectedResult } from '../types';

export interface TableSchemaInfo {
  name: string;
  columns: Array<{ name: string; type: string; pk: boolean }>;
  rowCount: number;
}

export const PRACTICE_DB_SEED_SQL = `
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  cohort TEXT NOT NULL,
  city TEXT NOT NULL,
  joined_year INTEGER NOT NULL
);

CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  xp_reward INTEGER NOT NULL
);

CREATE TABLE enrollments (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  progress_pct INTEGER NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE submissions (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  score INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  runtime_ms INTEGER NOT NULL,
  submitted_date TEXT NOT NULL
);

INSERT INTO students (id, name, cohort, city, joined_year) VALUES
  (1, 'Aarav Patel', 'Spring', 'Ahmedabad', 2024),
  (2, 'Maya Lin', 'Spring', 'Bengaluru', 2024),
  (3, 'Rohan Verma', 'Summer', 'Pune', 2025),
  (4, 'Priya Nair', 'Spring', 'Kochi', 2024),
  (5, 'Kabir Sharma', 'Autumn', 'Delhi', 2025),
  (6, 'Sneha Reddy', 'Summer', 'Hyderabad', 2025),
  (7, 'Dev Kulkarni', 'Autumn', 'Mumbai', 2026),
  (8, 'Ananya Das', 'Spring', 'Kolkata', 2024);

INSERT INTO courses (id, title, category, difficulty, xp_reward) VALUES
  (101, 'Core Foundations', 'JavaScript', 'Easy', 120),
  (102, 'Arrays & Strings', 'JavaScript', 'Medium', 220),
  (103, 'Algorithmic Thinking', 'DSA', 'Medium', 260),
  (104, 'Data & Objects', 'JavaScript', 'Hard', 340),
  (105, 'Python Core', 'Python', 'Easy', 180),
  (106, 'SQL Essentials', 'Database', 'Medium', 240);

INSERT INTO enrollments (id, student_id, course_id, progress_pct, completed) VALUES
  (1, 1, 101, 100, 1),
  (2, 1, 102, 80, 0),
  (3, 1, 106, 100, 1),
  (4, 2, 101, 100, 1),
  (5, 2, 103, 100, 1),
  (6, 2, 105, 90, 0),
  (7, 3, 101, 60, 0),
  (8, 3, 102, 40, 0),
  (9, 4, 101, 100, 1),
  (10, 4, 103, 75, 0),
  (11, 4, 104, 50, 0),
  (12, 4, 106, 100, 1),
  (13, 5, 105, 100, 1),
  (14, 5, 106, 65, 0),
  (15, 6, 101, 100, 1),
  (16, 6, 102, 100, 1),
  (17, 6, 103, 100, 1),
  (18, 7, 101, 25, 0),
  (19, 8, 101, 100, 1),
  (20, 8, 104, 100, 1),
  (21, 8, 105, 100, 1),
  (22, 8, 106, 100, 1);

INSERT INTO submissions (id, student_id, course_id, score, passed, runtime_ms, submitted_date) VALUES
  (1, 1, 101, 95, 1, 12, '2026-12-10'),
  (2, 1, 102, 68, 0, 19, '2026-12-12'),
  (3, 1, 106, 92, 1, 14, '2026-12-15'),
  (4, 2, 101, 100, 1, 9, '2026-12-11'),
  (5, 2, 103, 88, 1, 21, '2026-12-14'),
  (6, 2, 105, 84, 1, 16, '2026-12-18'),
  (7, 3, 101, 55, 0, 27, '2026-12-13'),
  (8, 3, 102, 72, 1, 18, '2026-12-19'),
  (9, 4, 101, 98, 1, 10, '2026-12-09'),
  (10, 4, 103, 76, 1, 24, '2026-12-16'),
  (11, 4, 106, 96, 1, 11, '2026-12-20'),
  (12, 5, 105, 90, 1, 15, '2026-12-21'),
  (13, 6, 101, 94, 1, 12, '2026-12-12'),
  (14, 6, 102, 91, 1, 13, '2026-12-17'),
  (15, 6, 103, 89, 1, 20, '2026-12-22'),
  (16, 7, 101, 45, 0, 31, '2026-12-23'),
  (17, 8, 101, 100, 1, 8, '2026-12-08'),
  (18, 8, 104, 97, 1, 22, '2026-12-19'),
  (19, 8, 105, 95, 1, 14, '2026-12-24'),
  (20, 8, 106, 99, 1, 10, '2026-12-26');
`;

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

async function getSqlEngine(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => '/sql-wasm-browser.wasm',
    });
  }
  return sqlJsPromise;
}

export async function createSeededDatabase(): Promise<Database> {
  const SQL = await getSqlEngine();
  const db = new SQL.Database();
  db.exec(PRACTICE_DB_SEED_SQL);
  return db;
}

export async function getPracticeSchema(): Promise<TableSchemaInfo[]> {
  const db = await createSeededDatabase();
  try {
    const tablesRes = db.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name;",
    );
    const names = (tablesRes[0]?.values ?? []).map((row) => String(row[0]));
    return names.map((name) => {
      const colsRes = db.exec(`PRAGMA table_info("${name}");`);
      const columns = (colsRes[0]?.values ?? []).map((col) => ({
        name: String(col[1]),
        type: String(col[2]),
        pk: Number(col[5]) === 1,
      }));
      const countRes = db.exec(`SELECT COUNT(*) FROM "${name}";`);
      const rowCount = Number(countRes[0]?.values[0]?.[0] ?? 0);
      return { name, columns, rowCount };
    });
  } finally {
    db.close();
  }
}

function normalizeCell(cell: unknown): string {
  if (cell === null || cell === undefined) return 'NULL';
  if (typeof cell === 'number') {
    return Number.isInteger(cell) ? String(cell) : cell.toFixed(2);
  }
  return String(cell).trim();
}

function rowsMatch(
  actual: Array<Array<unknown>>,
  expected: Array<Array<unknown>>,
  ignoreRowOrder: boolean,
): boolean {
  if (actual.length !== expected.length) return false;
  const normA = actual.map((row) => row.map(normalizeCell));
  const normE = expected.map((row) => row.map(normalizeCell));

  if (ignoreRowOrder) {
    const sortedA = normA.map((r) => JSON.stringify(r)).sort();
    const sortedE = normE.map((r) => JSON.stringify(r)).sort();
    return sortedA.every((item, idx) => item === sortedE[idx]);
  }
  return normA.every(
    (row, idx) => row.length === normE[idx].length && row.every((val, c) => val === normE[idx][c]),
  );
}

export async function runFreeformSql(query: string): Promise<ExecutionResult> {
  const t0 = performance.now();
  let db: Database | null = null;
  try {
    db = await createSeededDatabase();
    const results = db.exec(query);
    const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
    const last = results[results.length - 1];
    return {
      ok: true,
      timedOut: false,
      logs: last
        ? [`Returned ${last.values.length} row(s) across ${last.columns.length} column(s).`]
        : ['Query executed successfully (0 result rows).'],
      testResults: [],
      totalDurationMs: dt,
      passedCount: 0,
      totalCount: 0,
      sqlTable: last
        ? {
            columns: last.columns,
            values: last.values,
          }
        : undefined,
    };
  } catch (err) {
    const dt = Math.max(0, Math.round((performance.now() - t0) * 100) / 100);
    return {
      ok: false,
      timedOut: false,
      runtimeError: err instanceof Error ? err.message : String(err),
      logs: [],
      testResults: [],
      totalDurationMs: dt,
      passedCount: 0,
      totalCount: 0,
    };
  } finally {
    db?.close();
  }
}

export async function runSqlChallenge(
  query: string,
  expected: SqlExpectedResult,
  ignoreRowOrder = false,
): Promise<ExecutionResult> {
  const res = await runFreeformSql(query);
  if (!res.ok) {
    return {
      ...res,
      totalCount: 1,
      passedCount: 0,
    };
  }

  const actualTable = res.sqlTable ?? { columns: [], values: [] };
  const colsMatch =
    actualTable.columns.length === expected.columns.length &&
    actualTable.columns.every(
      (col, idx) => col.toLowerCase() === expected.columns[idx].toLowerCase(),
    );
  const dataMatches = rowsMatch(actualTable.values, expected.values, ignoreRowOrder);
  const passed = colsMatch && dataMatches;

  return {
    ...res,
    passedCount: passed ? 1 : 0,
    totalCount: 1,
    testResults: [
      {
        testId: 'sql_result_check',
        label: passed
          ? 'Query output matches expected result set'
          : !colsMatch
            ? 'Column count or names do not match expected output'
            : 'Rows do not match expected result set',
        hidden: false,
        passed,
        inputDisplay: `Expected columns: (${expected.columns.join(', ')})`,
        expectedDisplay: `${expected.values.length} row(s)`,
        actualDisplay: `${actualTable.values.length} row(s), columns: (${actualTable.columns.join(', ')})`,
        durationMs: res.totalDurationMs,
      },
    ],
  };
}
