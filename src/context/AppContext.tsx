import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ALL_SEED_PROBLEMS } from '../data/catalog';
import { computePerformance } from '../lib/performance';
import {
  createDemoState,
  createInitialState,
  createSamplePeers,
  isValidCustomProblem,
  loadState,
  saveState,
  toDateKey,
} from '../lib/storage';
import type {
  AppSettings,
  AppState,
  ExecutionResult,
  PeerSnapshot,
  PerformanceBreakdown,
  Problem,
  QuizAttempt,
  SavedSnippet,
  Submission,
  SubmissionStatus,
} from '../types';

interface AppContextValue {
  state: AppState;
  problems: Problem[];
  performance: PerformanceBreakdown;
  saveDraft: (problemId: string, code: string) => void;
  recordExecution: (
    problem: Problem,
    code: string,
    mode: 'sample' | 'submit',
    result: ExecutionResult,
  ) => Submission;
  toggleLessonComplete: (lessonId: string) => void;
  recordQuizAttempt: (attempt: QuizAttempt) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  addCustomProblem: (problem: Problem) => void;
  deleteCustomProblem: (problemId: string) => void;
  saveSnippet: (snippet: SavedSnippet) => void;
  deleteSnippet: (snippetId: string) => void;
  addPeerFromBackup: (rawJson: string) => { ok: boolean; error?: string; peer?: PeerSnapshot };
  removePeer: (peerId: string) => void;
  loadSamplePeers: () => void;
  exportStateJson: () => string;
  importStateJson: (raw: string) => { ok: boolean; error?: string };
  loadDemoData: () => void;
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const problems = useMemo(
    () => [...ALL_SEED_PROBLEMS, ...state.customProblems],
    [state.customProblems],
  );

  const performance = useMemo(
    () => computePerformance(state, problems),
    [state, problems],
  );

  const saveDraft = (problemId: string, code: string) => {
    setState((prev) => ({
      ...prev,
      drafts: { ...prev.drafts, [problemId]: code },
    }));
  };

  const recordExecution = (
    problem: Problem,
    code: string,
    mode: 'sample' | 'submit',
    result: ExecutionResult,
  ): Submission => {
    let status: SubmissionStatus = 'Accepted';
    if (result.timedOut) status = 'Timeout';
    else if (!result.ok || result.compileError || result.runtimeError) status = 'Error';
    else if (result.passedCount < result.totalCount) status = 'Wrong Answer';

    const submission: Submission = {
      id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      problemId: problem.id,
      problemTitle: problem.title,
      language: problem.language,
      difficulty: problem.difficulty,
      status,
      passedCount: result.passedCount,
      totalCount: result.totalCount,
      durationMs: result.totalDurationMs,
      xpEarned: mode === 'submit' && status === 'Accepted' ? problem.xp : 0,
      code,
      timestamp: new Date().toISOString(),
      mode,
    };

    setState((prev) => {
      const todayKey = toDateKey();
      const solved = new Set(prev.solvedProblemIds);
      const attempted = new Set(prev.attemptedProblemIds);
      attempted.add(problem.id);
      if (mode === 'submit' && status === 'Accepted') {
        solved.add(problem.id);
      }
      return {
        ...prev,
        solvedProblemIds: Array.from(solved),
        attemptedProblemIds: Array.from(attempted),
        submissions: [submission, ...prev.submissions].slice(0, 250),
        activityByDate: {
          ...prev.activityByDate,
          [todayKey]: (prev.activityByDate[todayKey] ?? 0) + 1,
        },
      };
    });

    return submission;
  };

  const toggleLessonComplete = (lessonId: string) => {
    setState((prev) => {
      const todayKey = toDateKey();
      const has = prev.completedLessonIds.includes(lessonId);
      const completedLessonIds = has
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      return {
        ...prev,
        completedLessonIds,
        activityByDate: has
          ? prev.activityByDate
          : {
              ...prev.activityByDate,
              [todayKey]: (prev.activityByDate[todayKey] ?? 0) + 1,
            },
      };
    });
  };

  const recordQuizAttempt = (attempt: QuizAttempt) => {
    setState((prev) => {
      const todayKey = toDateKey();
      return {
        ...prev,
        quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 100),
        activityByDate: {
          ...prev.activityByDate,
          [todayKey]: (prev.activityByDate[todayKey] ?? 0) + 1,
        },
      };
    });
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const addCustomProblem = (problem: Problem) => {
    setState((prev) => ({
      ...prev,
      customProblems: [problem, ...prev.customProblems],
    }));
  };

  const deleteCustomProblem = (problemId: string) => {
    setState((prev) => ({
      ...prev,
      customProblems: prev.customProblems.filter((p) => p.id !== problemId),
      solvedProblemIds: prev.solvedProblemIds.filter((id) => id !== problemId),
      attemptedProblemIds: prev.attemptedProblemIds.filter((id) => id !== problemId),
    }));
  };

