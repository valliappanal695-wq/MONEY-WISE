import { useState } from "react";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Award } from "lucide-react";
import type {
  DifficultyLevel,
  GamificationState,
  LanguageMode,
  QuizAttemptRecord,
} from "../types/moneywise";
import { QUIZ_QUESTIONS } from "../data/quizAndGuides";

interface QuizViewProps {
  defaultDifficulty: DifficultyLevel;
  defaultLanguage: LanguageMode;
  gamification: GamificationState;
  onRecordAttempt: (attempt: QuizAttemptRecord) => void;
  onLanguageUsed: (lang: LanguageMode) => void;
}

export function QuizView({
  defaultDifficulty,
  defaultLanguage,
  gamification,
  onRecordAttempt,
  onLanguageUsed,
}: QuizViewProps) {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(defaultDifficulty);
  const [language, setLanguage] = useState<LanguageMode>(defaultLanguage);
  const [started, setStarted] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty);
  const current = questions[qIndex];

  const startQuiz = (level: DifficultyLevel = difficulty) => {
    setDifficulty(level);
    setQIndex(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
    setStarted(true);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= questions.length) {
      const pct = Math.round((score / questions.length) * 100);
      const multiplier = difficulty === "advanced" ? 30 : difficulty === "intermediate" ? 22 : 15;
      const pointsEarned = score * multiplier + (pct >= 80 ? 35 : 0);
      onRecordAttempt({
        id: `quiz-${Date.now()}`,
        difficulty,
        score,
        total: questions.length,
        percentage: pct,
        pointsEarned,
        completedAt: new Date().toISOString(),
      });
      setFinished(true);
    } else {
      setQIndex((i) => i + 1);
      setSelectedIdx(null);
    }
  };

  const handleLanguage = (lang: LanguageMode) => {
    setLanguage(lang);
    onLanguageUsed(lang);
  };

  const pctFinal = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Financial Knowledge Quiz</h2>
          <p className="mt-1 text-sm text-slate-400">
            Test your understanding across three difficulty tiers with English and Tamil explanations.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0C192B] p-1 border border-slate-800 self-start sm:self-auto">
          {(
            [
              { id: "en", label: "English" },
              { id: "ta", label: "தமிழ்" },
              { id: "bilingual", label: "Both" },
            ] as Array<{ id: LanguageMode; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleLanguage(opt.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                language === opt.id ? "bg-emerald-500 text-[#07111F]" : "text-slate-300 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty selector */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {(
          [
            {
              id: "beginner" as DifficultyLevel,
              title: "Beginner",
              desc: "Budgeting basics, needs vs wants, emergency funds, and smart spending habits.",
              pts: "Up to 110 pts",
            },
            {
              id: "intermediate" as DifficultyLevel,
              title: "Intermediate",
              desc: "Seasonal income swings, inflation, simple vs compound interest, and repayment discipline.",
              pts: "Up to 145 pts",
            },
            {
              id: "advanced" as DifficultyLevel,
              title: "Advanced",
              desc: "Loan default consequences, compounding math, conservative baselines, and total loan cost.",
              pts: "Up to 185 pts",
            },
          ]
        ).map((tier) => {
          const active = difficulty === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => {
                setDifficulty(tier.id);
                if (started || finished) {
                  setStarted(false);
                  setFinished(false);
                }
              }}
              className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
                active
                  ? "border-emerald-500/70 bg-emerald-500/10"
                  : "border-slate-800 bg-[#0C192B] hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-white">{tier.title}</h3>
                <span className="font-mono text-xs text-emerald-400 tabular-nums">{tier.pts}</span>
              </div>
              <p className="mt-2 text-xs text-slate-400 leading-relaxed">{tier.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Quiz stage */}
      {!started ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0C192B] p-8 text-center space-y-4">
          <h3 className="font-display text-xl font-bold text-white capitalize">
            Ready for the {difficulty} Quiz?
          </h3>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            {questions.length} multiple-choice questions. You receive instant feedback after every answer plus bonus points and the Sharp Mind badge if you score 80% or higher.
          </p>
          <button
            type="button"
            onClick={() => startQuiz(difficulty)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-6 py-3 text-sm font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer"
          >
            <span>Start Quiz</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : finished ? (
        <div className="rounded-2xl border border-emerald-500/35 bg-[#0C192B] p-8 space-y-5 text-center">
          <Award className="h-10 w-10 text-emerald-400 mx-auto" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-emerald-400 capitalize">{difficulty} Level Complete</p>
            <h3 className="mt-1 font-display text-3xl font-bold text-white tabular-nums">
              {score} / {questions.length} ({pctFinal}%)
            </h3>
            <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
              {pctFinal >= 80
                ? "Strong financial literacy! You earned the bonus points for scoring 80% or higher."
                : "Good practice session. Review the topic explanations or replay stories to lift your score."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startQuiz(difficulty)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#112138] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#172b47] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Level</span>
            </button>
            {difficulty !== "advanced" ? (
              <button
                type="button"
                onClick={() => startQuiz(difficulty === "beginner" ? "intermediate" : "advanced")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#07111F] hover:bg-emerald-400 cursor-pointer"
              >
                <span>Try Next Difficulty</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="capitalize">
              {difficulty} · {current.topic}
            </span>
            <span className="font-mono tabular-nums">
              Question {qIndex + 1} of {questions.length} · Score {score}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${((qIndex + (selectedIdx !== null ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>

          <h3 className="font-display text-lg font-semibold text-white sm:text-xl leading-snug">
            {current.question}
          </h3>

          <div className="space-y-3">
            {current.options.map((opt, idx) => {
              const isChosen = selectedIdx === idx;
              const isCorrect = idx === current.correctIndex;
              let style = "border-slate-700 bg-[#0A1525] text-slate-100 hover:border-emerald-500/60 hover:bg-[#112138]";
              if (selectedIdx !== null) {
                if (isCorrect) {
                  style = "border-emerald-500/70 bg-emerald-500/15 text-emerald-100";
                } else if (isChosen && !isCorrect) {
                  style = "border-red-500/70 bg-red-500/15 text-red-100";
                } else {
                  style = "border-slate-800 bg-[#07111F] text-slate-500";
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={selectedIdx !== null}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm transition-colors ${
                    selectedIdx === null ? "cursor-pointer" : "cursor-default"
                  } ${style}`}
                >
                  <span>{opt}</span>
                  {selectedIdx !== null && isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  ) : null}
                  {selectedIdx !== null && isChosen && !isCorrect ? (
                    <XCircle className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {selectedIdx !== null ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-[#07111F] p-4 space-y-2 text-sm text-slate-300">
                <p className="text-xs font-semibold text-white">
                  {selectedIdx === current.correctIndex ? "Correct answer!" : "Not quite — here is why:"}
                </p>
                {language !== "ta" ? <p className="leading-relaxed">{current.explanationEn}</p> : null}
                {language === "ta" || language === "bilingual" ? (
                  <p className="leading-relaxed text-emerald-100/90">{current.explanationTa}</p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold text-[#07111F] hover:bg-emerald-400 transition-colors cursor-pointer"
              >
                <span>{qIndex + 1 >= questions.length ? "See Final Score" : "Next Question"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      )}

      {/* Recent attempts table */}
      {gamification.quizAttempts.length > 0 ? (
        <section className="rounded-xl border border-slate-800 bg-[#0C192B] p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-white">Recent Quiz History</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Difficulty</th>
                  <th className="py-2 px-3 text-right">Score</th>
                  <th className="py-2 px-3 text-right">Accuracy</th>
                  <th className="py-2 pl-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {[...gamification.quizAttempts].reverse().slice(0, 5).map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-3 capitalize text-slate-200">{a.difficulty}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-white tabular-nums">
                      {a.score}/{a.total}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-400 tabular-nums">
                      {a.percentage}%
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-slate-300 tabular-nums">
                      +{a.pointsEarned}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
