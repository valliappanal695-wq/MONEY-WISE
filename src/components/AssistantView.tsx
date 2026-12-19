import React, { useState, useRef, useEffect } from "react";
import { Send, Loader2, ShieldAlert, BookOpen, Sparkles } from "lucide-react";
import type {
  AssistantMessage,
  BudgetMetrics,
  LanguageMode,
  UserProfile,
} from "../types/moneywise";
import { BUILT_IN_GUIDES, matchBuiltInGuide } from "../data/quizAndGuides";
import { formatMoney, getFrequencyLabel } from "../utils/currency";
import { SimpleRichText } from "./SimpleRichText";

interface AssistantViewProps {
  profile: UserProfile;
  metrics: BudgetMetrics;
  onLanguageUsed: (lang: LanguageMode) => void;
  onQuestionAsked: () => void;
}

export function AssistantView({
  profile,
  metrics,
  onLanguageUsed,
  onQuestionAsked,
}: AssistantViewProps) {
  const [language, setLanguage] = useState<LanguageMode>(profile.preferredLanguage);
  const [includeBudgetContext, setIncludeBudgetContext] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<"checking" | "live" | "offline">("checking");
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      source: "guide",
      language: profile.preferredLanguage,
      timestamp: new Date().toISOString(),
      text:
        profile.preferredLanguage === "ta"
          ? "வணக்கம்! நான் MoneyWise கற்றல் உதவியாளர். வரவு-செலவு, அவசரகால நிதி, மாறுபடும் வருமானம், வட்டி, பணவீக்கம், கடன் தவணை தவறுவதன் விளைவுகள் ஆகியவற்றை எளிய தமிழில் கேட்கலாம். தனிப்பட்ட முதலீடு அல்லது கடன் பரிந்துரைகளை நான் வழங்கமாட்டேன்."
          : "Hello! I am your MoneyWise educational learning tutor. Ask me about budgeting, emergency reserves, seasonal income, simple vs compound interest, inflation, or the consequences of loan default in simple English or Tamil. I provide education only — never personalized investment or loan recommendations.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { aiConfigured?: boolean }) => {
        if (active) setAiStatus(d.aiConfigured ? "live" : "offline");
      })
      .catch(() => {
        if (active) setAiStatus("offline");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleLangChange = (lang: LanguageMode) => {
    setLanguage(lang);
    onLanguageUsed(lang);
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      language,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    onQuestionAsked();
    onLanguageUsed(language);

    const budgetContext = includeBudgetContext
      ? `Income: ${formatMoney(profile.incomeAmount, profile.currency)} (${getFrequencyLabel(profile.incomeFrequency, profile.customFrequencyDays)}), Expenses: ${formatMoney(metrics.totalExpenses, profile.currency)}, Savings allocation: ${formatMoney(metrics.savingsAllocation, profile.currency)}, Remaining balance: ${formatMoney(metrics.remainingBalance, profile.currency)}`
      : "";

    const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language,
          budgetContext,
          history,
        }),
      });
      const data = (await res.json()) as { source?: string; text?: string; error?: string };
      const liveText = data.text;
      if (res.ok && data.source === "live" && liveText) {
        setAiStatus("live");
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            source: "live",
            language,
            text: liveText,
            timestamp: new Date().toISOString(),
          },
        ]);
      } else {
        setAiStatus("offline");
        const guide = matchBuiltInGuide(trimmed);
        const guideText =
          language === "ta"
            ? guide.ta
            : language === "bilingual"
            ? `English:\n${guide.en}\n\nதமிழ்:\n${guide.ta}`
            : guide.en;
        setMessages((prev) => [
          ...prev,
          {
            id: `g-${Date.now()}`,
            role: "assistant",
            source: "guide",
            language,
            text: guideText,
            note: data.error || "Live AI unavailable — showing verified built-in educational guide instead (not live AI output).",
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setAiStatus("offline");
      const guide = matchBuiltInGuide(trimmed);
      const guideText =
        language === "ta"
          ? guide.ta
          : language === "bilingual"
          ? `English:\n${guide.en}\n\nதமிழ்:\n${guide.ta}`
          : guide.en;
      setMessages((prev) => [
        ...prev,
        {
          id: `g-${Date.now()}`,
          role: "assistant",
          source: "guide",
          language,
          text: guideText,
          note: "Network issue reaching live AI — showing built-in educational guide instead.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">AI Financial Learning Tutor</h2>
          <p className="mt-1 text-sm text-slate-400">
            Learn concepts in simple English, Tamil (தமிழ்), or Bilingual mode.
            {aiStatus === "live"
              ? " Live AI tutor is available."
              : aiStatus === "offline"
              ? " Live AI is currently unavailable — built-in educational guides remain active and clearly labeled."
              : ""}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0C192B] p-1 border border-slate-800 self-start sm:self-auto">
          {(
            [
              { id: "en", label: "English" },
              { id: "ta", label: "தமிழ்" },
              { id: "bilingual", label: "Bilingual" },
            ] as Array<{ id: LanguageMode; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleLangChange(opt.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                language === opt.id ? "bg-emerald-500 text-[#07111F]" : "text-slate-300 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Educational boundary notice */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#0C192B] px-4 py-3 text-xs text-slate-300">
        <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Educational literacy only. MoneyWise never gives personalized investment recommendations, stock tips, or specific loan approvals. Responses clearly indicate whether they came from Live AI or Built-in Educational Guides.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Chat Column */}
        <section className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-800 bg-[#0C192B] overflow-hidden min-h-[520px] max-h-[680px]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-3">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeBudgetContext}
                onChange={(e) => setIncludeBudgetContext(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-600 bg-[#07111F] text-emerald-500"
              />
              <span>Include my simulated budget summary ({formatMoney(profile.incomeAmount, profile.currency)})</span>
            </label>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-emerald-500 text-[#07111F] font-medium"
                      : "bg-[#07111F] border border-slate-800 text-slate-200"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                      {msg.source === "live" ? (
                        <>
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>Live AI Tutor</span>
                        </>
                      ) : (
                        <>
                          <BookOpen className="h-3 w-3 text-sky-400" aria-hidden="true" />
                          <span className="text-sky-400">Built-in Educational Guide</span>
                        </>
                      )}
                    </div>
                  ) : null}
                  {msg.role === "assistant" ? (
                    <SimpleRichText text={msg.text} className="text-sm text-slate-200" />
                  ) : (
                    <p>{msg.text}</p>
                  )}
                  {msg.note ? (
                    <p className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-amber-300/85">
                      {msg.note}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}

            {loading ? (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-400" aria-hidden="true" />
                <span>Preparing educational explanation...</span>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-slate-800 p-3 flex gap-2 bg-[#0A1525]">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "ta"
                  ? "நிதி சார்ந்த கேள்வியை தமிழில் அல்லது ஆங்கிலத்தில் கேளுங்கள்..."
                  : "Ask a financial literacy question (e.g., How does inflation affect savings?)..."
              }
              maxLength={500}
              className="flex-1 rounded-lg border border-slate-700 bg-[#07111F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#07111F] hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>
        </section>

        {/* Quick Topic Prompts */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0C192B] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Explore Core Concepts</h3>
            <p className="text-xs text-slate-400">
              Click any topic to ask right away in {language === "ta" ? "Tamil" : language === "bilingual" ? "English + Tamil" : "English"}.
            </p>
            <div className="space-y-2">
              {BUILT_IN_GUIDES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(g.label)}
                  className="w-full text-left rounded-lg border border-slate-800 bg-[#07111F] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
