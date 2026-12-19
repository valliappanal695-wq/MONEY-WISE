import { useState } from "react";
import {
  CheckCircle2,
  Compass,
  Cpu,
  Globe2,
  Layers,
  Lightbulb,
  Building2,
  Users,
  ArrowRight,
} from "lucide-react";
import type { AppView } from "../types/moneywise";

interface OverviewViewProps {
  onNavigate: (view: AppView) => void;
}

const CRITERIA = [
  {
    num: "01",
    id: "ui-ux",
    title: "UI and UX Usability",
    icon: Compass,
    headline: "Fintech clarity combined with accessible, game-style learning.",
    points: [
      "Dark navy, emerald green, and crisp white visual hierarchy with tabular financial numerals.",
      "Single-elevation card layout, responsive sidebar/drawer navigation, and keyboard-accessible controls.",
      "Clear text + icon pairing for budget warnings, deficits, and story outcomes (never color alone).",
      "Onboarding requires zero bank info, passwords, or fixed salary limits.",
    ],
  },
  {
    num: "02",
    id: "problem",
    title: "Problem Understanding",
    icon: Users,
    headline: "Practical financial literacy lags behind everyday money pressure.",
    points: [
      "Students, young adults, and irregular-income earners often learn budgeting, debt, and inflation only after costly mistakes.",
      "MoneyWise directly targets six core gaps: poor budgeting awareness, unexpected expenses, irregular/seasonal income, inflation, compounding interest, and loan repayment/default risk.",
      "Every scenario translates abstract terms into concrete consequences using the learner's own entered income.",
    ],
  },
  {
    num: "03",
    id: "innovation",
    title: "Innovation and Creativity",
    icon: Lightbulb,
    headline: "Dynamic story-driven simulation instead of a passive calculator.",
    points: [
      "Four playable branching stories adapt mathematically to any positive income amount (e.g., ₹1,500 or ₹50,000).",
      "Clear separation of learner inputs vs. transparently labeled fictional scenario assumptions.",
      "Bilingual English & Tamil (தமிழ்) explanations powered by live server-side AI with honest offline built-in guides.",
      "Gamified rewards (points, levels, badges, difficulty quizzes) reinforce cautious habits rather than risky bets.",
    ],
  },
  {
    num: "04",
    id: "technical",
    title: "Technical Implementation",
    icon: Cpu,
    headline: "Modular full-stack TypeScript architecture built for reliability.",
    points: [
      "React 19, TypeScript, Tailwind CSS v4, Recharts interactive visualizations, and Express full-stack server.",
      "Server-side Gemini API proxy (/api/ai/explain & /api/ai/chat) using @google/genai Interactions API with strict educational guardrails and rate limiting.",
      "Honest degradation: if live AI is unavailable, responses transparently show verified Built-in Educational Guides rather than fake AI outputs.",
      "Input validation, local persistence, zero-broken-image fallbacks, and real-time budget math across all views.",
    ],
  },
  {
    num: "05",
    id: "impact",
    title: "Real-World Impact",
    icon: Globe2,
    headline: "Safe practice space for vulnerable and first-time earners.",
    points: [
      "Designed for college students managing allowances, young adults earning first salaries, beginners, and gig/seasonal workers.",
      "Highlights the real consequences of missed EMIs and loan default before learners sign credit agreements.",
      "English + Tamil support removes language barriers for regional learners across India.",
    ],
  },
  {
    num: "06",
    id: "business",
    title: "Business Potential",
    icon: Building2,
    headline: "Clear institutional licensing pathway for education ecosystems.",
    points: [
      "Primary customers: schools, colleges, NGOs, youth skilling centers, and financial literacy programs.",
      "Free student simulator tier paired with future institutional licensing for classrooms and cohort tracking.",
      "Zero real-money custody keeps regulatory friction low while delivering measurable curriculum engagement.",
    ],
  },
  {
    num: "07",
    id: "scalability",
    title: "Scalability",
    icon: Layers,
    headline: "Modular schemas ready for languages, stories, and institutions.",
    points: [
      "Declarative story definitions allow adding new modules (e.g., Digital Scam Awareness, Insurance Basics, Small Business Cashflow) with minimal code.",
      "Language packs cleanly extend beyond English & Tamil to Hindi, Telugu, Malayalam, Kannada, and Bengali.",
      "Architecture supports future educator dashboards, learner cohorts, difficulty tracks, and cloud-synced institutional accounts.",
    ],
  },
];

const LICENSING_MODEL = [
  {
    audience: "For individual learners",
    tier: "Free Explorer",
    model: "₹0 · Open access",
    includes: "Personal budget tool, all 4 stories, quizzes, badges, English & Tamil guides",
  },
  {
    audience: "For schools & colleges",
    tier: "Campus License",
    model: "Annual per-institution subscription (future)",
    includes: "Custom campus scenarios, facilitator lesson kits, classroom progress exports",
  },
  {
    audience: "For NGOs & literacy programs",
    tier: "Partner Program",
    model: "Tiered cohort licensing (future)",
    includes: "Additional regional languages, custom local currency presets, impact reporting",
  },
];

