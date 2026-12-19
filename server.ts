import dotenv from "dotenv";
import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

type LanguageMode = "en" | "ta" | "bilingual";

function sanitizeLanguage(value: unknown): LanguageMode {
  if (value === "ta" || value === "bilingual") return value;
  return "en";
}

function languageInstruction(lang: LanguageMode): string {
  if (lang === "ta") {
    return "Respond strictly in clear, simple, everyday Tamil (தமிழ்). Keep numbers and standard currency symbols clear and easy to read.";
  }
  if (lang === "bilingual") {
    return "Respond concisely with an English section first (labeled 'English:'), followed by a faithful, simple Tamil section (labeled 'தமிழ்:').";
  }
  return "Respond strictly in clear, simple, everyday English suitable for college students and beginners.";
}

const SAFETY_GUARDRAIL = `
You are MoneyWise's educational financial literacy tutor.
Strict educational boundaries:
- Explain financial literacy concepts clearly: budgeting, emergency reserves, irregular income, simple vs compound interest, inflation, purchasing power, and consequences of missed loan repayments / loan default.
- NEVER provide personalized investment advice, stock/crypto picks, tax advice, or specific loan/bank recommendations.
- Remind learners gently when helpful that MoneyWise uses simulated figures for education only.
- Keep answers structured, concise (under 200 words per language), encouraging, and free of jargon.
- Do not ask for or echo personal bank numbers, OTPs, PINs, or account credentials.
`.trim();

// Lightweight in-memory request limiter to protect API quota
const requestWindows = new Map<string, number[]>();
function isRateLimited(ip: string, limit = 25, windowMs = 60_000): boolean {
  const now = Date.now();
  const history = (requestWindows.get(ip) || []).filter((t) => now - t < windowMs);
  if (history.length >= limit) {
    requestWindows.set(ip, history);
    return true;
  }
  history.push(now);
  requestWindows.set(ip, history);
  return false;
}

function extractErrorDetails(err: unknown): { status: number; message: string; code: string } {
  const e = err as { status?: number; message?: string; code?: string };
  const rawMessage = typeof e?.message === "string" ? e.message : "AI service error";
  const status = typeof e?.status === "number" && e.status >= 400 && e.status < 600 ? e.status : 502;
  if (rawMessage.includes("API_KEY_INVALID") || status === 400) {
    return {
      status: 400,
      code: "API_KEY_INVALID",
      message: "Live AI key is invalid or misconfigured. Please check Settings > Secrets.",
    };
  }
  if (rawMessage.includes("PERMISSION_DENIED") || status === 403) {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      message: "Live AI access denied. Please verify your API key in Settings > Secrets.",
    };
  }
  if (rawMessage.includes("RESOURCE_EXHAUSTED") || status === 429) {
    return {
      status: 429,
      code: "RESOURCE_EXHAUSTED",
      message: "Live AI quota temporarily reached. Please try again later or check Settings > Secrets.",
    };
  }
  return {
    status,
    code: "UPSTREAM_ERROR",
    message: "Live AI assistant could not respond right now. Built-in educational guide is available instead.",
  };
}

