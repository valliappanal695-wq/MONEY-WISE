export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "SGD" | "AED";

export type IncomeFrequency = "daily" | "weekly" | "monthly" | "custom";

export type LanguageMode = "en" | "ta" | "bilingual";

export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export type AppView =
  | "onboarding"
  | "dashboard"
  | "budget"
  | "stories"
  | "quiz"
  | "assistant"
  | "badges"
  | "overview";

export type StoryId = "manage-money" | "emergency" | "seasonal" | "interest-inflation";

export interface UserProfile {
  displayName: string;
  incomeAmount: number;
  incomeFrequency: IncomeFrequency;
  customFrequencyDays: number;
  currency: CurrencyCode;
  savingsGoalAmount: number;
  savingsGoalLabel: string;
  savingsAllocation: number;
  preferredLanguage: LanguageMode;
  difficulty: DifficultyLevel;
  setupCompleted: boolean;
}

export interface ExpenseItem {
  id: string;
  name: string;
  amount: number;
  kind: "essential" | "flexible";
}

export interface StoryCompletionRecord {
  storyId: StoryId;
  completedAt: string;
  endingTitle: string;
  outcomeRating: "resilient" | "balanced" | "strained" | "at-risk";
  pointsEarned: number;
  finalBalance: number;
  choicesMade: string[];
}

export interface QuizAttemptRecord {
  id: string;
  difficulty: DifficultyLevel;
  score: number;
  total: number;
  percentage: number;
  pointsEarned: number;
  completedAt: string;
}

export interface GamificationState {
  points: number;
  completedStories: Partial<Record<StoryId, StoryCompletionRecord>>;
  quizAttempts: QuizAttemptRecord[];
  unlockedBadges: string[];
  usedTamilOrBilingual: boolean;
  budgetBalancedOnce: boolean;
  aiQuestionsAsked: number;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "live" | "guide";
  language: LanguageMode;
  timestamp: string;
  note?: string;
}

export interface PersistedState {
  version: number;
  profile: UserProfile;
  expenses: ExpenseItem[];
  gamification: GamificationState;
}

export interface StoryChoiceEffect {
  cashDelta: number;
  savingsDelta: number;
  debtDelta: number;
  resilienceDelta: number;
  periodLabel: string;
  outcomeTag: "strong" | "balanced" | "caution" | "risk";
  outcomeSummary: string;
  assumptionNote: string;
  guideExplanationEn: string;
  guideExplanationTa: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  description: string;
  compute: (ctx: StoryCalculationContext) => StoryChoiceEffect;
}

export interface StoryStep {
  id: string;
  chapterTitle: string;
  prompt: (ctx: StoryCalculationContext) => string;
  assumptionCallout: string;
  choices: StoryChoice[];
}

export interface StoryDefinition {
  id: StoryId;
  number: string;
  title: string;
  subtitle: string;
  imagePath: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  focusTopics: string[];
  introSummary: string;
  fictionalAssumptions: string[];
  learningPointsEn: string[];
  learningPointsTa: string[];
  steps: StoryStep[];
}

export interface StoryCalculationContext {
  baseIncome: number;
  baseExpenses: number;
  baseSavings: number;
  currency: CurrencyCode;
  frequencyLabel: string;
  runningCash: number;
  runningSavings: number;
  runningDebt: number;
  runningResilience: number;
  stepIndex: number;
}

export interface QuizQuestion {
  id: string;
  difficulty: DifficultyLevel;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationTa: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: "Setup" | "Budgeting" | "Stories" | "Quiz" | "Learning";
  criteria: string;
  pointsBonus: number;
  isUnlocked: (state: PersistedState, computed: BudgetMetrics) => boolean;
}

export interface BudgetMetrics {
  totalIncome: number;
  totalExpenses: number;
  essentialExpenses: number;
  flexibleExpenses: number;
  savingsAllocation: number;
  remainingBalance: number;
  totalAllocated: number;
  expenseRatio: number;
  savingsRate: number;
  isOverBudget: boolean;
  isSavingsTight: boolean;
  periodsToGoal: number | null;
}
