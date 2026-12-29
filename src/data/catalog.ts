import { SEED_PROBLEMS as BASE_JS_PROBLEMS } from './problems';
import { EXTRA_JS_PROBLEMS } from './extraJsProblems';
import { PYTHON_PROBLEMS } from './pythonProblems';
import { SQL_PROBLEMS } from './sqlProblems';
import type { Problem } from '../types';

const normalizedBaseJs: Problem[] = BASE_JS_PROBLEMS.map((p) => ({
  ...p,
  language: 'javascript',
}));

export const ALL_SEED_PROBLEMS: Problem[] = [
  ...normalizedBaseJs,
  ...EXTRA_JS_PROBLEMS,
  ...PYTHON_PROBLEMS,
  ...SQL_PROBLEMS,
];
