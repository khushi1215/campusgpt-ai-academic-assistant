import { Router, type IRouter } from "express";
import { getOpenAIClient } from "../lib/openai";
import { GetCareerGuidanceBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/career/guidance", async (req, res): Promise<void> => {
  const parsed = GetCareerGuidanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { cgpa, department, interests, skills } = parsed.data;
  const interestStr = interests?.join(", ") ?? "technology and innovation";

  const prompt = `You are a career counselor for Indian university students. Generate career guidance for a ${department} student with CGPA: ${cgpa}, interests: ${interestStr}${skills ? `, current skills: ${skills}` : ""}.

IMPORTANT: All salary values MUST be in Indian Rupees (₹) as LPA (Lakhs Per Annum). Examples: "₹6 – ₹12 LPA", "₹10 – ₹20 LPA". Do NOT use USD.

Respond ONLY with valid JSON:
{
  "careerPaths": [
    {"title": "Software Engineer", "description": "...", "avgSalary": "₹8 – ₹20 LPA", "growthRate": "High"},
    {"title": "Data Scientist", "description": "...", "avgSalary": "₹10 – ₹25 LPA", "growthRate": "Very High"},
    {"title": "Cloud Engineer", "description": "...", "avgSalary": "₹10 – ₹18 LPA", "growthRate": "High"},
    {"title": "ML Engineer", "description": "...", "avgSalary": "₹12 – ₹28 LPA", "growthRate": "Very High"}
  ],
  "skillsToLearn": ["Python", "Data Structures", "System Design", "Cloud Computing"],
  "certifications": ["AWS Solutions Architect", "Google Cloud Professional", "TensorFlow Developer Certificate"],
  "resumeTips": ["Tip 1", "Tip 2", "Tip 3"],
  "overallAdvice": "Based on your profile..."
}`;

  let result;
  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a career counselor for Indian university students. Always respond with valid JSON. All salaries must be in ₹ LPA (Indian Rupees, Lakhs Per Annum)." },
        { role: "user", content: prompt },
      ],
      max_tokens: 1500,
      response_format: { type: "json_object" },
    });
    const raw = response.choices[0]?.message?.content ?? "";
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    result = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch {
    result = null;
  }

  if (!result) {
    const isCSE = department.toLowerCase().includes("computer") || department.toLowerCase().includes("cse");
    result = {
      careerPaths: isCSE ? [
        { title: "Software Engineer", description: "Build scalable software systems for top tech companies", avgSalary: "₹8 – ₹20 LPA", growthRate: "High" },
        { title: "Data Scientist", description: "Analyse complex datasets and build ML models", avgSalary: "₹10 – ₹25 LPA", growthRate: "Very High" },
        { title: "Cloud Engineer", description: "Design and manage cloud infrastructure at scale", avgSalary: "₹10 – ₹18 LPA", growthRate: "High" },
        { title: "Full Stack Developer", description: "Build end-to-end web applications", avgSalary: "₹8 – ₹16 LPA", growthRate: "High" },
      ] : [
        { title: "VLSI Engineer", description: "Design integrated circuits and chip architectures", avgSalary: "₹6 – ₹15 LPA", growthRate: "Moderate" },
        { title: "Embedded Systems Engineer", description: "Develop firmware for hardware systems", avgSalary: "₹6 – ₹14 LPA", growthRate: "Moderate" },
        { title: "IoT Engineer", description: "Build connected device ecosystems", avgSalary: "₹7 – ₹16 LPA", growthRate: "High" },
        { title: "Telecom Engineer", description: "Design and maintain communication networks", avgSalary: "₹7 – ₹14 LPA", growthRate: "Moderate" },
      ],
      skillsToLearn: isCSE
        ? ["Python", "Data Structures & Algorithms", "System Design", "React/Node.js", "Cloud Platforms"]
        : ["C/C++", "Embedded C", "PCB Design", "Signal Processing", "IoT Protocols"],
      certifications: isCSE
        ? ["AWS Solutions Architect", "Google Cloud Professional", "Meta Front-End Developer"]
        : ["Cisco CCNA", "ARM Cortex Certification", "National Instruments LabVIEW"],
      resumeTips: [
        "Highlight projects with real impact and measurable results",
        `${cgpa >= 7.5 ? "Feature your CGPA prominently — it's above 7.5" : "Focus more on projects and skills rather than CGPA"}`,
        "Include open-source contributions and hackathon wins",
        "Tailor your resume for each application",
      ],
      overallAdvice: `With a ${cgpa} CGPA in ${department}, you have solid opportunities ahead in the Indian job market. Focus on building practical skills through projects and internships. ${cgpa >= 8 ? "Your academic performance is excellent — leverage it for campus placements at top companies." : "Supplement your academics with strong project work to stand out in placements."}`,
    };
  }

  res.json(result);
});

export default router;
