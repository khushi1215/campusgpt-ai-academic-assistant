import { Router, type IRouter } from "express";
import { chatCompletion } from "../lib/openai";
import { GetAcademicGuidanceBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/academic/guidance", async (req, res): Promise<void> => {
  const parsed = GetAcademicGuidanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { cgpa, attendance, department, concerns } = parsed.data;

  const prompt = `You are an expert academic counselor. Generate a personalized academic guidance plan for a ${department} student with CGPA: ${cgpa} and attendance: ${attendance}%.
${concerns ? `Student's concerns: ${concerns}` : ""}

Respond ONLY with valid JSON in this exact format:
{
  "timetable": [
    {"day": "Monday", "time": "9:00 AM - 11:00 AM", "subject": "Data Structures", "activity": "Practice problems"},
    {"day": "Monday", "time": "2:00 PM - 4:00 PM", "subject": "DBMS", "activity": "Revision"},
    {"day": "Tuesday", "time": "9:00 AM - 11:00 AM", "subject": "Operating Systems", "activity": "Chapter review"},
    {"day": "Wednesday", "time": "10:00 AM - 12:00 PM", "subject": "Computer Networks", "activity": "Mock tests"},
    {"day": "Thursday", "time": "9:00 AM - 11:00 AM", "subject": "AI & ML", "activity": "Project work"},
    {"day": "Friday", "time": "2:00 PM - 4:00 PM", "subject": "Software Engineering", "activity": "Assignment completion"}
  ],
  "examStrategy": "Focus on past papers and time management...",
  "improvementTips": ["Tip 1", "Tip 2", "Tip 3", "Tip 4"],
  "overallAdvice": "Overall guidance based on your profile..."
}`;

  let result;
  try {
    const raw = await chatCompletion("You are an academic counselor. Always respond with valid JSON.", prompt);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch {
    result = null;
  }

  if (!result) {
    // Fallback response
    result = {
      timetable: [
        { day: "Monday", time: "9:00 AM - 11:00 AM", subject: "Core Subject 1", activity: "Theory revision" },
        { day: "Tuesday", time: "10:00 AM - 12:00 PM", subject: "Core Subject 2", activity: "Practice problems" },
        { day: "Wednesday", time: "2:00 PM - 4:00 PM", subject: "Core Subject 3", activity: "Lab work" },
        { day: "Thursday", time: "9:00 AM - 11:00 AM", subject: "Elective", activity: "Assignment" },
        { day: "Friday", time: "3:00 PM - 5:00 PM", subject: "Review", activity: "Mock test" },
      ],
      examStrategy: `Based on your CGPA of ${cgpa}, focus on strengthening weak topics first. ${attendance < 75 ? "Improve attendance immediately as it affects your final grades." : "Maintain your good attendance."}`,
      improvementTips: [
        cgpa < 7 ? "Target improvement of at least 0.5 CGPA per semester" : "Maintain your CGPA above 8.0",
        "Join study groups for difficult subjects",
        "Complete all assignments before deadlines",
        attendance < 75 ? "Attend all classes — attendance below 75% can bar you from exams" : "Keep up your excellent attendance",
      ],
      overallAdvice: `As a ${department} student with ${cgpa} CGPA and ${attendance}% attendance, focus on consistent daily study habits. ${cgpa < 6.5 ? "Seek additional help from faculty during office hours." : "You are on a good track — aim for excellence."}`,
    };
  }

  res.json(result);
});

export default router;
