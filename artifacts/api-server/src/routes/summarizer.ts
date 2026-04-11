import { Router, type IRouter } from "express";
import { summarizeText as aiSummarize } from "../lib/openai";
import { SummarizeTextBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/summarize", async (req, res): Promise<void> => {
  const parsed = SummarizeTextBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { text } = parsed.data;
  const originalWordCount = text.split(/\s+/).filter(Boolean).length;

  let summary: string;
  let keyPoints: string[];

  try {
    const result = await aiSummarize(text);
    summary = result.summary;
    keyPoints = result.keyPoints;
  } catch (err) {
    req.log.error({ err }, "Summarization error");
    // Fallback: simple extractive summary
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
    summary = sentences.slice(0, 3).join(". ") + ".";
    keyPoints = sentences.slice(0, 5).map(s => s.trim()).filter(Boolean);
  }

  const summaryWordCount = summary.split(/\s+/).filter(Boolean).length;
  const reductionPercent = originalWordCount > 0
    ? Math.round(((originalWordCount - summaryWordCount) / originalWordCount) * 100)
    : 0;

  res.json({
    summary,
    keyPoints,
    originalWordCount,
    summaryWordCount,
    reductionPercent: Math.max(0, reductionPercent),
  });
});

export default router;
