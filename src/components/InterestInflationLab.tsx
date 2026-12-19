import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AlertTriangle, Info, TrendingUp } from "lucide-react";
import type { CurrencyCode, LanguageMode } from "../types/moneywise";
import { formatCompactMoney, formatMoney, roundMoney } from "../utils/currency";

interface InterestInflationLabProps {
  baseIncome: number;
  currency: CurrencyCode;
  language: LanguageMode;
}

export function InterestInflationLab({
  baseIncome,
  currency,
  language,
}: InterestInflationLabProps) {
  const safeBase = Math.max(100, baseIncome);
  const [inflationRate, setInflationRate] = useState(8);
  const [years, setYears] = useState(3);
  const [loanInterestRate, setLoanInterestRate] = useState(14);
  const [missedPayments, setMissedPayments] = useState(1);

  const basketToday = roundMoney(safeBase * 0.6);
  const loanPrincipal = roundMoney(safeBase);

  const inflationData = useMemo(() => {
    return Array.from({ length: years + 1 }, (_, yr) => {
      const futureCost = roundMoney(basketToday * Math.pow(1 + inflationRate / 100, yr));
      return {
        year: yr === 0 ? "Today" : `Yr ${yr}`,
        cost: futureCost,
      };
    });
  }, [basketToday, inflationRate, years]);

  const finalBasketCost = inflationData[inflationData.length - 1]?.cost ?? basketToday;
  const buyingPowerPct = Math.round((basketToday / Math.max(1, finalBasketCost)) * 100);

  const loanStats = useMemo(() => {
    const simpleInterest = roundMoney(loanPrincipal * (loanInterestRate / 100) * years);
    const compoundTotal = roundMoney(loanPrincipal * Math.pow(1 + loanInterestRate / 100, years));
    const compoundInterest = roundMoney(compoundTotal - loanPrincipal);
    // Fictional assumption: each missed repayment adds a 5% late-payment penalty on original loan principal
    const penaltyTotal = roundMoney(loanPrincipal * 0.05 * missedPayments);
    const totalWithPenalties = roundMoney(compoundTotal + penaltyTotal);
    const defaultRisk =
      missedPayments >= 3
        ? { label: "High Default Risk", tone: "text-red-400", note: "3+ missed repayments typically trigger formal default notices, collections, and long-term credit score harm." }
        : missedPayments >= 1
        ? { label: "Caution · Late Penalties", tone: "text-amber-300", note: "Missed payments add late fees and keep compounding interest active. Speak with the lender early." }
        : { label: "On-Track Repayment", tone: "text-emerald-400", note: "Consistent on-time repayments avoid late penalties and protect credit standing." };

    return {
      simpleInterest,
      simpleTotal: roundMoney(loanPrincipal + simpleInterest),
      compoundInterest,
      compoundTotal,
      penaltyTotal,
      totalWithPenalties,
      defaultRisk,
    };
  }, [loanPrincipal, loanInterestRate, years, missedPayments]);

  const loanChartData = [
    { name: "Simple", total: loanStats.simpleTotal, fill: "#38BDF8" },
    { name: "Compound", total: loanStats.compoundTotal, fill: "#F59E0B" },
    { name: "+ Penalties", total: loanStats.totalWithPenalties, fill: "#EF4444" },
  ];

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0C192B] p-5 sm:p-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between border-b border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-400 inline-flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Interest, Inflation & Default Lab</span>
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-white">
            Explore Fictional Assumptions Live
          </h3>
          {language === "ta" || language === "bilingual" ? (
            <p className="text-xs text-emerald-200/85 mt-0.5">
              வட்டி, பணவீக்கம் மற்றும் தவணை தவறும் அபராதங்களை கீழே மாற்றிப் பாருங்கள் (மாதிரி அனுமானங்கள்).
            </p>
          ) : null}
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-sky-300 bg-sky-500/10 border border-sky-500/30 rounded-lg px-2.5 py-1.5 shrink-0">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Fictional educational rates</span>
        </span>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="lab-inf" className="text-slate-300 font-medium">Annual inflation</label>
            <span className="font-mono text-emerald-400 tabular-nums">{inflationRate}%</span>
          </div>
          <input
            id="lab-inf"
            type="range"
            min={2}
            max={14}
            step={1}
            value={inflationRate}
            onChange={(e) => setInflationRate(Number(e.target.value))}
            className="mw-slider"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="lab-yrs" className="text-slate-300 font-medium">Time horizon</label>
            <span className="font-mono text-white tabular-nums">{years} {years === 1 ? "year" : "years"}</span>
          </div>
          <input
            id="lab-yrs"
            type="range"
            min={1}
            max={10}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="mw-slider"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="lab-rate" className="text-slate-300 font-medium">Loan interest (APR)</label>
            <span className="font-mono text-amber-300 tabular-nums">{loanInterestRate}%</span>
          </div>
          <input
            id="lab-rate"
            type="range"
            min={6}
            max={24}
            step={1}
            value={loanInterestRate}
            onChange={(e) => setLoanInterestRate(Number(e.target.value))}
            className="mw-slider"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="lab-miss" className="text-slate-300 font-medium">Missed repayments</label>
            <span className="font-mono text-red-400 tabular-nums">{missedPayments} missed</span>
          </div>
          <input
            id="lab-miss"
            type="range"
            min={0}
            max={4}
            step={1}
            value={missedPayments}
            onChange={(e) => setMissedPayments(Number(e.target.value))}
            className="mw-slider"
          />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Inflation Basket Chart */}
        <div className="rounded-xl border border-slate-800 bg-[#07111F] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-white">Rising Basket Cost (Inflation)</h4>
              <p className="text-xs text-slate-400">
                {formatMoney(basketToday, currency)} today rises to{" "}
                <strong className="text-amber-300 font-mono">{formatMoney(finalBasketCost, currency)}</strong> in {years} yr{years === 1 ? "" : "s"}.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-300 tabular-nums shrink-0">
              {buyingPowerPct}% buying power left
            </span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inflationData} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis dataKey="year" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "#94A3B8", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactMoney(Number(v), currency)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A1525",
                    borderColor: "rgba(148,163,184,0.22)",
                    borderRadius: "8px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [formatMoney(Number(v), currency), "Basket cost"]}
                />
                <Bar dataKey="cost" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Simple vs Compound + Missed Repayments */}
        <div className="rounded-xl border border-slate-800 bg-[#07111F] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-white">Loan Cost: Simple vs Compound + Penalties</h4>
              <p className="text-xs text-slate-400">
                Simulated loan of {formatMoney(loanPrincipal, currency)} · 5% penalty per missed payment (fictional).
              </p>
            </div>
            <span className={`text-xs font-semibold shrink-0 ${loanStats.defaultRisk.tone}`}>
              {loanStats.defaultRisk.label}
            </span>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={loanChartData} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: "#94A3B8", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactMoney(Number(v), currency)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0A1525",
                    borderColor: "rgba(148,163,184,0.22)",
                    borderRadius: "8px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                  formatter={(v: unknown) => [formatMoney(Number(v), currency), "Total owed"]}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {loanChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Explicit comparison strip */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0A1525] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${loanStats.defaultRisk.tone}`} aria-hidden="true" />
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className={loanStats.defaultRisk.tone}>{loanStats.defaultRisk.label}:</strong>{" "}
            {loanStats.defaultRisk.note}
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs font-mono tabular-nums shrink-0 text-slate-200">
          <span>Simple: {formatCompactMoney(loanStats.simpleTotal, currency)}</span>
          <span className="text-amber-300">Compound: {formatCompactMoney(loanStats.compoundTotal, currency)}</span>
          <span className="text-red-400">With penalties: {formatCompactMoney(loanStats.totalWithPenalties, currency)}</span>
        </div>
      </div>
    </section>
  );
}
