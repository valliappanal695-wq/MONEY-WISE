import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  Check,
  X,
  RotateCcw,
} from "lucide-react";
import type {
  BudgetMetrics,
  CurrencyCode,
  ExpenseItem,
  IncomeFrequency,
  UserProfile,
} from "../types/moneywise";
import {
  CURRENCIES,
  createStarterExpenses,
  formatMoney,
  getFrequencyLabel,
  getFrequencyPeriodName,
} from "../utils/currency";

interface BudgetViewProps {
  profile: UserProfile;
  expenses: ExpenseItem[];
  metrics: BudgetMetrics;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onAddExpense: (item: Omit<ExpenseItem, "id">) => void;
  onUpdateExpense: (id: string, patch: Partial<Omit<ExpenseItem, "id">>) => void;
  onDeleteExpense: (id: string) => void;
  onReplaceExpenses: (items: ExpenseItem[]) => void;
}

export function BudgetView({
  profile,
  expenses,
  metrics,
  onUpdateProfile,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onReplaceExpenses,
}: BudgetViewProps) {
  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newKind, setNewKind] = useState<"essential" | "flexible">("essential");
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editKind, setEditKind] = useState<"essential" | "flexible">("essential");
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const periodName = getFrequencyPeriodName(profile.incomeFrequency, profile.customFrequencyDays);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    const val = Number(newAmount);
    if (!trimmed) {
      setFormError("Enter a category name (for example: Rent, Textbooks, or Bus Pass).");
      return;
    }
    if (!Number.isFinite(val) || val < 0) {
      setFormError("Enter a valid non-negative expense amount.");
      return;
    }
    setFormError(null);
    onAddExpense({
      name: trimmed.slice(0, 40),
      amount: Math.round(val * 100) / 100,
      kind: newKind,
    });
    setNewName("");
    setNewAmount("");
  };

  const startEdit = (item: ExpenseItem) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditAmount(String(item.amount));
    setEditKind(item.kind);
    setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    const trimmed = editName.trim();
    const val = Number(editAmount);
    if (!trimmed) {
      setEditError("Category name cannot be empty.");
      return;
    }
    if (!Number.isFinite(val) || val < 0) {
      setEditError("Enter a valid expense amount (0 or higher).");
      return;
    }
    setEditError(null);
    onUpdateExpense(editingId, {
      name: trimmed.slice(0, 40),
      amount: Math.round(val * 100) / 100,
      kind: editKind,
    });
    setEditingId(null);
  };

  const pctSpent = Math.min(100, Math.round(metrics.expenseRatio));
  const pctSaved = metrics.totalIncome > 0 ? Math.min(100 - pctSpent, Math.round(metrics.savingsRate)) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Personal Budget Manager</h2>
          <p className="mt-1 text-sm text-slate-400">
            Customize your income, savings target, and expense categories with instant real-time calculations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onReplaceExpenses(createStarterExpenses(profile.incomeAmount))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0C192B] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#15253D] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Suggested Split</span>
          </button>
          {expenses.length > 0 && !confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0C192B] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-red-300 hover:border-red-500/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          ) : null}
          {confirmClearAll ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onReplaceExpenses([]);
                  setConfirmClearAll(false);
                }}
                className="rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white hover:bg-red-400 cursor-pointer whitespace-nowrap"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Live Warning / Health Status */}
      {metrics.isOverBudget ? (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
          <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-red-100">
              Budget Warning: Expenses + savings ({formatMoney(metrics.totalAllocated, profile.currency)}) exceed income ({formatMoney(metrics.totalIncome, profile.currency)}) by {formatMoney(Math.abs(metrics.remainingBalance), profile.currency)}
            </p>
            <p className="text-xs text-red-200/80 mt-0.5">
              Expenses alone exceed income by {formatMoney(metrics.totalExpenses - metrics.totalIncome, profile.currency)}. Trim flexible spending or update your income to avoid running a deficit.
            </p>
          </div>
        </div>
      ) : metrics.isSavingsTight ? (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-amber-100">
              Over-Allocated Warning: Expenses + savings ({formatMoney(metrics.totalAllocated, profile.currency)}) exceed income ({formatMoney(metrics.totalIncome, profile.currency)}) by {formatMoney(Math.abs(metrics.remainingBalance), profile.currency)}
            </p>
            <p className="text-xs text-amber-200/80 mt-0.5">
              Your expenses fit inside income, but adding your current savings allocation exceeds your {periodName.toLowerCase()} total.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-emerald-100">
              Budget Balanced · Total planned {formatMoney(metrics.totalAllocated, profile.currency)} of {formatMoney(metrics.totalIncome, profile.currency)}
            </p>
            <p className="text-xs text-emerald-200/80 mt-0.5">
              {formatMoney(metrics.remainingBalance, profile.currency)} unallocated cushion · {Math.round(metrics.expenseRatio)}% expenses · {Math.round(metrics.savingsRate)}% toward {profile.savingsGoalLabel || "your savings goal"}.
            </p>
          </div>
        </div>
      )}

      {/* Allocation Bar + Top Stats */}
      <section className="rounded-xl border border-slate-800 bg-[#0C192B] p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <span className="block text-xs text-slate-400">Income</span>
            <span className="font-mono text-lg font-semibold text-white tabular-nums">
              {formatMoney(metrics.totalIncome, profile.currency)}
            </span>
          </div>
          <div>
            <span className="block text-xs text-slate-400">Expenses</span>
            <span className={`font-mono text-lg font-semibold tabular-nums ${metrics.isOverBudget ? "text-red-400" : "text-sky-400"}`}>
              {formatMoney(metrics.totalExpenses, profile.currency)}
            </span>
          </div>
          <div>
            <span className="block text-xs text-slate-400">Savings / {periodName}</span>
            <span className="font-mono text-lg font-semibold text-emerald-400 tabular-nums">
              {formatMoney(metrics.savingsAllocation, profile.currency)}
            </span>
          </div>
          <div>
            <span className="block text-xs text-slate-400">Remaining</span>
            <span className={`font-mono text-lg font-semibold tabular-nums ${metrics.remainingBalance < 0 ? "text-red-400" : "text-white"}`}>
              {formatMoney(metrics.remainingBalance, profile.currency)}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden flex">
            <div
              className={`h-full transition-all duration-300 ${metrics.isOverBudget ? "bg-red-500" : "bg-sky-500"}`}
              style={{ width: `${pctSpent}%` }}
            />
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.max(0, pctSaved)}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>Expenses: {Math.round(metrics.expenseRatio)}% · Savings: {Math.round(metrics.savingsRate)}%</span>
            <span>
              Essential {formatMoney(metrics.essentialExpenses, profile.currency)} · Flexible {formatMoney(metrics.flexibleExpenses, profile.currency)}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Income & Savings Controls */}
        <section className="space-y-5 rounded-xl border border-slate-800 bg-[#0C192B] p-5 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-white">Income & Savings Target</h3>

          <div className="space-y-4">
            <div>
              <label htmlFor="bm-income" className="block text-xs font-medium text-slate-300 mb-1.5">
                Income amount (no limit)
              </label>
              <input
                id="bm-income"
                type="number"
                min="0"
                step="any"
                value={profile.incomeAmount}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  onUpdateProfile({ incomeAmount: Number.isFinite(v) && v >= 0 ? v : 0 });
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bm-freq" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Frequency
                </label>
                <select
                  id="bm-freq"
                  value={profile.incomeFrequency}
                  onChange={(e) => onUpdateProfile({ incomeFrequency: e.target.value as IncomeFrequency })}
                  className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label htmlFor="bm-curr" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Currency
                </label>
                <select
                  id="bm-curr"
                  value={profile.currency}
                  onChange={(e) => onUpdateProfile({ currency: e.target.value as CurrencyCode })}
                  className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol.trim()} {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {profile.incomeFrequency === "custom" ? (
              <div>
                <label htmlFor="bm-custom-days" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Custom cycle days
                </label>
                <input
                  id="bm-custom-days"
                  type="number"
                  min={1}
                  max={365}
                  value={profile.customFrequencyDays}
                  onChange={(e) => {
                    const d = Math.max(1, Math.min(365, Math.round(Number(e.target.value) || 1)));
                    onUpdateProfile({ customFrequencyDays: d });
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
            ) : null}

            <div className="border-t border-slate-800/80 pt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="bm-save-slider" className="font-medium text-slate-300">
                  Savings allocation per {periodName.toLowerCase()}
                </label>
                <span className="font-mono text-emerald-400 tabular-nums">
                  {formatMoney(profile.savingsAllocation, profile.currency)} ({Math.round(metrics.savingsRate)}%)
                </span>
              </div>
              <input
                id="bm-save-slider"
                type="range"
                className="mw-slider"
                min={0}
                max={Math.max(100, profile.incomeAmount)}
                step={Math.max(1, Math.round(profile.incomeAmount / 100) || 1)}
                value={Math.min(profile.savingsAllocation, Math.max(100, profile.incomeAmount))}
                onChange={(e) => onUpdateProfile({ savingsAllocation: Number(e.target.value) })}
              />
              <input
                type="number"
                min="0"
                step="any"
                aria-label="Exact savings allocation amount"
                value={profile.savingsAllocation}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  onUpdateProfile({ savingsAllocation: Number.isFinite(v) && v >= 0 ? v : 0 });
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-800/80 pt-4">
              <div>
                <label htmlFor="bm-goal-amt" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Personal savings goal
                </label>
                <input
                  id="bm-goal-amt"
                  type="number"
                  min="0"
                  step="any"
                  value={profile.savingsGoalAmount}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onUpdateProfile({ savingsGoalAmount: Number.isFinite(v) && v >= 0 ? v : 0 });
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3 py-2 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="bm-goal-lbl" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Goal label
                </label>
                <input
                  id="bm-goal-lbl"
                  type="text"
                  maxLength={50}
                  value={profile.savingsGoalLabel}
                  onChange={(e) => onUpdateProfile({ savingsGoalLabel: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <p className="text-xs text-slate-400">
              {metrics.periodsToGoal
                ? `At ${formatMoney(metrics.savingsAllocation, profile.currency)} (${getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays)}), you reach your goal in about ${metrics.periodsToGoal} ${periodName.toLowerCase()}${metrics.periodsToGoal === 1 ? "" : "s"}.`
                : "Set a positive savings allocation and goal to estimate your timeline."}
            </p>
          </div>
        </section>

        {/* Right: Custom Expense Manager */}
        <section className="space-y-5 rounded-xl border border-slate-800 bg-[#0C192B] p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Expense Categories</h3>
              <p className="text-xs text-slate-400 mt-0.5">Add, edit, or delete custom categories below.</p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">{expenses.length} items</span>
          </div>

          {/* Add new expense form */}
          <form onSubmit={handleAdd} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 rounded-lg bg-[#07111F] p-3.5 border border-slate-800">
            <div className="sm:col-span-5">
              <label htmlFor="exp-name" className="sr-only">Category name</label>
              <input
                id="exp-name"
                type="text"
                placeholder="Category (e.g., Bus Pass, Rent)"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (formError) setFormError(null);
                }}
                maxLength={40}
                className="w-full rounded-lg border border-slate-700 bg-[#0C192B] px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="exp-amt" className="sr-only">Expense amount</label>
              <input
                id="exp-amt"
                type="number"
                min="0"
                step="any"
                placeholder="Amount"
                value={newAmount}
                onChange={(e) => {
                  setNewAmount(e.target.value);
                  if (formError) setFormError(null);
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#0C192B] px-3 py-2 font-mono text-sm text-white placeholder-slate-500 tabular-nums focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="exp-kind" className="sr-only">Category type</label>
              <select
                id="exp-kind"
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as "essential" | "flexible")}
                className="w-full rounded-lg border border-slate-700 bg-[#0C192B] px-2 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none h-full"
              >
                <option value="essential">Essential</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="flex h-full w-full items-center justify-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            {formError ? (
              <p role="alert" className="sm:col-span-12 text-xs text-red-300 mt-0.5">
                {formError}
              </p>
            ) : null}
          </form>

          {/* Expense list */}
          {editError ? (
            <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {editError}
            </p>
          ) : null}
          {expenses.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-700 py-10 text-center">
              <p className="text-sm text-slate-400">No expense categories yet.</p>
              <p className="text-xs text-slate-500 mt-1">Add your first custom expense above or click Reset Suggested Split.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 pl-3 text-right">Share</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-sm">
                  {expenses.map((item) => {
                    const isEditing = editingId === item.id;
                    const share = metrics.totalIncome > 0 ? Math.round((item.amount / metrics.totalIncome) * 100) : 0;

                    if (isEditing) {
                      return (
                        <tr key={item.id} className="bg-[#112138]/70">
                          <td className="py-2 pr-2">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full rounded border border-slate-600 bg-[#07111F] px-2.5 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <select
                              value={editKind}
                              onChange={(e) => setEditKind(e.target.value as "essential" | "flexible")}
                              className="rounded border border-slate-600 bg-[#07111F] px-2 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none"
                            >
                              <option value="essential">Essential</option>
                              <option value="flexible">Flexible</option>
                            </select>
                          </td>
                          <td className="py-2 px-2 text-right">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="w-24 rounded border border-slate-600 bg-[#07111F] px-2 py-1 text-right font-mono text-xs text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                            />
                          </td>
                          <td className="py-2 pl-3 text-right font-mono text-xs text-slate-400 tabular-nums">—</td>
                          <td className="py-2 pl-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={saveEdit}
                              aria-label="Save expense"
                              className="inline-flex p-1.5 rounded text-emerald-400 hover:bg-emerald-500/15 cursor-pointer"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel edit"
                              className="inline-flex p-1.5 rounded text-slate-400 hover:bg-slate-700 cursor-pointer ml-1"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={item.id} className="hover:bg-[#112138]/40 transition-colors">
                        <td className="py-3 pr-3 font-medium text-white">{item.name}</td>
                        <td className="py-3 px-3 text-xs text-slate-400 capitalize">{item.kind}</td>
                        <td className="py-3 px-3 text-right font-mono text-white tabular-nums">
                          {formatMoney(item.amount, profile.currency)}
                        </td>
                        <td className="py-3 pl-3 text-right font-mono text-xs text-slate-400 tabular-nums">
                          {share}%
                        </td>
                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            aria-label={`Edit ${item.name}`}
                            className="inline-flex p-1.5 rounded text-slate-400 hover:text-emerald-300 hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteExpense(item.id)}
                            aria-label={`Delete ${item.name}`}
                            className="inline-flex p-1.5 rounded text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer ml-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
