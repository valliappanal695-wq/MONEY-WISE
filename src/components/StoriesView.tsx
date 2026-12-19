import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type {
  BudgetMetrics,
  GamificationState,
  LanguageMode,
  StoryCalculationContext,
  StoryChoiceEffect,
  StoryCompletionRecord,
  StoryDefinition,
  StoryId,
  UserProfile,
} from "../types/moneywise";
import { STORIES, evaluateStoryEnding } from "../data/stories";
import {
  formatCompactMoney,
  formatMoney,
  getFrequencyLabel,
  roundMoney,
} from "../utils/currency";
import { SafeImage } from "./SafeImage";
import { SimpleRichText } from "./SimpleRichText";
import { InterestInflationLab } from "./InterestInflationLab";

interface StoriesViewProps {
  profile: UserProfile;
  metrics: BudgetMetrics;
  gamification: GamificationState;
  activeStoryId: StoryId | null;
  onSelectStory: (storyId: StoryId | null) => void;
  onCompleteStory: (record: StoryCompletionRecord) => void;
  onLanguageUsed: (lang: LanguageMode) => void;
}

interface TurnHistoryItem {
  stepTitle: string;
  promptSnapshot: string;
  choiceLabel: string;
  effect: StoryChoiceEffect;
  cashAfter: number;
  savingsAfter: number;
  debtAfter: number;
  resilienceAfter: number;
  aiText?: string;
  aiSource?: "live" | "guide";
  aiError?: string;
}

