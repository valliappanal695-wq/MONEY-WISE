import React, { useState } from "react";
import {
  LayoutDashboard,
  Wallet,
  BookOpen,
  HelpCircle,
  MessageSquare,
  Award,
  Presentation,
  Settings2,
  Menu,
  X,
} from "lucide-react";
import type { AppView, UserProfile } from "../types/moneywise";
import { formatMoney, getFrequencyLabel } from "../utils/currency";
import { getLevelInfo } from "../data/quizAndGuides";

interface AppShellProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  profile: UserProfile;
  points: number;
  completedStoryCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "budget", label: "Budget Manager", icon: Wallet },
  { id: "stories", label: "Financial Stories", icon: BookOpen },
  { id: "quiz", label: "Knowledge Quiz", icon: HelpCircle },
  { id: "assistant", label: "AI Learning Tutor", icon: MessageSquare },
  { id: "badges", label: "Badges & Progress", icon: Award },
  { id: "overview", label: "Judges Overview", icon: Presentation },
];

const VIEW_LABELS: Record<AppView, string> = {
  onboarding: "Personal Setup",
  dashboard: "Dashboard",
  budget: "Budget Manager",
  stories: "Financial Stories",
  quiz: "Knowledge Quiz",
  assistant: "AI Learning Tutor",
  badges: "Badges & Progress",
  overview: "Judges Overview",
};

export function AppShell({
  currentView,
  onNavigate,
  profile,
  points,
  completedStoryCount,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const levelInfo = getLevelInfo(points);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#07111F] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[252px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/90 bg-[#0A1525]">
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800/80">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-[#07111F] font-display font-extrabold text-sm shrink-0">
            M
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            MoneyWise
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-300 hover:bg-[#112138] hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-emerald-400" : "text-slate-400"}`} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
                {item.id === "stories" ? (
                  <span className="ml-auto font-mono text-[11px] text-slate-400 tabular-nums">
                    {completedStoryCount}/4
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Compact learner progress summary at bottom of sidebar */}
        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white truncate">
                {profile.displayName || "Learner"}
              </span>
              <span className="font-mono text-emerald-400 tabular-nums">{points} pts</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Level {levelInfo.level} · {levelInfo.title}
            </p>
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(4, Math.round(levelInfo.progressPct))}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNav("onboarding")}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-[#0E1B2E] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-[#15253D] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Edit Setup</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#0A1525] border-r border-slate-800 flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-[#07111F] font-display font-extrabold text-sm">
                  M
                </span>
                <span className="font-display text-lg font-bold text-white">MoneyWise</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "text-slate-300 hover:bg-[#112138] hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-slate-800 p-4">
              <button
                type="button"
                onClick={() => handleNav("onboarding")}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0E1B2E] px-3 py-2.5 text-xs font-semibold text-slate-100 cursor-pointer"
              >
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                <span>Edit Personal Setup</span>
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[252px]">
        {/* Crisp single-row top header */}
        <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#07111F]/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden cursor-pointer shrink-0"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="hidden sm:inline text-slate-400 whitespace-nowrap shrink-0">MoneyWise</span>
                <span className="hidden sm:inline text-slate-600" aria-hidden="true">/</span>
                <h1 className="font-display font-semibold text-white truncate">
                  {VIEW_LABELS[currentView]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="hidden md:inline text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
                {formatMoney(profile.incomeAmount, profile.currency)} · {getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays)}
              </span>
              <button
                type="button"
                onClick={() => handleNav(currentView === "stories" ? "budget" : "stories")}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-[#07111F] hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentView === "stories" ? "Open Budget" : "Play Stories"}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-800/70 px-4 py-5 sm:px-6 lg:px-8 mt-auto">
          <div className="max-w-[1280px] mx-auto flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
            <p>
              MoneyWise · Educational simulation only. Never enter real bank details, passwords, OTPs, PINs, or payment information.
            </p>
            <button
              type="button"
              onClick={() => handleNav("overview")}
              className="text-slate-400 hover:text-emerald-400 transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
            >
              View Evaluation Criteria
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