async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "64kb" }));

  // Minimal health check (never exposes secret values)
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: getGeminiClient() !== null,
    });
  });

  // Educational explanation for a story decision
  app.post("/api/ai/explain", async (req: Request, res: Response) => {
    const clientIp = req.ip || "local";
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        source: "unavailable",
        code: "RATE_LIMITED",
        error: "Too many requests in a short window. Please wait a moment and try again.",
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        source: "unavailable",
        code: "NOT_CONFIGURED",
        error: "Live AI tutor is not configured in this environment. You can still read the built-in educational guide.",
      });
      return;
    }

    const storyTitle = clampString(req.body?.storyTitle, 120);
    const stepPrompt = clampString(req.body?.stepPrompt, 400);
    const choiceLabel = clampString(req.body?.choiceLabel, 200);
    const outcomeSummary = clampString(req.body?.outcomeSummary, 500);
    const currency = clampString(req.body?.currency, 10) || "INR";
    const incomeSummary = clampString(req.body?.incomeSummary, 160);
    const language = sanitizeLanguage(req.body?.language);

    if (!storyTitle || !choiceLabel) {
      res.status(400).json({
        source: "unavailable",
        code: "INVALID_INPUT",
        error: "Missing story context for explanation.",
      });
      return;
    }

    const userPrompt = [
      `Story: ${storyTitle}`,
      stepPrompt ? `Scenario: ${stepPrompt}` : "",
      `Learner's simulated choice: ${choiceLabel}`,
      outcomeSummary ? `Calculated outcome (using simulated/fictional assumptions where noted): ${outcomeSummary}` : "",
      incomeSummary ? `Learner's base budget context: ${incomeSummary} (${currency})` : "",
      "Explain in simple terms: (1) why this choice produced this outcome, (2) what practical financial habit it teaches, and (3) one reflection question for the learner.",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: userPrompt,
        system_instruction: `${SAFETY_GUARDRAIL}\n${languageInstruction(language)}`,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({
          source: "unavailable",
          code: "EMPTY_RESPONSE",
          error: "Live AI returned an empty response. Built-in educational guide is available.",
        });
        return;
      }

      res.json({
        source: "live",
        text,
        language,
      });
    } catch (err) {
      console.error("AI explain error:", err);
      const mapped = extractErrorDetails(err);
      res.status(mapped.status).json({
        source: "unavailable",
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  // Educational chat assistant supporting English, Tamil, and Bilingual
  app.post("/api/ai/chat", async (req: Request, res: Response) => {
    const clientIp = req.ip || "local";
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        source: "unavailable",
        code: "RATE_LIMITED",
        error: "Too many messages sent quickly. Please wait a minute and try again.",
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        source: "unavailable",
        code: "NOT_CONFIGURED",
        error: "Live AI tutor is not configured in this environment. Switch to the built-in educational guides or configure GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const message = clampString(req.body?.message, 600);
    const language = sanitizeLanguage(req.body?.language);
    const budgetContext = clampString(req.body?.budgetContext, 400);

    if (!message) {
      res.status(400).json({
        source: "unavailable",
        code: "INVALID_INPUT",
        error: "Please enter a financial literacy question.",
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
    const safeHistory = rawHistory
      .filter(
        (m: unknown): m is { role: "user" | "assistant"; text: string } =>
          typeof m === "object" &&
          m !== null &&
          ((m as { role?: unknown }).role === "user" || (m as { role?: unknown }).role === "assistant") &&
          typeof (m as { text?: unknown }).text === "string"
      )
      .map((m: { role: "user" | "assistant"; text: string }) => `${m.role === "user" ? "Learner" : "Tutor"}: ${clampString(m.text, 300)}`)
      .join("\n");

    const promptParts = [
      budgetContext ? `Optional simulated budget context (education only, do not give personalized investment or loan recommendations): ${budgetContext}` : "",
      safeHistory ? `Recent conversation:\n${safeHistory}` : "",
      `Learner question: ${message}`,
    ].filter(Boolean);

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: promptParts.join("\n\n"),
        system_instruction: `${SAFETY_GUARDRAIL}\n${languageInstruction(language)}`,
        generation_config: { thinking_level: "low" },
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({
          source: "unavailable",
          code: "EMPTY_RESPONSE",
          error: "Live AI returned an empty response. Built-in educational guides remain available.",
        });
        return;
      }

      res.json({
        source: "live",
        text,
        language,
      });
    } catch (err) {
      console.error("AI chat error:", err);
      const mapped = extractErrorDetails(err);
      res.status(mapped.status).json({
        source: "unavailable",
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MoneyWise server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start MoneyWise server:", err);
  process.exit(1);
});
