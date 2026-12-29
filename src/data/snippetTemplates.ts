export interface PlaygroundTemplate {
  id: string;
  label: string;
  mode: 'js' | 'web' | 'python' | 'sql';
  description: string;
  code: string;
  html?: string;
  css?: string;
}

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'js-algorithms',
    label: 'Quick JS Scratchpad',
    mode: 'js',
    description: 'Experiment with array transforms, maps, and console output.',
    code: `const scores = [78, 92, 85, 64, 96, 88];

const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
const above85 = scores.filter((s) => s >= 85).sort((a, b) => b - a);

console.log('Average score:', average.toFixed(1));
console.log('Scores >= 85:', above85);
`,
  },
  {
    id: 'js-bfs',
    label: 'Graph BFS Traversal',
    mode: 'js',
    description: 'Breadth-first traversal over an adjacency list.',
    code: `const graph = {
  A: ['B', 'C'],
  B: ['D', 'E'],
  C: ['F'],
  D: [],
  E: ['F'],
  F: [],
};

function bfs(start) {
  const visited = new Set([start]);
  const queue = [start];
  const order = [];

  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);
    for (const next of graph[node] ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return order;
}

console.log('BFS order from A:', bfs('A'));
`,
  },
  {
    id: 'py-starter',
    label: 'Python 3 Quickstart',
    mode: 'python',
    description: 'Comprehensions, dictionaries, and sorting in Pyodide WASM.',
    code: `scores = [78, 92, 85, 64, 96, 88]
avg = sum(scores) / len(scores)
top = sorted([s for s in scores if s >= 85], reverse=True)

print(f"Average: {avg:.1f}")
print("Top scores:", top)
`,
  },
  {
    id: 'sql-starter',
    label: 'SQL Cohort Summary',
    mode: 'sql',
    description: 'Join students and submissions in the seeded SQLite database.',
    code: `SELECT
  s.name,
  s.cohort,
  COUNT(sub.id) AS attempts,
  ROUND(AVG(sub.score), 1) AS avg_score
FROM students s
JOIN submissions sub ON s.id = sub.student_id
GROUP BY s.id, s.name, s.cohort
ORDER BY avg_score DESC;
`,
  },
  {
    id: 'web-card',
    label: 'Interactive Counter Card',
    mode: 'web',
    description: 'Live HTML, CSS, and JavaScript inside an isolated preview frame.',
    html: `<main class="card">
  <span class="badge">Live Web Lab</span>
  <h1>Pomodoro Focus Counter</h1>
  <p class="count" id="count">0</p>
  <div class="actions">
    <button id="dec">−1</button>
    <button id="inc" class="primary">+1 Session</button>
    <button id="reset">Reset</button>
  </div>
</main>`,
    css: `* { box-sizing: border-box; font-family: system-ui, sans-serif; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #eff6ff, #f8fafc);
  color: #0f172a;
}
.card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 28px 32px;
  text-align: center;
  width: min(360px, 90vw);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}
.badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: #dbeafe;
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 600;
}
h1 { font-size: 20px; margin: 14px 0 6px; }
.count { font-size: 56px; font-weight: 800; margin: 10px 0 20px; color: #2563eb; }
.actions { display: flex; gap: 8px; justify-content: center; }
button {
  border: 1px solid #cbd5e1;
  background: white;
  padding: 10px 14px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}
button.primary { background: #2563eb; color: white; border-color: #2563eb; }
button:hover { opacity: 0.92; }`,
    code: `let count = 0;
const display = document.getElementById('count');
const render = () => { display.textContent = String(count); };

document.getElementById('inc').addEventListener('click', () => { count++; render(); });
document.getElementById('dec').addEventListener('click', () => { count = Math.max(0, count - 1); render(); });
document.getElementById('reset').addEventListener('click', () => { count = 0; render(); });`,
  },
];
