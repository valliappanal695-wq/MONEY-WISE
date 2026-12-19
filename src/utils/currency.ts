import type {
  BudgetMetrics,
  CurrencyCode,
  ExpenseItem,
  IncomeFrequency,
  UserProfile,
} from "../types/moneywise";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", locale: "en-IN" },
  { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  { code: "EUR", symbol: "€", name: "Euro", locale: "en-IE" },
  { code: "GBP", symbol: "£", name: "British Pound", locale: "en-GB" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", locale: "en-SG" },
  { code: "AED", symbol: "AED ", name: "UAE Dirham", locale: "en-AE" },
];

export function getCurrencyMeta(code: CurrencyCode): CurrencyMeta {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatMoney(amount: number, currency: CurrencyCode, maximumFractionDigits = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const meta = getCurrencyMeta(currency);
  const abs = Math.abs(safe);
  const formatted = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(Math.round(abs * 100) / 100);
  const sign = safe < 0 ? "-" : "";
  return `${sign}${meta.symbol}${formatted}`;
}

export function formatCompactMoney(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const meta = getCurrencyMeta(currency);
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    return `${sign}${meta.symbol}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    return `${sign}${meta.symbol}${(abs / 1_000).toFixed(1)}k`;
  }
  return formatMoney(safe, currency, 0);
}

export function getFrequencyLabel(frequency: IncomeFrequency, customDays: number): string {
  switch (frequency) {
    case "daily":
      return "Daily";
    case "weekly":
      return "Weekly";
    case "monthly":
      return "Monthly";
    case "custom":
      return `Every ${Math.max(1, Math.round(customDays || 15))} days`;
  }
}

export function getFrequencyPeriodName(frequency: IncomeFrequency, customDays: number): string {
  switch (frequency) {
    case "daily":
      return "Day";
    case "weekly":
      return "Week";
    case "monthly":
      return "Month";
    case "custom":
      return `${Math.max(1, Math.round(customDays || 15))}-Day Cycle`;
  }
}

export function roundMoney(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.round(val * 100) / 100;
}

export function computeBudgetMetrics(profile: UserProfile, expenses: ExpenseItem[]): BudgetMetrics {
  const totalIncome = Math.max(0, roundMoney(profile.incomeAmount));
  const essentialExpenses = roundMoney(
    expenses.filter((e) => e.kind === "essential").reduce((sum, e) => sum + Math.max(0, e.amount), 0)
  );
  const flexibleExpenses = roundMoney(
    expenses.filter((e) => e.kind === "flexible").reduce((sum, e) => sum + Math.max(0, e.amount), 0)
  );
  const totalExpenses = roundMoney(essentialExpenses + flexibleExpenses);
  const savingsAllocation = Math.max(0, roundMoney(profile.savingsAllocation));
  const totalAllocated = roundMoney(totalExpenses + savingsAllocation);
  const remainingBalance = roundMoney(totalIncome - totalAllocated);

  const expenseRatio = totalIncome > 0 ? Math.min(999, (totalExpenses / totalIncome) * 100) : totalExpenses > 0 ? 100 : 0;
  const savingsRate = totalIncome > 0 ? Math.min(999, (savingsAllocation / totalIncome) * 100) : 0;
  const isOverBudget = totalExpenses > totalIncome;
  const isSavingsTight = !isOverBudget && remainingBalance < 0;

  const effectiveSavingPerPeriod = savingsAllocation > 0 ? savingsAllocation : 0;
  const periodsToGoal =
    profile.savingsGoalAmount > 0 && effectiveSavingPerPeriod > 0
      ? Math.ceil(profile.savingsGoalAmount / effectiveSavingPerPeriod)
      : null;

  return {
    totalIncome,
    totalExpenses,
    essentialExpenses,
    flexibleExpenses,
    savingsAllocation,
    remainingBalance,
    totalAllocated,
    expenseRatio,
    savingsRate,
    isOverBudget,
    isSavingsTight,
    periodsToGoal,
  };
}

export function createStarterExpenses(income: number): ExpenseItem[] {
  const safeIncome = Math.max(0, income);
  if (safeIncome <= 0) {
    return [];
  }
  return [
    {
      id: "exp-food",
      name: "Food & Essentials",
      amount: Math.round(safeIncome * 0.35),
      kind: "essential",
    },
    {
      id: "exp-transport",
      name: "Travel & Bills",
      amount: Math.round(safeIncome * 0.2),
      kind: "essential",
    },
    {
      id: "exp-flex",
      name: "Lifestyle & Extras",
      amount: Math.round(safeIncome * 0.15),
      kind: "flexible",
    },
  ];
}
