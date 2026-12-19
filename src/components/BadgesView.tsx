import { useState } from "react";
import { Award, CheckCircle2, Lock, RotateCcw } from "lucide-react";
import type { BudgetMetrics, PersistedState, StoryId } from "../types/moneywise";
import { BADGES, getLevelInfo } from "../data/quizAndGuides";
import { STORIES } from "../data/stories";
import { formatMoney } from "../utils/currency";

interface BadgesViewProps {
  state: PersistedState;
  metrics: BudgetMetrics;
  onResetAll: () => void;
  onOpenStory: (id: StoryId) => void;
}

export function BadgesView({ state, metrics, onResetAll, onOpenStory }: BadgesViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const { gamification, profile } = state;
  const levelInfo = getLevelInfo(gamification.points);
  const unlockedIds = new Set(gamification.unlockedBadges);

  const unlockedCount = BADGES.filter((b) => unlockedIds.has(b.id) || b.isUnlocked(state, metrics)).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Badges & Learning Progress</h2>
          <p className="mt-1 text-sm text-slate-400">
            Earn points and unlock badges by balancing your budget, completing stories, passing quizzes, and exploring Tamil & English lessons.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0C192B] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-red-300 hover:border-red-500/40 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Progress</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white hover:bg-red-400 cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Level Banner */}
      <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
        <div className="md:col-span-7 space-y-2">
          <p className="text-xs font-medium text-emerald-400">Level {levelInfo.level} · Learner Standing</p>
          <h3 className="font-display text-2xl font-bold text-white">{levelInfo.title}</h3>
          <div className="pt-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Progress to next tier</span>
              <span className="font-mono text-white tabular-nums">
                {gamification.points} / {levelInfo.nextTarget} pts
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(5, Math.round(levelInfo.progressPct))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-5 grid grid-cols-3 gap-3 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 text-center">
          <div>
            <p className="font-mono text-xl font-bold text-emerald-400 tabular-nums">{gamification.points}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Total Points</p>
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-white tabular-nums">{unlockedCount}/{BADGES.length}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Badges</p>
          </div>
          <div>
            <p className="font-mono text-xl font-bold text-white tabular-nums">
              {Object.keys(gamification.completedStories).length}/4
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Stories</p>
          </div>
        </div>
      </section>

      {/* Achievement Badges Grid */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Achievement Badges</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BADGES.map((badge) => {
            const unlocked = unlockedIds.has(badge.id) || badge.isUnlocked(state, metrics);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 ${
                  unlocked
                    ? "border-emerald-500/45 bg-[#0C192B]"
                    : "border-slate-800 bg-[#0A1525]/70 opacity-75"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        unlocked ? "bg-emerald-500/15 text-emerald-400" : "bg-slate-800 text-slate-500"
                      }`}
                    >
                      {unlocked ? (
                        <Award className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      +{badge.pointsBonus} pts
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-white">{badge.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{badge.description}</p>
                </div>
                <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Unlocked
                    </span>
                  ) : (
                    <span>Goal: {badge.criteria}</span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Story Completion Matrix */}
      <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Story Completion Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                <th className="py-2.5 pr-4">Story</th>
                <th className="py-2.5 px-4">Difficulty</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Final Position</th>
                <th className="py-2.5 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {STORIES.map((story) => {
                const done = gamification.completedStories[story.id];
                return (
                  <tr key={story.id}>
                    <td className="py-3 pr-4 font-medium text-white">
                      {story.number}. {story.title}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-400 capitalize">{story.difficulty}</td>
                    <td className="py-3 px-4 text-xs">
                      {done ? (
                        <span className="text-emerald-400 font-medium">{done.endingTitle}</span>
                      ) : (
                        <span className="text-slate-500">Not completed</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-200 tabular-nums">
                      {done ? formatMoney(done.finalBalance, profile.currency) : "—"}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenStory(story.id)}
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer whitespace-nowrap"
                      >
                        {done ? "Replay" : "Play"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
