import { Router, type IRouter } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getOpenAIClient } from "../lib/openai";
import { SendChatMessageBody, GetChatHistoryParams, ClearChatHistoryParams } from "@workspace/api-zod";

function buildSystemPrompt(role?: string) {
  const roleCtx = role === "faculty"
    ? "The user is a FACULTY MEMBER. Help with teaching assistance, course material summarization, lesson planning, student performance insights, and pedagogy advice."
    : role === "admin"
    ? "The user is an ADMIN. Help with university system queries, user management guidance, and administrative tasks."
    : "The user is a STUDENT. Help with academic queries, study plans, exam preparation, CGPA improvement, attendance advice, and career planning.";

  return `You are CampusGPT, an AI-powered academic assistant for Lovely Professional University (LPU).

${roleCtx}

Capabilities:
- Answer academic questions clearly and accurately
- Explain concepts in simple terms with examples
- Help with assignments and problem-solving
- Provide exam preparation strategies and study schedules
- Give career guidance and placement tips
- Summarize and explain course topics (DSA, DBMS, OS, AI/ML, Networks, Software Engineering, Digital Electronics, VLSI, Microprocessors, etc.)
- Discuss university policies, timetables, and academic requirements

Style: Be friendly, encouraging, and concise. Use bullet points for structured answers. Address users respectfully.`;
}

const router: IRouter = Router();

router.post("/chat", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { message, studentId, role } = parsed.data as { message: string; studentId?: number; role?: string };
  const systemPrompt = buildSystemPrompt(role);

  if (studentId) {
    await db.insert(chatMessagesTable).values({
      studentId,
      role: "user",
      content: message,
    });
  }

  let reply: string;
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      max_tokens: 1500,
    });
    reply = response.choices[0]?.message?.content ?? "I couldn't generate a response. Please try again.";
  } catch (err) {
    req.log.error({ err }, "OpenAI chat error");
    reply = "I'm having trouble connecting to the AI service right now. Please try again in a moment.";
  }

  let savedAssistantMsg;
  if (studentId) {
    [savedAssistantMsg] = await db.insert(chatMessagesTable).values({
      studentId,
      role: "assistant",
      content: reply,
    }).returning();
  }

  res.json({ reply, messageId: savedAssistantMsg?.id ?? 0 });
});

router.get("/chat/history/:studentId", async (req, res): Promise<void> => {
  const params = GetChatHistoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const messages = await db.select().from(chatMessagesTable)
    .where(eq(chatMessagesTable.studentId, params.data.studentId))
    .orderBy(chatMessagesTable.createdAt);
  res.json(messages);
});

router.delete("/chat/history/:studentId", async (req, res): Promise<void> => {
  const params = ClearChatHistoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(chatMessagesTable).where(eq(chatMessagesTable.studentId, params.data.studentId));
  res.sendStatus(204);
});

export default router;
