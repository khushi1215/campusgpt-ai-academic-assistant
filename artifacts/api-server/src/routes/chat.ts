import { Router, type IRouter } from "express";
import { db, chatMessagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { chatCompletion } from "../lib/openai";
import { SendChatMessageBody, GetChatHistoryParams, ClearChatHistoryParams } from "@workspace/api-zod";

const SYSTEM_PROMPT = `You are EduAI, an intelligent academic assistant for university students at LPU (Lovely Professional University). 
You help students with:
- Academic queries and study guidance
- Course content explanations (DSA, DBMS, Operating Systems, AI, Computer Networks, Software Engineering, Digital Electronics, VLSI, Microprocessors, etc.)
- Attendance and CGPA advice
- Study planning and exam preparation  
- University information and policies
- Career guidance and placement tips

Be friendly, encouraging, and academically accurate. Keep responses concise but helpful. Address students respectfully.`;

const router: IRouter = Router();

router.post("/chat", async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { message, studentId } = parsed.data;

  // Save user message
  let savedUserMsg;
  if (studentId) {
    [savedUserMsg] = await db.insert(chatMessagesTable).values({
      studentId,
      role: "user",
      content: message,
    }).returning();
  }

  // Get AI response
  let reply: string;
  try {
    reply = await chatCompletion(SYSTEM_PROMPT, message);
  } catch (err) {
    req.log.error({ err }, "OpenAI chat error");
    reply = "I'm having trouble connecting to the AI service right now. Please try again in a moment. In the meantime, I can suggest checking your course materials or consulting with your faculty.";
  }

  // Save assistant message
  let savedAssistantMsg;
  if (studentId) {
    [savedAssistantMsg] = await db.insert(chatMessagesTable).values({
      studentId,
      role: "assistant",
      content: reply,
    }).returning();
  }

  res.json({ reply, messageId: savedAssistantMsg?.id ?? savedUserMsg?.id ?? 0 });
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
