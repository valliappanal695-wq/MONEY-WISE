import type { PersistedState } from "../types/moneywise";
import { createStarterExpenses } from "./currency";

const STORAGE_KEY = "moneywise_state_v1";

export const DEFAULT_STATE: PersistedState = {
  version: 1,
  profile: {
    displayName: "",
    incomeAmount: 1500,
    incomeFrequency: "monthly",
    customFrequencyDays: 15,
    currency: "INR",
    savingsGoalAmount: 3000,
    savingsGoalLabel: "Emergency Cushion",
    savingsAllocation: 300,
    preferredLanguage: "en",
    difficulty: "beginner",
    setupCompleted: false,
  },
  expenses: createStarterExpenses(1500),
  gamification: {
    points: 0,
    completedStories: {},
    quizAttempts: [],
    unlockedBadges: [],
    usedTamilOrBilingual: false,
    budgetBalancedOnce: false,
    aiQuestionsAsked: 0,
  },
};

export function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return DEFAULT_STATE;
    }

    const safeProfile = {
      ...DEFAULT_STATE.profile,
      ...(parsed.profile || {}),
      incomeAmount:
        typeof parsed.profile?.incomeAmount === "number" && Number.isFinite(parsed.profile.incomeAmount) && parsed.profile.incomeAmount >= 0
          ? parsed.profile.incomeAmount
          : DEFAULT_STATE.profile.incomeAmount,
      savingsGoalAmount:
        typeof parsed.profile?.savingsGoalAmount === "number" && Number.isFinite(parsed.profile.savingsGoalAmount) && parsed.profile.savingsGoalAmount >= 0
          ? parsed.profile.savingsGoalAmount
          : DEFAULT_STATE.profile.savingsGoalAmount,
      savingsAllocation:
        typeof parsed.profile?.savingsAllocation === "number" && Number.isFinite(parsed.profile.savingsAllocation) && parsed.profile.savingsAllocation >= 0
          ? parsed.profile.savingsAllocation
          : DEFAULT_STATE.profile.savingsAllocation,
      customFrequencyDays:
        typeof parsed.profile?.customFrequencyDays === "number" && parsed.profile.customFrequencyDays >= 1
          ? Math.round(parsed.profile.customFrequencyDays)
          : 15,
    };

    const safeExpenses = Array.isArray(parsed.expenses)
      ? parsed.expenses.filter(
          (e) =>
            e &&
            typeof e.id === "string" &&
            typeof e.name === "string" &&
            typeof e.amount === "number" &&
            Number.isFinite(e.amount) &&
            e.amount >= 0 &&
            (e.kind === "essential" || e.kind === "flexible")
        )
      : DEFAULT_STATE.expenses;

    const safeGamification = {
      ...DEFAULT_STATE.gamification,
      ...(parsed.gamification || {}),
      points:
        typeof parsed.gamification?.points === "number" && Number.isFinite(parsed.gamification.points) && parsed.gamification.points >= 0
          ? parsed.gamification.points
          : 0,
      completedStories:
        parsed.gamification?.completedStories && typeof parsed.gamification.completedStories === "object"
          ? parsed.gamification.completedStories
          : {},
      quizAttempts: Array.isArray(parsed.gamification?.quizAttempts) ? parsed.gamification.quizAttempts : [],
      unlockedBadges: Array.isArray(parsed.gamification?.unlockedBadges) ? parsed.gamification.unlockedBadges : [],
    };

    return {
      version: 1,
      profile: safeProfile,
      expenses: safeExpenses,
      gamification: safeGamification,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota / privacy mode errors
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