export function StoriesView({
  profile,
  metrics,
  gamification,
  activeStoryId,
  onSelectStory,
  onCompleteStory,
  onLanguageUsed,
}: StoriesViewProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [runningCash, setRunningCash] = useState(0);
  const [runningSavings, setRunningSavings] = useState(0);
  const [runningDebt, setRunningDebt] = useState(0);
  const [runningResilience, setRunningResilience] = useState(50);
  const [history, setHistory] = useState<TurnHistoryItem[]>([]);
  const [pendingTurn, setPendingTurn] = useState<TurnHistoryItem | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [explainLang, setExplainLang] = useState<LanguageMode>(profile.preferredLanguage);
  const [loadingAI, setLoadingAI] = useState(false);
  const [savedCompletion, setSavedCompletion] = useState<StoryCompletionRecord | null>(null);

  const activeStory: StoryDefinition | null = activeStoryId
    ? STORIES.find((s) => s.id === activeStoryId) ?? null
    : null;

  const initStory = (story: StoryDefinition) => {
    const startSavings = story.id === "emergency" ? roundMoney(profile.incomeAmount * 0.15) : 0;
    const startCash =
      story.id === "seasonal" ? roundMoney(profile.incomeAmount) : roundMoney(profile.incomeAmount);
    setStepIndex(0);
    setRunningCash(startCash);
    setRunningSavings(startSavings);
    setRunningDebt(0);
    setRunningResilience(50);
    setHistory([]);
    setPendingTurn(null);
    setIsFinished(false);
    setSavedCompletion(null);
    onSelectStory(story.id);
  };

  const makeContext = (): StoryCalculationContext => ({
    baseIncome: Math.max(1, profile.incomeAmount),
    baseExpenses: metrics.totalExpenses,
    baseSavings: metrics.savingsAllocation,
    currency: profile.currency,
    frequencyLabel: getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays),
    runningCash,
    runningSavings,
    runningDebt,
    runningResilience,
    stepIndex,
  });

  const handleChoose = (choiceId: string) => {
    if (!activeStory || pendingTurn) return;
    const step = activeStory.steps[stepIndex];
    const choice = step.choices.find((c) => c.id === choiceId);
    if (!choice) return;

    const ctx = makeContext();
    const promptSnapshot = step.prompt(ctx);
    const effect = choice.compute(ctx);
    const nextCash = roundMoney(runningCash + effect.cashDelta);
    const nextSavings = roundMoney(Math.max(0, runningSavings + effect.savingsDelta));
    const nextDebt = roundMoney(Math.max(0, runningDebt + effect.debtDelta));
    const nextRes = Math.max(0, Math.min(100, runningResilience + effect.resilienceDelta));

    setRunningCash(nextCash);
    setRunningSavings(nextSavings);
    setRunningDebt(nextDebt);
    setRunningResilience(nextRes);

    const turn: TurnHistoryItem = {
      stepTitle: step.chapterTitle,
      promptSnapshot,
      choiceLabel: choice.label,
      effect,
      cashAfter: nextCash,
      savingsAfter: nextSavings,
      debtAfter: nextDebt,
      resilienceAfter: nextRes,
    };
    setPendingTurn(turn);
  };

  const requestLiveExplanation = async () => {
    if (!activeStory || !pendingTurn || loadingAI) return;
    setLoadingAI(true);
    onLanguageUsed(explainLang);
    try {
      const freqLabel = getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays);
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storyTitle: activeStory.title,
          stepPrompt: pendingTurn.promptSnapshot,
          choiceLabel: pendingTurn.choiceLabel,
          outcomeSummary: pendingTurn.effect.outcomeSummary,
          currency: profile.currency,
          incomeSummary: `${formatMoney(profile.incomeAmount, profile.currency)} (${freqLabel})`,
          language: explainLang,
        }),
      });
      const data = (await res.json()) as { source?: string; text?: string; error?: string };
      if (res.ok && data.source === "live" && data.text) {
        setPendingTurn((prev) =>
          prev ? { ...prev, aiText: data.text, aiSource: "live", aiError: undefined } : prev
        );
      } else {
        setPendingTurn((prev) =>
          prev
            ? {
                ...prev,
                aiSource: "guide",
                aiError: data.error || "Live AI tutor is unavailable right now. Showing built-in educational guide instead.",
              }
            : prev
        );
      }
    } catch {
      setPendingTurn((prev) =>
        prev
          ? {
              ...prev,
              aiSource: "guide",
              aiError: "Could not reach live AI service. Showing built-in educational guide instead.",
            }
          : prev
      );
    } finally {
      setLoadingAI(false);
    }
  };

  const handleNextStep = () => {
    if (!activeStory || !pendingTurn) return;
    const updatedHistory = [...history, pendingTurn];
    setHistory(updatedHistory);
    setPendingTurn(null);

    if (stepIndex + 1 >= activeStory.steps.length) {
      const ending = evaluateStoryEnding(pendingTurn.resilienceAfter);
      const record: StoryCompletionRecord = {
        storyId: activeStory.id,
        completedAt: new Date().toISOString(),
        endingTitle: ending.title,
        outcomeRating: ending.rating,
        pointsEarned: ending.points,
        finalBalance: roundMoney(pendingTurn.cashAfter + pendingTurn.savingsAfter - pendingTurn.debtAfter),
        choicesMade: updatedHistory.map((h) => h.choiceLabel),
      };
      setSavedCompletion(record);
      setIsFinished(true);
      onCompleteStory(record);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleLangChange = (lang: LanguageMode) => {
    setExplainLang(lang);
    onLanguageUsed(lang);
  };

  // Gallery View when no story is actively open
  if (!activeStory) {
    return (
      <div className="space-y-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Four Interactive Financial Stories
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Every story starts from your entered income ({formatMoney(profile.incomeAmount, profile.currency)} · {getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays)}). Extra figures are clearly labeled as fictional assumptions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {STORIES.map((story) => {
            const done = gamification.completedStories[story.id];
            return (
              <article
                key={story.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0C192B] flex flex-col"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#07111F]">
                  <SafeImage
                    src={story.imagePath}
                    alt={story.title}
                    className="h-full w-full object-cover"
                    fallbackTitle={story.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C192B] via-[#0C192B]/30 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                  <div className="space-y-2.5">
                    <p className="text-xs text-slate-400 capitalize">
                      Story {story.number} · {story.difficulty} · {story.estimatedMinutes} min
                    </p>
                    <h3 className="font-display text-xl font-bold text-white">{story.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{story.introSummary}</p>
                    <p className="text-xs text-slate-400 pt-1">
                      Topics: {story.focusTopics.join(" · ")}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800/80">
                    <div className="text-xs">
                      {done ? (
                        <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>{done.endingTitle} · +{done.pointsEarned} pts</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">{story.steps.length} decision chapters</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => initStory(story)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{done ? "Replay Story" : "Start Story"}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // Build trajectory chart data for active story
  const allTurns = pendingTurn ? [...history, pendingTurn] : history;
  const chartData = [
    {
      label: "Start",
      Cash: roundMoney(profile.incomeAmount),
      Savings: activeStory.id === "emergency" ? roundMoney(profile.incomeAmount * 0.15) : 0,
      Debt: 0,
    },
    ...allTurns.map((t) => ({
      label: t.effect.periodLabel,
      Cash: Math.max(0, t.cashAfter),
      Savings: t.savingsAfter,
      Debt: t.debtAfter,
    })),
  ];

  const currentStep = activeStory.steps[Math.min(stepIndex, activeStory.steps.length - 1)];
  const ctx = makeContext();
  const netWorth = roundMoney(runningCash + runningSavings - runningDebt);
  const ending = evaluateStoryEnding(runningResilience);

  return (
    <div className="space-y-6">
      {/* Header breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectStory(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Stories</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#0C192B] p-1 border border-slate-800">
            {(
              [
                { id: "en", label: "EN" },
                { id: "ta", label: "தமிழ்" },
                { id: "bilingual", label: "Both" },
              ] as Array<{ id: LanguageMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleLangChange(opt.id)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  explainLang === opt.id
                    ? "bg-emerald-500 text-[#07111F]"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => initStory(activeStory)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0C192B] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#15253D] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Live story banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0C192B]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="p-6 md:col-span-8 space-y-2">
            <p className="text-xs font-medium text-emerald-400">
              Story {activeStory.number} · {activeStory.difficulty} · Step {Math.min(stepIndex + 1, activeStory.steps.length)} of {activeStory.steps.length}
            </p>
            <h2 className="font-display text-2xl font-bold text-white">{activeStory.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{activeStory.introSummary}</p>
          </div>
          <div className="relative hidden md:block md:col-span-4 min-h-[140px]">
            <SafeImage
              src={activeStory.imagePath}
              alt={activeStory.title}
              className="h-full w-full object-cover"
              fallbackTitle={activeStory.title}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0C192B] via-[#0C192B]/20 to-transparent" />
          </div>
        </div>
      </div>

      {/* Live Simulation Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-4">
          <span className="text-xs text-slate-400">Simulated Cash</span>
          <p className={`mt-1 font-mono text-xl font-semibold tabular-nums ${runningCash < 0 ? "text-red-400" : "text-white"}`}>
            {formatMoney(runningCash, profile.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-4">
          <span className="text-xs text-slate-400">Reserve / Savings</span>
          <p className="mt-1 font-mono text-xl font-semibold text-emerald-400 tabular-nums">
            {formatMoney(runningSavings, profile.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-4">
          <span className="text-xs text-slate-400">Simulated Debt</span>
          <p className={`mt-1 font-mono text-xl font-semibold tabular-nums ${runningDebt > 0 ? "text-red-400" : "text-slate-200"}`}>
            {formatMoney(runningDebt, profile.currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0C192B] p-4">
          <span className="text-xs text-slate-400">Net Position</span>
          <p className={`mt-1 font-mono text-xl font-semibold tabular-nums ${netWorth < 0 ? "text-red-400" : "text-white"}`}>
            {formatMoney(netWorth, profile.currency)}
          </p>
        </div>
      </div>

      {/* Two-zone Interactive Stage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          {isFinished && savedCompletion ? (
            <div className="rounded-2xl border border-emerald-500/35 bg-[#0C192B] p-6 space-y-5">
              <div className="space-y-2 border-b border-slate-800 pb-4">
                <p className="text-xs font-medium text-emerald-400">Story Complete · +{savedCompletion.pointsEarned} points earned</p>
                <h3 className="font-display text-2xl font-bold text-white">{ending.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{ending.summary}</p>
              </div>

              <div className="space-y-3">
                <h4 className="font-display text-sm font-semibold text-white">Key Learning Takeaways</h4>
                {explainLang !== "ta" ? (
                  <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">
                    {activeStory.learningPointsEn.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                ) : null}
                {explainLang === "ta" || explainLang === "bilingual" ? (
                  <ul className="space-y-2 text-sm text-emerald-100/90 list-disc pl-5 pt-2">
                    {activeStory.learningPointsTa.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <div className="space-y-2 border-t border-slate-800 pt-4">
                <h4 className="text-xs font-semibold text-slate-400">Your Decision Path</h4>
                <ol className="space-y-2">
                  {history.map((h, i) => (
                    <li key={i} className="text-xs text-slate-300 flex items-start justify-between gap-3">
                      <span>
                        <strong className="text-white">{h.stepTitle}:</strong> {h.choiceLabel}
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums shrink-0">
                        {formatCompactMoney(h.cashAfter + h.savingsAfter - h.debtAfter, profile.currency)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => initStory(activeStory)}
                  className="rounded-lg border border-slate-700 bg-[#112138] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#172b47] transition-colors cursor-pointer"
                >
                  Replay for a Different Outcome
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStory(null)}
                  className="rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer"
                >
                  Choose Another Story
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-emerald-400">{currentStep.chapterTitle}</p>
                <p className="text-base font-medium leading-relaxed text-white">{currentStep.prompt(ctx)}</p>
                <p className="flex items-start gap-2 rounded-lg bg-[#07111F] border border-slate-800 px-3 py-2 text-xs text-slate-400">
                  <Info className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{currentStep.assumptionCallout}</span>
                </p>
              </div>

              {!pendingTurn ? (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-400">Choose your decision:</p>
                  {currentStep.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleChoose(choice.id)}
                      className="w-full text-left rounded-xl border border-slate-700/90 bg-[#0A1525] p-4 hover:border-emerald-500/70 hover:bg-[#112138] transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-white">{choice.label}</p>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">{choice.description}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Immediate Calculated Outcome */}
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      pendingTurn.effect.outcomeTag === "strong"
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : pendingTurn.effect.outcomeTag === "risk"
                        ? "border-red-500/40 bg-red-500/10"
                        : pendingTurn.effect.outcomeTag === "caution"
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-sky-500/40 bg-sky-500/10"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      {pendingTurn.effect.outcomeTag === "risk" || pendingTurn.effect.outcomeTag === "caution" ? (
                        <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                      )}
                      <span>Outcome · {pendingTurn.choiceLabel}</span>
                    </div>
                    <p className="text-sm text-slate-100 leading-relaxed">{pendingTurn.effect.outcomeSummary}</p>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="rounded-lg bg-[#07111F]/70 px-2.5 py-1.5 text-[11px]">
                        <span className="block text-slate-400">Cash change</span>
                        <span className={`font-mono font-semibold tabular-nums ${pendingTurn.effect.cashDelta < 0 ? "text-amber-300" : pendingTurn.effect.cashDelta > 0 ? "text-emerald-300" : "text-slate-300"}`}>
                          {pendingTurn.effect.cashDelta > 0 ? "+" : ""}
                          {formatMoney(pendingTurn.effect.cashDelta, profile.currency)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#07111F]/70 px-2.5 py-1.5 text-[11px]">
                        <span className="block text-slate-400">Savings change</span>
                        <span className={`font-mono font-semibold tabular-nums ${pendingTurn.effect.savingsDelta > 0 ? "text-emerald-400" : pendingTurn.effect.savingsDelta < 0 ? "text-red-300" : "text-slate-300"}`}>
                          {pendingTurn.effect.savingsDelta > 0 ? "+" : ""}
                          {formatMoney(pendingTurn.effect.savingsDelta, profile.currency)}
                        </span>
                      </div>
                      <div className="rounded-lg bg-[#07111F]/70 px-2.5 py-1.5 text-[11px]">
                        <span className="block text-slate-400">Debt change</span>
                        <span className={`font-mono font-semibold tabular-nums ${pendingTurn.effect.debtDelta > 0 ? "text-red-400" : pendingTurn.effect.debtDelta < 0 ? "text-emerald-400" : "text-slate-300"}`}>
                          {pendingTurn.effect.debtDelta > 0 ? "+" : ""}
                          {formatMoney(pendingTurn.effect.debtDelta, profile.currency)}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-300/80">{pendingTurn.effect.assumptionNote}</p>
                  </div>

                  {/* Educational Explanation (Built-in + optional Live AI) */}
                  <div className="rounded-xl border border-slate-800 bg-[#07111F] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                        <BookOpen className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        <span>
                          {pendingTurn.aiSource === "live"
                            ? "Live AI Educational Explanation"
                            : "Built-in Educational Guide"}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={requestLiveExplanation}
                        disabled={loadingAI}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-60 cursor-pointer"
                      >
                        {loadingAI ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{loadingAI ? "Asking AI..." : "Get Live AI Explanation"}</span>
                      </button>
                    </div>

                    {pendingTurn.aiError ? (
                      <p className="text-[11px] text-amber-300/90">{pendingTurn.aiError}</p>
                    ) : null}

                    {pendingTurn.aiSource === "live" && pendingTurn.aiText ? (
                      <SimpleRichText text={pendingTurn.aiText} className="text-sm text-slate-200" />
                    ) : (
                      <div className="space-y-2 text-sm leading-relaxed text-slate-300">
                        {explainLang !== "ta" ? <p>{pendingTurn.effect.guideExplanationEn}</p> : null}
                        {explainLang === "ta" || explainLang === "bilingual" ? (
                          <p className="text-emerald-100/90">{pendingTurn.effect.guideExplanationTa}</p>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer"
                  >
                    <span>
                      {stepIndex + 1 >= activeStory.steps.length ? "Finish & View Learning Summary" : "Continue to Next Chapter"}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Trajectory & Assumptions Panel */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0C192B] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Simulated Trajectory</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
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
                    formatter={(value: unknown) => formatMoney(Number(value), profile.currency)}
                  />
                  <Line type="monotone" dataKey="Cash" stroke="#38BDF8" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Savings" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Debt" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" aria-hidden="true" /> Cash
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" /> Savings
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400" aria-hidden="true" /> Debt
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0C192B] p-5 space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-white">Fictional Assumptions Disclosure</h3>
            <ul className="space-y-1.5 text-xs text-slate-400 list-disc pl-4 leading-relaxed">
              {activeStory.fictionalAssumptions.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Interactive Interest, Inflation & Default Lab for Story 4 */}
      {activeStory.id === "interest-inflation" ? (
        <InterestInflationLab
          baseIncome={profile.incomeAmount}
          currency={profile.currency}
          language={explainLang}
        />
      ) : null}
    </div>
  );
}