  const saveSnippet = (snippet: SavedSnippet) => {
    setState((prev) => {
      const exists = prev.snippets.some((s) => s.id === snippet.id);
      const snippets = exists
        ? prev.snippets.map((s) => (s.id === snippet.id ? snippet : s))
        : [snippet, ...prev.snippets];
      return { ...prev, snippets };
    });
  };

  const deleteSnippet = (snippetId: string) => {
    setState((prev) => ({
      ...prev,
      snippets: prev.snippets.filter((s) => s.id !== snippetId),
    }));
  };

  const addPeerFromBackup = (
    rawJson: string,
  ): { ok: boolean; error?: string; peer?: PeerSnapshot } => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'File must be a valid ForgeLearn JSON backup.' };
      }
      const peerState: AppState = {
        ...createInitialState(),
        settings: {
          studentName: parsed.settings?.studentName?.trim() || 'Classmate',
          cohortLabel: parsed.settings?.cohortLabel?.trim() || 'Study Group',
          weeklyGoal: parsed.settings?.weeklyGoal ?? 4,
          theme: 'light',
        },
        solvedProblemIds: Array.isArray(parsed.solvedProblemIds) ? parsed.solvedProblemIds : [],
        completedLessonIds: Array.isArray(parsed.completedLessonIds)
          ? parsed.completedLessonIds
          : [],
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
        quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
        activityByDate:
          parsed.activityByDate && typeof parsed.activityByDate === 'object'
            ? parsed.activityByDate
            : {},
      };
      const perf = computePerformance(peerState, ALL_SEED_PROBLEMS);
      const peer: PeerSnapshot = {
        id: `peer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: peerState.settings.studentName,
        cohort: peerState.settings.cohortLabel,
        overallScore: perf.overallScore,
        solvedCount: perf.solvedCount,
        totalXp: perf.totalXp,
        acceptanceRate: perf.acceptanceRate,
        currentStreak: perf.currentStreak,
        completedLessons: perf.completedLessonsCount,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        peers: [peer, ...prev.peers.filter((p) => p.name !== peer.name)],
      }));
      return { ok: true, peer };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup file.' };
    }
  };

  const removePeer = (peerId: string) => {
    setState((prev) => ({
      ...prev,
      peers: prev.peers.filter((p) => p.id !== peerId),
    }));
  };

  const loadSamplePeers = () => {
    setState((prev) => ({
      ...prev,
      peers: [...prev.peers.filter((p) => !p.isSample), ...createSamplePeers()],
    }));
  };

  const exportStateJson = () => JSON.stringify(state, null, 2);

  const importStateJson = (raw: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'File must contain a valid JSON object.' };
      }
      setState((prev) => ({
        ...prev,
        settings: parsed.settings ? { ...prev.settings, ...parsed.settings } : prev.settings,
        solvedProblemIds: Array.isArray(parsed.solvedProblemIds)
          ? parsed.solvedProblemIds.filter((x): x is string => typeof x === 'string')
          : prev.solvedProblemIds,
        attemptedProblemIds: Array.isArray(parsed.attemptedProblemIds)
          ? parsed.attemptedProblemIds.filter((x): x is string => typeof x === 'string')
          : prev.attemptedProblemIds,
        completedLessonIds: Array.isArray(parsed.completedLessonIds)
          ? parsed.completedLessonIds.filter((x): x is string => typeof x === 'string')
          : prev.completedLessonIds,
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : prev.submissions,
        quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : prev.quizAttempts,
        customProblems: Array.isArray(parsed.customProblems)
          ? parsed.customProblems.filter(isValidCustomProblem)
          : prev.customProblems,
        snippets: Array.isArray(parsed.snippets) ? parsed.snippets : prev.snippets,
        peers: Array.isArray(parsed.peers) ? parsed.peers : prev.peers,
        activityByDate:
          parsed.activityByDate && typeof parsed.activityByDate === 'object'
            ? parsed.activityByDate
            : prev.activityByDate,
        drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : prev.drafts,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON syntax.' };
    }
  };

  const loadDemoData = () => {
    setState((prev) => createDemoState(prev));
  };

  const resetAllProgress = () => {
    setState((prev) => {
      const clean = createInitialState();
      return {
        ...clean,
        settings: prev.settings,
        customProblems: prev.customProblems,
      };
    });
  };

  const value: AppContextValue = {
    state,
    problems,
    performance,
    saveDraft,
    recordExecution,
    toggleLessonComplete,
    recordQuizAttempt,
    updateSettings,
    toggleTheme,
    addCustomProblem,
    deleteCustomProblem,
    saveSnippet,
    deleteSnippet,
    addPeerFromBackup,
    removePeer,
    loadSamplePeers,
    exportStateJson,
    importStateJson,
    loadDemoData,
    resetAllProgress,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
