import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

function getApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY;
  return key && key.trim().length > 0 ? key.trim() : undefined;
}

function createClients(apiKey: string) {
  // Shared default v1 client for conversational assistant (gemini-helium)
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // Dedicated v1beta client for Decisions API (gemini-decision-2)
  const decisionsAi = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // Dedicated v1beta client for Nano Banana 3 layered SVG (gemini-nano-banana-3)
  const imageBetaAi = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      timeout: 300_000,
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  return { ai, decisionsAi, imageBetaAi };
}

function extractErrorDetails(err: unknown): { status: number; message: string; code?: string } {
  if (err && typeof err === "object") {
    const e = err as { status?: number; code?: number; message?: string };
    const status =
      typeof e.status === "number" && e.status >= 400 && e.status < 600
        ? e.status
        : typeof e.code === "number" && e.code >= 400 && e.code < 600
          ? e.code
          : 500;
    const rawMessage =
      typeof e.message === "string" && e.message.trim().length > 0
        ? e.message
        : "Upstream Gemini API request failed.";

    // Check for invalid or disabled API key / service account
    if (
      status === 401 ||
      rawMessage.includes("ACCOUNT_STATE_INVALID") ||
      rawMessage.includes("UNAUTHENTICATED") ||
      rawMessage.includes("API_KEY_INVALID")
    ) {
      return {
        status: 401,
        code: "API_KEY_INVALID",
        message:
          "Your Gemini API key is inactive or invalid (service account disabled or revoked). Please check or replace GEMINI_API_KEY in Settings > Secrets.",
      };
    }

    if (status === 403 || rawMessage.includes("PERMISSION_DENIED")) {
      return {
        status: 403,
        code: "PERMISSION_DENIED",
        message:
          "Permission denied for this Gemini API key. Please verify your key in Settings > Secrets.",
      };
    }

    // Extract inner JSON message if SDK wrapped a JSON error body
    const jsonMatch = rawMessage.match(/\{[\s\S]*"message"\s*:\s*"([^"]+)"/);
    if (jsonMatch?.[1]) {
      return { status, message: jsonMatch[1] };
    }

    // Clean noisy SDK metadata wrapper
    if (rawMessage.includes("httpMeta")) {
      return {
        status,
        message: "Unable to complete Gemini API request. Please verify GEMINI_API_KEY in Settings > Secrets.",
      };
    }

    return { status, message: rawMessage };
  }
  return { status: 500, message: "Unexpected server error while calling Gemini API." };
}

const NECESSITY_RUBRIC = [
  "Impulse or treat: optional fun, cravings, or non-essential indulgence.",
  "Optional convenience: saves time or adds comfort, but easy to skip.",
  "Useful everyday: practical recurring spend that supports student life.",
  "Critical necessity: essential need like core meals, commute pass, telecom bill, or required academic material.",
];

const CATEGORY_MAP: Record<string, string> = {
  food: "Food",
  travel: "Travel",
  bills: "Bills",
  shopping: "Shopping",
  education: "Education",
  other: "Other",
};

const app = express();
app.use(express.json({ limit: "2mb" }));

