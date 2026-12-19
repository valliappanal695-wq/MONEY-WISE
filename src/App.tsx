/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from "react";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import { Award, X } from "lucide-react";
import type {
  AppView,
  ExpenseItem,
  LanguageMode,
  PersistedState,
  QuizAttemptRecord,
  StoryCompletionRecord,
  StoryId,
  UserProfile,
} from "./types/moneywise";
import { BADGES } from "./data/quizAndGuides";
import { computeBudgetMetrics, createStarterExpenses } from "./utils/currency";
import {
  DEFAULT_STATE,
  clearPersistedState,
  loadPersistedState,
  savePersistedState,
} from "./utils/storage";
import { AppShell } from "./components/AppShell";
import { OnboardingView } from "./components/OnboardingView";
import { DashboardView } from "./components/DashboardView";
import { BudgetView } from "./components/BudgetView";
import { StoriesView } from "./components/StoriesView";
import { QuizView } from "./components/QuizView";
import { AssistantView } from "./components/AssistantView";
import { BadgesView } from "./components/BadgesView";
import { OverviewView } from "./components/OverviewView";

function applyBadgeUnlocks(
  state: PersistedState
): { nextState: PersistedState; newlyUnlocked: string[] } {
  const computed = computeBudgetMetrics(state.profile, state.expenses);
  const existing = new Set(state.gamification.unlockedBadges);
  const newlyUnlocked: string[] = [];
  let bonusPoints = 0;

  for (const badge of BADGES) {
    if (!existing.has(badge.id) && badge.isUnlocked(state, computed)) {
      existing.add(badge.id);
      newlyUnlocked.push(badge.title);
      bonusPoints += badge.pointsBonus;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextState: state, newlyUnlocked: [] };
  }

  return {
    nextState: {
      ...state,
      gamification: {
        ...state.gamification,
        points: state.gamification.points + bonusPoints,
        unlockedBadges: Array.from(existing),
      },
    },
    newlyUnlocked,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [view, setView] = useState<AppView>(() => {
    const initial = loadPersistedState();
    return initial.profile.setupCompleted ? "dashboard" : "onboarding";
  });
  const [activeStoryId, setActiveStoryId] = useState<StoryId | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  const metrics = useMemo(
    () => computeBudgetMetrics(state.profile, state.expenses),
    [state.profile, state.expenses]
  );

  // Persist to localStorage whenever state updates
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Auto-dismiss badge toast after 4.5 seconds
  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  const updateStateWithBadges = (updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const updated = updater(prev);
      const { nextState, newlyUnlocked } = applyBadgeUnlocks(updated);
      if (newlyUnlocked.length > 0) {
        setToastText(`Badge unlocked: ${newlyUnlocked.join(", ")}`);
      }
      return nextState;
    });
  };

  const handleOnboardingComplete = (profile: UserProfile, seedStarterExpenses: boolean) => {
    updateStateWithBadges((prev) => ({
      ...prev,
      profile,
      expenses: seedStarterExpenses ? createStarterExpenses(profile.incomeAmount) : prev.expenses,
      gamification: {
        ...prev.gamification,
        usedTamilOrBilingual:
          prev.gamification.usedTamilOrBilingual || profile.preferredLanguage !== "en",
      },
    }));
    setView("dashboard");
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    updateStateWithBadges((prev) => {
      const nextProfile = { ...prev.profile, ...patch };
      const computed = computeBudgetMetrics(nextProfile, prev.expenses);
      return {
        ...prev,
        profile: nextProfile,
        gamification: {
          ...prev.gamification,
          budgetBalancedOnce:
            prev.gamification.budgetBalancedOnce ||
            (nextProfile.incomeAmount > 0 && !computed.isOverBudget && computed.totalExpenses > 0),
          usedTamilOrBilingual:
            prev.gamification.usedTamilOrBilingual ||
            (patch.preferredLanguage !== undefined && patch.preferredLanguage !== "en"),
        },
      };
    });
  };

  const handleAddExpense = (item: Omit<ExpenseItem, "id">) => {
    const newItem: ExpenseItem = {
      ...item,
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    updateStateWithBadges((prev) => {
      const nextExpenses = [...prev.expenses, newItem];
      const computed = computeBudgetMetrics(prev.profile, nextExpenses);
      return {
        ...prev,
        expenses: nextExpenses,
        gamification: {
          ...prev.gamification,
          budgetBalancedOnce:
            prev.gamification.budgetBalancedOnce ||
            (prev.profile.incomeAmount > 0 && !computed.isOverBudget && computed.totalExpenses > 0),
        },
      };
    });
  };

  const handleUpdateExpense = (id: string, patch: Partial<Omit<ExpenseItem, "id">>) => {
    updateStateWithBadges((prev) => {
      const nextExpenses = prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e));
      const computed = computeBudgetMetrics(prev.profile, nextExpenses);
      return {
        ...prev,
        expenses: nextExpenses,
        gamification: {
          ...prev.gamification,
          budgetBalancedOnce:
            prev.gamification.budgetBalancedOnce ||
            (prev.profile.incomeAmount > 0 && !computed.isOverBudget && computed.totalExpenses > 0),
        },
      };
    });
  };

  const handleDeleteExpense = (id: string) => {
    updateStateWithBadges((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const handleReplaceExpenses = (items: ExpenseItem[]) => {
    updateStateWithBadges((prev) => ({
      ...prev,
      expenses: items,
    }));
  };

  const handleCompleteStory = (record: StoryCompletionRecord) => {
    updateStateWithBadges((prev) => {
      const previousRecord = prev.gamification.completedStories[record.storyId];
      // Award full points first time, or improvement delta / small replay reward
      const pointsToAdd = previousRecord
        ? Math.max(20, record.pointsEarned - previousRecord.pointsEarned)
        : record.pointsEarned;
      const keepBest =
        !previousRecord || record.pointsEarned >= previousRecord.pointsEarned
          ? record
          : previousRecord;

      return {
        ...prev,
        gamification: {
          ...prev.gamification,
          points: prev.gamification.points + pointsToAdd,
          completedStories: {
            ...prev.gamification.completedStories,
            [record.storyId]: keepBest,
          },
        },
      };
    });
  };

  const handleRecordQuiz = (attempt: QuizAttemptRecord) => {
    updateStateWithBadges((prev) => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        points: prev.gamification.points + attempt.pointsEarned,
        quizAttempts: [...prev.gamification.quizAttempts, attempt],
      },
    }));
  };

  const handleLanguageUsed = (lang: LanguageMode) => {
    if (lang === "en") return;
    updateStateWithBadges((prev) => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        usedTamilOrBilingual: true,
      },
    }));
  };

  const handleQuestionAsked = () => {
    setState((prev) => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        aiQuestionsAsked: prev.gamification.aiQuestionsAsked + 1,
      },
    }));
  };

  const handleResetAll = () => {
    clearPersistedState();
    setState(DEFAULT_STATE);
    setActiveStoryId(null);
    setView("onboarding");
  };

  const handleNavigate = (nextView: AppView) => {
    if (nextView !== "stories") {
      setActiveStoryId(null);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartStory = (storyId: StoryId) => {
    setActiveStoryId(storyId);
    setView("stories");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dedicated full-screen onboarding view
  if (view === "onboarding") {
    return (
      <MotionConfig reducedMotion="user">
        <OnboardingView
          initialProfile={state.profile}
          isEditingExisting={state.profile.setupCompleted}
          onComplete={handleOnboardingComplete}
          onCancelEdit={() => setView("dashboard")}
          onJumpToOverview={() => setView("overview")}
        />
      </MotionConfig>
    );
  }

  // Allow viewing Judges Overview even before onboarding if clicked from welcome page
  if (!state.profile.setupCompleted && view === "overview") {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#07111F] text-slate-100">
          <header className="border-b border-slate-800/80 bg-[#07111F]">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-[#07111F] font-display font-extrabold text-sm">
                  M
                </span>
                <span className="font-display text-lg font-bold text-white">MoneyWise</span>
              </div>
              <button
                type="button"
                onClick={() => setView("onboarding")}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-[#07111F] hover:bg-emerald-400 cursor-pointer whitespace-nowrap"
              >
                Back to Setup
              </button>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-6 py-10">
            <OverviewView
              onNavigate={(target) => {
                if (target === "dashboard" || target === "stories") {
                  handleOnboardingComplete(
                    {
                      ...state.profile,
                      setupCompleted: true,
                    },
                    true
                  );
                  setView(target);
                } else {
                  setView(target);
                }
              }}
            />
          </main>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        currentView={view}
        onNavigate={handleNavigate}
        profile={state.profile}
        points={state.gamification.points}
        completedStoryCount={Object.keys(state.gamification.completedStories).length}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={view === "stories" ? `stories-${activeStoryId || "hub"}` : view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === "dashboard" ? (
              <DashboardView
                profile={state.profile}
                expenses={state.expenses}
                metrics={metrics}
                gamification={state.gamification}
                onNavigate={handleNavigate}
                onStartStory={handleStartStory}
              />
            ) : null}

            {view === "budget" ? (
              <BudgetView
                profile={state.profile}
                expenses={state.expenses}
                metrics={metrics}
                onUpdateProfile={handleUpdateProfile}
                onAddExpense={handleAddExpense}
                onUpdateExpense={handleUpdateExpense}
                onDeleteExpense={handleDeleteExpense}
                onReplaceExpenses={handleReplaceExpenses}
              />
            ) : null}

            {view === "stories" ? (
              <StoriesView
                profile={state.profile}
                metrics={metrics}
                gamification={state.gamification}
                activeStoryId={activeStoryId}
                onSelectStory={setActiveStoryId}
                onCompleteStory={handleCompleteStory}
                onLanguageUsed={handleLanguageUsed}
              />
            ) : null}

            {view === "quiz" ? (
              <QuizView
                defaultDifficulty={state.profile.difficulty}
                defaultLanguage={state.profile.preferredLanguage}
                gamification={state.gamification}
                onRecordAttempt={handleRecordQuiz}
                onLanguageUsed={handleLanguageUsed}
              />
            ) : null}

            {view === "assistant" ? (
              <AssistantView
                profile={state.profile}
                metrics={metrics}
                onLanguageUsed={handleLanguageUsed}
                onQuestionAsked={handleQuestionAsked}
              />
            ) : null}

            {view === "badges" ? (
              <BadgesView
                state={state}
                metrics={metrics}
                onResetAll={handleResetAll}
                onOpenStory={handleStartStory}
              />
            ) : null}

            {view === "overview" ? <OverviewView onNavigate={handleNavigate} /> : null}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      {/* Subtle Badge Unlocked Notification */}
      <AnimatePresence>
        {toastText ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            role="status"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-emerald-500/50 bg-[#0C192B] px-4 py-3 text-sm text-white shadow-xl"
          >
            <Award className="h-5 w-5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="font-medium">{toastText}</span>
            <button
              type="button"
              onClick={() => setToastText(null)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
