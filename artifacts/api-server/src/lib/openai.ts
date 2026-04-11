import OpenAI from "openai";

let _client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!_client) {
    const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
    const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY ?? process.env.OPENAI_API_KEY ?? "placeholder";
    _client = new OpenAI({
      apiKey,
      ...(baseURL ? { baseURL } : {}),
    });
  }
  return _client;
}

export async function chatCompletion(
  systemPrompt: string,
  userMessage: string,
  model = "gpt-4o-mini"
): Promise<string> {
  const client = getOpenAIClient();
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    max_tokens: 1500,
  });
  return response.choices[0]?.message?.content ?? "I couldn't generate a response. Please try again.";
}

export async function summarizeText(text: string): Promise<{ summary: string; keyPoints: string[] }> {
  const client = getOpenAIClient();
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an expert academic summarizer. Summarize the given text concisely and extract the key points. 
        Respond ONLY with valid JSON in this exact format:
        {"summary": "...", "keyPoints": ["point1", "point2", "point3"]}`,
      },
      {
        role: "user",
        content: `Summarize this text:\n\n${text.slice(0, 8000)}`,
      },
    ],
    max_tokens: 1000,
    response_format: { type: "json_object" },
  });
  const content = response.choices[0]?.message?.content ?? '{"summary":"","keyPoints":[]}';
  try {
    const parsed = JSON.parse(content);
    return {
      summary: parsed.summary ?? "",
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
    };
  } catch {
    return { summary: content, keyPoints: [] };
  }
}