// 1. SpendWise AI Assistant (Interactions API, gemini-helium)
app.post("/api/assistant", async (req, res) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.",
      });
      return;
    }

    const { message, history, context } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const safeBudget = Number(context?.monthlyBudget) || 0;
    const safeSpent = Number(context?.totalSpent) || 0;
    const safeRemaining = safeBudget - safeSpent;
    const safeTransactions = Array.isArray(context?.transactions) ? context.transactions.slice(0, 200) : [];
    const safeCategoryTotals =
      context?.categoryTotals && typeof context.categoryTotals === "object"
        ? context.categoryTotals
        : {};

    const systemInstruction = [
      "You are SpendWise AI, a calm, concise personal finance assistant built for an Indian student expense tracker.",
      "Always base every figure strictly on the live dashboard data provided below. Format all currency values in ₹ INR using Indian grouping (e.g., ₹2,400).",
      "Match the user's language naturally: if they ask in Hinglish or Hindi (Latin script), reply in warm, clear Hinglish; if they ask in English, reply in crisp English.",
      "Keep replies concise (3–6 short sentences or a compact list of 3–4 actionable points). Avoid unnecessary emojis or filler.",
      "Live Dashboard Snapshot:",
      JSON.stringify({
        monthlyBudgetINR: safeBudget,
        totalSpentINR: safeSpent,
        remainingBalanceINR: safeRemaining,
        monthlySavingsINR: Math.max(0, safeRemaining),
        transactionCount: safeTransactions.length,
        categoryTotalsINR: safeCategoryTotals,
        transactions: safeTransactions.map((t: Record<string, unknown>) => ({
          date: String(t.date ?? ""),
          category: String(t.category ?? ""),
          amountINR: Number(t.amount) || 0,
          note: String(t.note ?? ""),
          necessity: t.necessityLabel ? String(t.necessityLabel) : undefined,
        })),
      }),
    ].join("\n");

    const priorTurns = Array.isArray(history) ? history.slice(-8) : [];
    const transcriptLines = priorTurns
      .filter(
        (m: Record<string, unknown>) =>
          (m.role === "user" || m.role === "assistant") && typeof m.text === "string"
      )
      .map((m: Record<string, unknown>) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`);

    const userPrompt =
      transcriptLines.length > 0
        ? `Recent conversation:\n${transcriptLines.join("\n")}\n\nLatest question from User: ${message.trim()}`
        : message.trim();

    const { ai } = createClients(apiKey);
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: userPrompt,
      system_instruction: systemInstruction,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: "No text response returned by SpendWise AI." });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    console.error("[/api/assistant] error:", status, message);
    res.status(status).json({ error: message });
  }
});

// 2. Smart Expense Categorization & Necessity Scoring (Decisions API, gemini-decision-2, v1beta)
app.post("/api/classify", async (req, res) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.",
      });
      return;
    }

    const { note, amount, monthlyBudget } = req.body ?? {};
    if (typeof note !== "string" || note.trim().length < 2) {
      res.status(400).json({ error: "Enter a short expense note (at least 2 characters)." });
      return;
    }

    const numericAmount = Number(amount);
    const payload = {
      expenseNote: note.trim(),
      amountINR: Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : null,
      studentMonthlyBudgetINR: Number(monthlyBudget) || 15000,
    };

    const { decisionsAi } = createClients(apiKey);
    const result = await decisionsAi.decisions.create({
      model: "gemini-decision-2",
      input: [{ type: "text", text: JSON.stringify(payload) }],
      questions: {
        category: {
          type: "choice",
          instructions:
            "Which single SpendWise expense category best fits this Indian student expense note and amount?",
          criteria: {
            bills: "Mobile recharge, Wi-Fi, electricity, rent, subscriptions, utilities.",
            education: "Textbooks, tuition, exam fees, stationery, lab manuals, courses, printing.",
            food: "Chai, snacks, hostel mess, canteen, groceries, tiffin, restaurants, cafes, delivery.",
            other: "Entertainment, movies, outings, gifts, donations, or anything outside the other five categories.",
            shopping: "Clothing, shoes, electronics, room decor, personal care items, gadgets, online retail.",
            travel: "Metro card, bus pass, auto-rickshaw, cab, train tickets, fuel, parking.",
          },
        },
        is_essential: {
          type: "noul",
          instructions:
            "Is this expense an essential need for a student living on a monthly budget rather than discretionary spending?",
          criteria: {
            true_description:
              "Core meals, basic commute, mobile/internet bill, required academic supplies, or health essentials.",
            false_description:
              "Movies, treats, impulsive cafes, non-essential shopping, entertainment, or luxury upgrades.",
          },
        },
        necessity_score: {
          type: "score",
          instructions:
            "Rate the necessity of this expense for an Indian student on a ₹15,000 monthly budget.",
          criteria: NECESSITY_RUBRIC,
        },
      },
    });

    if (!result.answers) {
      res.status(400).json({
        error: "Unable to score this expense note. Try a clearer description.",
        feedback: result.prompt_feedback,
      });
      return;
    }

    const catAns = result.answers.category;
    const essAns = result.answers.is_essential;
    const scoreAns = result.answers.necessity_score;

    if (
      catAns?.type !== "choice" ||
      essAns?.type !== "noul" ||
      scoreAns?.type !== "score"
    ) {
      res.status(502).json({ error: "Incomplete decision response returned." });
      return;
    }

    const topScoreIdx = Object.entries(scoreAns.probabilities).sort(
      ([, a], [, b]) => b - a
    )[0]?.[0];

    const roundedLevel = Math.min(
      NECESSITY_RUBRIC.length - 1,
      Math.max(0, Math.round(scoreAns.score))
    );

    const shortLabels = [
      "Impulse / Treat",
      "Optional convenience",
      "Useful everyday",
      "Critical necessity",
    ];

    res.json({
      category: CATEGORY_MAP[catAns.choice] ?? "Other",
      categoryConfidence: catAns.confidence,
      categoryProbabilities: Object.fromEntries(
        Object.entries(catAns.probabilities).map(([k, v]) => [CATEGORY_MAP[k] ?? k, v])
      ),
      isEssential: essAns.noul >= 0.5,
      essentialProbability: essAns.noul,
      essentialConfidence: essAns.confidence,
      necessityScore: scoreAns.score,
      necessityLevel: roundedLevel,
      necessityLabel: shortLabels[roundedLevel],
      necessityTopDescription: topScoreIdx ? scoreAns.legend[topScoreIdx] : NECESSITY_RUBRIC[roundedLevel],
      necessityConfidence: scoreAns.confidence,
    });
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    console.error("[/api/classify] error:", status, message);
    res.status(status).json({ error: message });
  }
});

// 3. Editable Layered SVG Badge Generator (Nano Banana 3, v1beta, svg_layering)
app.post("/api/badge-svg", async (req, res) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: "GEMINI_API_KEY is not configured. Please select a billing-enabled API key in Settings > Secrets.",
      });
      return;
    }

    const { category, prompt } = req.body ?? {};
    const safeCategory = typeof category === "string" ? category.trim() : "Category";
    const safePrompt =
      typeof prompt === "string" && prompt.trim().length > 0
        ? prompt.trim()
        : `Minimalist botanical badge emblem for ${safeCategory} expense category in sage #E6F2EC and deep forest emerald #1B5E43 with crisp clean vector layers and a short label "${safeCategory}".`;

    const { imageBetaAi } = createClients(apiKey);
    const interaction = await imageBetaAi.interactions.create({
      model: "gemini-nano-banana-3",
      input: [
        {
          type: "text",
          text: `${safePrompt} Design a square minimalist flat botanical emblem with distinct named <g> vector layers (background circle, leaf wreath, central icon, accent stem, label text).`,
        },
      ],
      generation_config: {
        image_config: { task: "svg_layering" },
        thinking_level: "medium",
      },
      store: false,
    });

    let svgText: string | undefined;
    let previewDataUrl: string | undefined;

    for (const step of interaction.steps ?? []) {
      if (step.type === "model_output") {
        for (const block of step.content ?? []) {
          if (block.type === "image" && block.data) {
            if (block.mime_type === "image/svg+xml") {
              svgText = Buffer.from(block.data, "base64").toString("utf-8");
            } else if (block.mime_type?.startsWith("image/")) {
              previewDataUrl = `data:${block.mime_type};base64,${block.data}`;
            }
          }
        }
      }
    }

    if (!svgText && interaction.output_image?.data && interaction.output_image.mime_type === "image/svg+xml") {
      svgText = Buffer.from(interaction.output_image.data, "base64").toString("utf-8");
    }

    if (!svgText) {
      res.status(502).json({
        error: "No layered SVG was returned. Verify your paid API key supports gemini-nano-banana-3.",
      });
      return;
    }

    res.json({ svg: svgText, previewDataUrl });
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    console.error("[/api/badge-svg] error:", status, message);
    const friendly =
      status === 403 || status === 429
        ? "AI layered SVG generation requires a billing-enabled API key. Select a paid key in Settings > Secrets, or customize the included botanical starter layers below."
        : message;
    res.status(status).json({ error: friendly });
  }
});

async function startServer() {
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
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SpendWise server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start SpendWise server:", err);
  process.exit(1);
});
