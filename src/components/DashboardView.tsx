import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Award,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import type {
  AppView,
  BudgetMetrics,
  ExpenseItem,
  GamificationState,
  StoryId,
  UserProfile,
} from "../types/moneywise";
import {
  formatCompactMoney,
  formatMoney,
  getFrequencyLabel,
  getFrequencyPeriodName,
} from "../utils/currency";
import { STORIES } from "../data/stories";
import { BADGES, getLevelInfo } from "../data/quizAndGuides";
import { SafeImage } from "./SafeImage";

interface DashboardViewProps {
  profile: UserProfile;
  expenses: ExpenseItem[];
  metrics: BudgetMetrics;
  gamification: GamificationState;
  onNavigate: (view: AppView) => void;
  onStartStory: (storyId: StoryId) => void;
}

const CHART_COLORS = ["#10B981", "#38BDF8", "#F59E0B", "#94A3B8", "#6366F1", "#EC4899"];

export function DashboardView({
  profile,
  expenses,
  metrics,
  gamification,
  onNavigate,
  onStartStory,
}: DashboardViewProps) {
  const levelInfo = getLevelInfo(gamification.points);
  const completedCount = Object.keys(gamification.completedStories).length;
  const bestQuiz = gamification.quizAttempts.reduce(
    (best, cur) => (cur.percentage > best ? cur.percentage : best),
    0
  );
  const latestQuiz = gamification.quizAttempts[gamification.quizAttempts.length - 1];
  const periodName = getFrequencyPeriodName(profile.incomeFrequency, profile.customFrequencyDays);

  const flowChartData = [
    { name: "Income", amount: metrics.totalIncome, fill: "#10B981" },
    { name: "Expenses", amount: metrics.totalExpenses, fill: metrics.isOverBudget ? "#EF4444" : "#38BDF8" },
    { name: "Savings", amount: metrics.savingsAllocation, fill: "#F59E0B" },
    { name: "Remaining", amount: Math.max(0, metrics.remainingBalance), fill: "#94A3B8" },
  ];

  const expenseBreakdown = expenses
    .filter((e) => e.amount > 0)
    .map((e) => ({ name: e.name, value: e.amount, kind: e.kind }));

  const projectionData = Array.from({ length: 7 }, (_, i) => ({
    period: i === 0 ? "Start" : `${periodName} ${i}`,
    projected: Math.round(metrics.savingsAllocation * i * 100) / 100,
    goal: profile.savingsGoalAmount > 0 ? profile.savingsGoalAmount : undefined,
  }));

  const unlockedCount = gamification.unlockedBadges.length;

  return (
    <div className="space-y-8">
      {/* Greeting row */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-400">
            {getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays)} simulation · {profile.currency}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {profile.displayName ? `Welcome back, ${profile.displayName}` : "Your Financial Dashboard"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            All numbers below update live as you edit your income, expenses, and story decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate("budget")}
            className="rounded-lg border border-slate-700 bg-[#0C192B] px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-[#15253D] transition-colors cursor-pointer whitespace-nowrap"
          >
            Adjust Budget
          </button>
          <button
            type="button"
            onClick={() => onNavigate("assistant")}
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            Ask AI Tutor
          </button>
        </div>
      </section>

      {/* Budget Alert Banner */}
      {metrics.isOverBudget ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-red-100">
                Warning: Expenses + savings ({formatMoney(metrics.totalAllocated, profile.currency)}) exceed income ({formatMoney(metrics.totalIncome, profile.currency)}) by {formatMoney(Math.abs(metrics.remainingBalance), profile.currency)}
              </p>
              <p className="text-xs text-red-200/80 mt-0.5">
                Expenses alone exceed income by {formatMoney(metrics.totalExpenses - metrics.totalIncome, profile.currency)}. Trim flexible spending or adjust income in the Budget Manager.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("budget")}
            className="rounded-lg bg-red-500/20 border border-red-400/40 px-3.5 py-2 text-xs font-semibold text-red-100 hover:bg-red-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Fix Budget
          </button>
        </div>
      ) : metrics.isSavingsTight ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-amber-100">
                Over-Allocated Plan: Expenses + savings ({formatMoney(metrics.totalAllocated, profile.currency)}) exceed income ({formatMoney(metrics.totalIncome, profile.currency)}) by {formatMoney(Math.abs(metrics.remainingBalance), profile.currency)}
              </p>
              <p className="text-xs text-amber-200/80 mt-0.5">
                Lower your savings target slightly or reduce flexible expenses so your remaining balance stays positive.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("budget")}
            className="rounded-lg bg-amber-500/20 border border-amber-400/40 px-3.5 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Adjust Allocation
          </button>
        </div>
      ) : null}

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5">
          <p className="text-xs font-medium text-slate-400">Total Income</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {formatMoney(metrics.totalIncome, profile.currency)}
          </p>
          <p className="mt-1.5 text-xs text-emerald-400">
            {getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays)} baseline
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5">
          <p className="text-xs font-medium text-slate-400">Total Expenses</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-white tabular-nums">
            {formatMoney(metrics.totalExpenses, profile.currency)}
          </p>
          <p className={`mt-1.5 text-xs ${metrics.isOverBudget ? "text-red-400" : "text-slate-400"}`}>
            {Math.round(metrics.expenseRatio)}% of income · {expenses.length} categories
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5">
          <p className="text-xs font-medium text-slate-400">Savings Allocation</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
            {formatMoney(metrics.savingsAllocation, profile.currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            {Math.round(metrics.savingsRate)}% savings rate
            {metrics.periodsToGoal ? ` · ~${metrics.periodsToGoal} ${periodName.toLowerCase()}s to goal` : ""}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5">
          <p className="text-xs font-medium text-slate-400">Remaining Balance</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
              metrics.remainingBalance < 0 ? "text-red-400" : "text-white"
            }`}
          >
            {formatMoney(metrics.remainingBalance, profile.currency)}
          </p>
          <p className="mt-1.5 text-xs flex items-center gap-1.5 text-slate-300">
            {metrics.remainingBalance < 0 ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                <span>Deficit — adjust plan</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Unallocated cushion</span>
              </>
            )}
          </p>
        </div>
      </section>

      {/* Interactive Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cash Flow Comparison */}
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5 lg:col-span-7 flex flex-col">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Income vs. Expenses vs. Savings</h3>
              <p className="text-xs text-slate-400 mt-0.5">Live balance breakdown for one {periodName.toLowerCase()}.</p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">{profile.currency}</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactMoney(Number(v), profile.currency)}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148,163,184,0.06)" }}
                  contentStyle={{
                    backgroundColor: "#0A1525",
                    borderColor: "rgba(148,163,184,0.22)",
                    borderRadius: "10px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                  formatter={(value: unknown) => [formatMoney(Number(value), profile.currency), "Amount"]}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={58}>
                  {flowChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown Donut */}
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5 lg:col-span-5 flex flex-col">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">Expense Breakdown</h3>
              <p className="text-xs text-slate-400 mt-0.5">Distribution across your custom categories.</p>
            </div>
          </div>

          {expenseBreakdown.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center py-10 gap-3">
              <p className="text-sm text-slate-400">No expenses added yet.</p>
              <button
                type="button"
                onClick={() => onNavigate("budget")}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                Add First Expense
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 items-center flex-1">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {expenseBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0A1525",
                        borderColor: "rgba(148,163,184,0.22)",
                        borderRadius: "10px",
                        color: "#F8FAFC",
                        fontSize: "12px",
                      }}
                      formatter={(value: unknown) => [formatMoney(Number(value), profile.currency), "Spent"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {expenseBreakdown.map((item, idx) => (
                  <li key={`${item.name}-${idx}`} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-2 text-slate-300 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-mono text-slate-100 tabular-nums shrink-0">
                      {formatCompactMoney(item.value, profile.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Savings Projection & Gamification Progress */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5 lg:col-span-7 flex flex-col">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Savings Progress: {profile.savingsGoalLabel || "Personal Goal"}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Cumulative savings trajectory over 6 {periodName.toLowerCase()}s at {formatMoney(metrics.savingsAllocation, profile.currency)} per period.
              </p>
            </div>
            {profile.savingsGoalAmount > 0 ? (
              <span className="font-mono text-xs text-emerald-300 tabular-nums">
                Goal: {formatMoney(profile.savingsGoalAmount, profile.currency)}
              </span>
            ) : null}
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={projectionData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mwSaveGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                <XAxis dataKey="period" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactMoney(Number(v), profile.currency)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A1525",
                    borderColor: "rgba(148,163,184,0.22)",
                    borderRadius: "10px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                  formatter={(value: unknown) => [formatMoney(Number(value), profile.currency), "Projected"]}
                />
                <Area type="monotone" dataKey="projected" stroke="#10B981" strokeWidth={2.5} fill="url(#mwSaveGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Learning Progress Summary */}
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-5 lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-white">Learning Progress</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Level {levelInfo.level} · {levelInfo.title}
                </p>
              </div>
              <span className="font-mono text-lg font-semibold text-emerald-400 tabular-nums">
                {gamification.points} pts
              </span>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                <span>Next milestone</span>
                <span className="font-mono tabular-nums">{gamification.points} / {levelInfo.nextTarget} pts</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${Math.max(5, Math.round(levelInfo.progressPct))}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 pt-1">
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-2 text-slate-300">
                  <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Stories Completed
                </span>
                <span className="font-mono text-white tabular-nums">{completedCount} / 4</span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-2 text-slate-300">
                  <HelpCircle className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  Best Quiz Score
                </span>
                <span className="font-mono text-white tabular-nums">
                  {gamification.quizAttempts.length > 0 ? `${Math.round(bestQuiz)}%` : "Not taken"}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-sm">
                <span className="flex items-center gap-2 text-slate-300">
                  <Award className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  Badges Unlocked
                </span>
                <span className="font-mono text-white tabular-nums">{unlockedCount} / {BADGES.length}</span>
              </div>
              {latestQuiz ? (
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="flex items-center gap-2 text-slate-300">
                    <TrendingUp className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    Latest Quiz Attempt
                  </span>
                  <span className="font-mono text-slate-200 tabular-nums capitalize">
                    {latestQuiz.score}/{latestQuiz.total} · {latestQuiz.difficulty}
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className="rounded-lg bg-[#112138] border border-slate-700 px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#172b47] transition-colors cursor-pointer"
            >
              Take Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate("badges")}
              className="rounded-lg border border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-[#112138] transition-colors cursor-pointer"
            >
              View Badges
            </button>
          </div>
        </div>
      </section>

      {/* Four Playable Financial Stories */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-bold text-white">Interactive Financial Stories</h3>
            <p className="text-sm text-slate-400 mt-0.5">
              Choose a story to simulate real-world money choices starting from your {formatMoney(profile.incomeAmount, profile.currency)} income.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("stories")}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Story Hub
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {STORIES.map((story) => {
            const completion = gamification.completedStories[story.id];
            return (
              <div
                key={story.id}
                className="group overflow-hidden rounded-xl border border-slate-800 bg-[#0C192B] flex flex-col hover:border-emerald-500/45 transition-colors"
              >
                <div className="relative aspect-[16/8.2] overflow-hidden bg-[#07111F]">
                  <SafeImage
                    src={story.imagePath}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={story.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C192B] via-[#0C192B]/25 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <p className="text-xs text-slate-400 capitalize">
                      Story {story.number} · {story.difficulty} · {story.estimatedMinutes} min
                      {completion ? ` · Completed (${completion.endingTitle})` : ""}
                    </p>
                    <h4 className="mt-1.5 font-display text-lg font-bold text-white">{story.title}</h4>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">{story.subtitle}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span className="text-xs text-slate-400">{story.focusTopics.slice(0, 2).join(" · ")}</span>
                    <button
                      type="button"
                      onClick={() => onStartStory(story.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{completion ? "Replay Story" : "Start Story"}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
