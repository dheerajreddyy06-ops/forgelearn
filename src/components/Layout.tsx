import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  ClipboardCheck,
  Code2,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Settings,
  Sun,
  Terminal,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Performance', icon: LayoutDashboard, end: true },
  { to: '/tracks', label: 'Tracks', icon: BookOpen },
  { to: '/lessons', label: 'Study Guides', icon: GraduationCap },
  { to: '/practice', label: 'Practice', icon: Code2 },
  { to: '/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/playground', label: 'Polyglot Lab', icon: Terminal },
  { to: '/leaderboard', label: 'Group & Report', icon: Trophy },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC = () => {
  const { state, performance, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
    }`;

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-default)] px-5">
          <NavLink to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <Code2 className="h-4.5 w-4.5" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight">ForgeLearn</span>
              <span className="block text-[11px] font-medium text-[var(--text-muted)]">
                Open Practice Lab
              </span>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[var(--border-default)] p-4">
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
              <span>Weekly Goal</span>
              <span>
                {performance.solvedThisWeek}/{state.settings.weeklyGoal}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((performance.solvedThisWeek / Math.max(1, state.settings.weeklyGoal)) * 100),
                  )}%`,
                }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
              Runs locally in your browser — zero account required.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[var(--border-default)] p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold">{state.settings.studentName}</p>
              <p className="text-xs text-[var(--text-muted)]">{state.settings.cohortLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
              title="Current active day streak"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>{performance.currentStreak}d</span>
            </div>
            <div
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300"
              title="Total XP earned"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{performance.totalXp} XP</span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                state.settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {state.settings.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
