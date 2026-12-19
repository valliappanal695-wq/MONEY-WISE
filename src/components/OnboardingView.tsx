import React, { useState } from "react";
import { ArrowRight, BookOpen, ShieldCheck, Globe2, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import type { CurrencyCode, IncomeFrequency, LanguageMode, UserProfile } from "../types/moneywise";
import { CURRENCIES, formatMoney, getFrequencyLabel } from "../utils/currency";
import { STORY_IMAGES } from "../data/stories";
import { SafeImage } from "./SafeImage";

interface OnboardingViewProps {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile, seedStarterExpenses: boolean) => void;
  onJumpToOverview: () => void;
  isEditingExisting?: boolean;
  onCancelEdit?: () => void;
}

export function OnboardingView({
  initialProfile,
  onComplete,
  onJumpToOverview,
  isEditingExisting = false,
  onCancelEdit,
}: OnboardingViewProps) {
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [incomeText, setIncomeText] = useState(
    initialProfile.setupCompleted ? String(initialProfile.incomeAmount) : "1500"
  );
  const [incomeFrequency, setIncomeFrequency] = useState<IncomeFrequency>(initialProfile.incomeFrequency);
  const [customDaysText, setCustomDaysText] = useState(String(initialProfile.customFrequencyDays || 15));
  const [currency, setCurrency] = useState<CurrencyCode>(initialProfile.currency);
  const [savingsGoalText, setSavingsGoalText] = useState(
    initialProfile.setupCompleted ? String(initialProfile.savingsGoalAmount) : "3000"
  );
  const [savingsGoalLabel, setSavingsGoalLabel] = useState(
    initialProfile.savingsGoalLabel || "Emergency Cushion"
  );
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageMode>(initialProfile.preferredLanguage);
  const [seedExpenses, setSeedExpenses] = useState(!isEditingExisting);
  const [error, setError] = useState<string | null>(null);

  const numericIncome = Number(incomeText);
  const numericGoal = Number(savingsGoalText);
  const numericCustomDays = Number(customDaysText);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(numericIncome) || numericIncome <= 0) {
      setError("Please enter any positive income amount greater than zero (for example: 1500).");
      return;
    }
    if (incomeFrequency === "custom" && (!Number.isFinite(numericCustomDays) || numericCustomDays < 1 || numericCustomDays > 365)) {
      setError("Custom frequency must be between 1 and 365 days.");
      return;
    }
    if (savingsGoalText.trim() !== "" && (!Number.isFinite(numericGoal) || numericGoal < 0)) {
      setError("Savings goal must be zero or a positive number.");
      return;
    }

    setError(null);
    const suggestedAllocation = isEditingExisting
      ? Math.min(initialProfile.savingsAllocation, numericIncome)
      : Math.round(numericIncome * 0.2 * 100) / 100;

    onComplete(
      {
        ...initialProfile,
        displayName: displayName.trim().slice(0, 40),
        incomeAmount: Math.round(numericIncome * 100) / 100,
        incomeFrequency,
        customFrequencyDays: incomeFrequency === "custom" ? Math.round(numericCustomDays) : initialProfile.customFrequencyDays,
        currency,
        savingsGoalAmount: savingsGoalText.trim() === "" ? 0 : Math.round(numericGoal * 100) / 100,
        savingsGoalLabel: savingsGoalLabel.trim().slice(0, 50) || "Personal Savings Goal",
        savingsAllocation: suggestedAllocation,
        preferredLanguage,
        setupCompleted: true,
      },
      seedExpenses
    );
  };

  const quickExamples = [
    { label: "₹1,500", amount: 1500, curr: "INR" as CurrencyCode, freq: "monthly" as IncomeFrequency },
    { label: "₹450 / day", amount: 450, curr: "INR" as CurrencyCode, freq: "daily" as IncomeFrequency },
    { label: "₹25,000 / mo", amount: 25000, curr: "INR" as CurrencyCode, freq: "monthly" as IncomeFrequency },
    { label: "$600 / wk", amount: 600, curr: "USD" as CurrencyCode, freq: "weekly" as IncomeFrequency },
  ];

  return (
    <div className="min-h-screen bg-[#07111F] text-slate-100">
      {/* Clean 3-zone top bar */}
      <header className="border-b border-slate-800/80 bg-[#07111F]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-[#07111F] font-display font-extrabold text-sm">
              M
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-white">MoneyWise</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={onJumpToOverview}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Project Overview
            </button>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-400 whitespace-nowrap shrink-0">Interactive Financial Simulator</span>
          </nav>

          <div className="shrink-0">
            {isEditingExisting && onCancelEdit ? (
              <button
                type="button"
                onClick={onCancelEdit}
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Back to Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={onJumpToOverview}
                className="rounded-lg border border-slate-700 bg-[#0E1B2E] px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-[#15253D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Judges Overview
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          {/* Left editorial hero */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-8 lg:col-span-6"
          >
            <div className="space-y-6">
              <p className="text-sm font-medium text-emerald-400 tracking-wide">
                HackDay 2.0 · Story-Based Financial Literacy Simulator
              </p>

              <h1
                className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl"
                style={{ textWrap: "balance" }}
              >
                Practice real money decisions before they cost you.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-300">
                MoneyWise combines a personal budget dashboard with four playable financial stories.
                Enter any positive income amount — from daily allowances to irregular earnings — and see
                how spending, emergencies, seasonal shifts, inflation, and loan repayments reshape your future.
              </p>

              <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0C192B] aspect-[16/9]">
                <SafeImage
                  src={STORY_IMAGES.onboarding}
                  alt="Terraced emerald and glass geometric planes illustrating steady financial growth"
                  className="h-full w-full object-cover"
                  fallbackTitle="MoneyWise Financial Simulator"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07111F]/90 via-[#07111F]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-emerald-300">No fixed salary limits</p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      Every story recalculates dynamically from your entered income
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3 border-t border-slate-800/80">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-400">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span className="text-sm font-semibold text-white">4 Playable Stories</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Budgeting, emergencies, seasonal income, interest & inflation.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Globe2 className="h-4 w-4" aria-hidden="true" />
                  <span className="text-sm font-semibold text-white">English & தமிழ்</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Simple educational explanations and quiz feedback in two languages.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-400">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span className="text-sm font-semibold text-white">Simulation Only</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  No real money, bank details, OTPs, PINs, or payment info collected.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right personal setup form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <form
              onSubmit={handleSubmit}
              className="w-full rounded-2xl border border-slate-800 bg-[#0C192B] p-6 sm:p-8 flex flex-col justify-between gap-6"
              noValidate
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      {isEditingExisting ? "Update Personal Setup" : "Personal Setup"}
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                      Enter your own simulated starting values. Change them anytime inside the app.
                    </p>
                  </div>
                  <TrendingUp className="h-5 w-5 text-emerald-400 shrink-0 mt-1" aria-hidden="true" />
                </div>

                {/* Quick fill examples */}
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-slate-400">
                    Try an example starting point (or type your own below)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {quickExamples.map((ex) => (
                      <button
                        key={ex.label}
                        type="button"
                        onClick={() => {
                          setIncomeText(String(ex.amount));
                          setCurrency(ex.curr);
                          setIncomeFrequency(ex.freq);
                          setSavingsGoalText(String(Math.round(ex.amount * 2)));
                          setError(null);
                        }}
                        className="rounded-lg border border-slate-700 bg-[#112138] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500/60 hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                      >
                        {ex.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="mw-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Display name <span className="text-slate-500">(optional)</span>
                    </label>
                    <input
                      id="mw-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g., Arjun, Priya, Student Learner"
                      maxLength={40}
                      className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="mw-income" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Income amount <span className="text-emerald-400">*</span>
                    </label>
                    <input
                      id="mw-income"
                      type="number"
                      min="0.01"
                      step="any"
                      value={incomeText}
                      onChange={(e) => {
                        setIncomeText(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="1500"
                      required
                      className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 tabular-nums focus:border-emerald-500 focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-slate-400">Any valid positive amount works.</p>
                  </div>

                  <div>
                    <label htmlFor="mw-currency" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Currency
                    </label>
                    <select
                      id="mw-currency"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                      className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.symbol.trim()} · {c.code} ({c.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs font-medium text-slate-300 mb-1.5">Income frequency</span>
                    <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#07111F] p-1 border border-slate-800 sm:grid-cols-4">
                      {(["daily", "weekly", "monthly", "custom"] as IncomeFrequency[]).map((freq) => (
                        <button
                          key={freq}
                          type="button"
                          onClick={() => setIncomeFrequency(freq)}
                          className={`rounded-md px-3 py-2 text-xs font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                            incomeFrequency === freq
                              ? "bg-emerald-500 text-[#07111F]"
                              : "text-slate-300 hover:bg-slate-800 hover:text-white"
                          }`}
                        >
                          {freq}
                        </button>
                      ))}
                    </div>
                  </div>

                  {incomeFrequency === "custom" ? (
                    <div className="sm:col-span-2">
                      <label htmlFor="mw-custom-days" className="block text-xs font-medium text-slate-300 mb-1.5">
                        Custom cycle length (days)
                      </label>
                      <input
                        id="mw-custom-days"
                        type="number"
                        min={1}
                        max={365}
                        value={customDaysText}
                        onChange={(e) => setCustomDaysText(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  ) : null}

                  <div>
                    <label htmlFor="mw-goal-amt" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Personal savings goal
                    </label>
                    <input
                      id="mw-goal-amt"
                      type="number"
                      min="0"
                      step="any"
                      value={savingsGoalText}
                      onChange={(e) => setSavingsGoalText(e.target.value)}
                      placeholder="3000"
                      className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 tabular-nums focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="mw-goal-label" className="block text-xs font-medium text-slate-300 mb-1.5">
                      Goal purpose
                    </label>
                    <input
                      id="mw-goal-label"
                      type="text"
                      value={savingsGoalLabel}
                      onChange={(e) => setSavingsGoalLabel(e.target.value)}
                      placeholder="e.g., College books, Reserve"
                      maxLength={50}
                      className="w-full rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs font-medium text-slate-300 mb-1.5">
                      Preferred explanation language
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#07111F] p-1 border border-slate-800">
                      {[
                        { id: "en" as LanguageMode, label: "English" },
                        { id: "ta" as LanguageMode, label: "தமிழ் (Tamil)" },
                        { id: "bilingual" as LanguageMode, label: "Bilingual" },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPreferredLanguage(opt.id)}
                          className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            preferredLanguage === opt.id
                              ? "bg-[#15253D] text-emerald-300 border border-emerald-500/40"
                              : "text-slate-300 hover:bg-slate-800/70"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {!isEditingExisting ? (
                  <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none pt-1">
                    <input
                      type="checkbox"
                      checked={seedExpenses}
                      onChange={(e) => setSeedExpenses(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-[#07111F] text-emerald-500 focus:ring-emerald-500"
                    />
                    <span>
                      Start with editable sample expense categories scaled to my income (you can edit, add, or delete them immediately).
                    </span>
                  </label>
                ) : null}

                {error ? (
                  <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                    {error}
                  </p>
                ) : null}
              </div>

              <div className="space-y-3 border-t border-slate-800/80 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Starting simulation preview</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {Number.isFinite(numericIncome) && numericIncome > 0
                      ? `${formatMoney(numericIncome, currency)} · ${getFrequencyLabel(incomeFrequency, numericCustomDays || 15)}`
                      : "Enter income amount"}
                  </span>
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  <span>{isEditingExisting ? "Save Setup Changes" : "Launch My MoneyWise Simulator"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="text-center text-[11px] text-slate-400 leading-relaxed">
                  Educational simulation only — never enter real bank details, passwords, OTPs, PINs, or payment information. Progress stays locally in your browser.
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