export function OverviewView({ onNavigate }: OverviewViewProps) {
  const [selectedId, setSelectedId] = useState("ui-ux");
  const selected = CRITERIA.find((c) => c.id === selectedId) ?? CRITERIA[0];

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="space-y-3 border-b border-slate-800 pb-6">
        <p className="text-xs font-medium text-emerald-400">HackDay 2.0 · FIN02 · Judges Presentation</p>
        <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl" style={{ textWrap: "balance" }}>
          MoneyWise: Evaluation Criteria & Vision
        </h2>
        <p className="max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
          MoneyWise solves a foundational gap in financial education: learners read definitions, yet rarely get to experience how everyday decisions affect future budgets, emergencies, seasonal cycles, inflation, and loans.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate("stories")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-[#07111F] hover:bg-emerald-400 cursor-pointer"
          >
            <span>Try Interactive Stories</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="rounded-lg border border-slate-700 bg-[#0C192B] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-[#15253D] cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </section>

      {/* Interactive 7 Criteria Spotlight */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2">
          {CRITERIA.map((item) => {
            const Icon = item.icon;
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-emerald-500/60 bg-emerald-500/10 text-white"
                    : "border-slate-800 bg-[#0C192B] text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                <span className="font-mono text-xs text-emerald-400 tabular-nums shrink-0">{item.num}</span>
                <Icon className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="text-sm font-semibold truncate">{item.title}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0C192B] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="font-mono text-xs text-emerald-400">Criterion {selected.num} of 07</p>
            <h3 className="font-display text-2xl font-bold text-white">{selected.title}</h3>
            <p className="text-base font-medium text-slate-200">{selected.headline}</p>
            <ul className="space-y-3 pt-2">
              {selected.points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-slate-500 border-t border-slate-800 pt-4">
            Click through all seven criteria on the left to inspect MoneyWise&apos;s solution, implementation, and roadmap.
          </p>
        </div>
      </section>

      {/* Problem-to-Solution Summary Table */}
      <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-white">Six Financial Gaps Addressed</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Poor Budgeting Awareness", "Live Personal Budget Manager with real-time deficit alerts and category editing."],
            ["Unexpected Expenses", "Story 2 demonstrates emergency buffers versus costly urgent borrowing."],
            ["Irregular Income", "Story 3 models 150% peak to 50% lean seasonal waves and reserve smoothing."],
            ["Inflation Erosion", "Story 4 calculates rising everyday basket prices over 3 simulated years."],
            ["Interest Mechanics", "Compares simple vs. compounding debt costs based on user income."],
            ["Loan Default Risk", "Shows late penalties, credit standing harm, and proactive lender communication."],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-xl border border-slate-800/80 bg-[#07111F] p-4 space-y-1.5">
              <h4 className="font-display text-sm font-semibold text-white">{title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Business Potential Section */}
      <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 space-y-5">
        <div>
          <p className="text-xs font-medium text-emerald-400">Business Potential</p>
          <h3 className="mt-1 font-display text-xl font-bold text-white">Institutional Reach & Subscription Model</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Designed to scale beyond individual students into structured educational programs without collecting real money or handling banking credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Schools", "Interactive personal finance workshops for middle & high school students."],
            ["Colleges & Universities", "First-year orientation modules covering allowances, budgets, and education loans."],
            ["Educational Organisations", "Ready-to-run bilingual simulation toolkits for youth skilling cohorts."],
            ["Financial Literacy Programmes", "Practical scenario drills for NGOs, rural camps, and community centers."],
          ].map(([org, desc]) => (
            <div key={org} className="rounded-xl border border-slate-800/80 bg-[#07111F] p-4 space-y-1.5">
              <h4 className="font-display text-sm font-semibold text-white">{org}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto pt-1">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                <th className="py-2.5 pr-4">Target Segment</th>
                <th className="py-2.5 px-4">Plan Concept</th>
                <th className="py-2.5 px-4">Licensing Model</th>
                <th className="py-2.5 pl-4">Planned Capabilities</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {LICENSING_MODEL.map((row) => (
                <tr key={row.tier}>
                  <td className="py-3.5 pr-4 font-medium text-white">{row.audience}</td>
                  <td className="py-3.5 px-4 text-emerald-400 font-medium">{row.tier}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">{row.model}</td>
                  <td className="py-3.5 pl-4 text-xs text-slate-400">{row.includes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-500">
          Note: Subscription and licensing tiers represent a future business opportunity; no live billing or payments exist in this educational prototype.
        </p>
      </section>

      {/* Scalability & Future Scope Section */}
      <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 space-y-5">
        <div>
          <p className="text-xs font-medium text-emerald-400">Scalability & Future Scope</p>
          <h3 className="mt-1 font-display text-xl font-bold text-white">Modular Roadmap for Growth</h3>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            MoneyWise&apos;s declarative story schemas, dynamic currency engine, and bilingual prompt architecture make future expansion straightforward.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Additional Indian Languages", "Extend beyond English and Tamil (தமிழ்) to Hindi, Telugu, Malayalam, Kannada, Marathi, and Bengali."],
            ["More Financial Stories", "Add UPI & digital scam safety, first-job tax basics, micro-insurance, and small-business cashflow simulations."],
            ["Adaptive Learning Levels", "Separate tracks for school students, college earners, families, and irregular/gig-income workers."],
            ["Institutional Dashboards", "Educator views for cohort completion, topic accuracy trends, and downloadable learning summaries."],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-xl border border-slate-800/80 bg-[#07111F] p-4 space-y-1.5">
              <h4 className="font-display text-sm font-semibold text-white">{title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Complete 7-Criteria Judges Quick Matrix */}
      <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-6 space-y-4">
        <div>
          <p className="text-xs font-medium text-emerald-400">Judges Quick Reference</p>
          <h3 className="mt-1 font-display text-lg font-bold text-white">All Seven Evaluation Criteria at a Glance</h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CRITERIA.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedId(c.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-left rounded-xl border border-slate-800 bg-[#07111F] p-4 hover:border-emerald-500/50 transition-colors cursor-pointer space-y-1"
            >
              <p className="font-mono text-[11px] text-emerald-400 tabular-nums">Criterion {c.num}</p>
              <p className="font-display text-sm font-semibold text-white">{c.title}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{c.headline}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
