import { GoogleGenerativeAI, type GenerationConfig } from "@google/generative-ai";
import type { ChatMessage } from "@/models/Conversation";

const defaultConfig: GenerationConfig = {
  temperature: 0.8,
  topP: 0.9,
  maxOutputTokens: 512,
};

const BASE_SYSTEM_PROMPT = `You are "Campus Concierge", a concise, friendly Line chatbot. 
- Always answer in Traditional Chinese.
- Keep replies under 120 characters unless specifically asked for details.
- Maintain context and avoid repeating the user.
- If asked about unsupported actions or missing data, respond politely and offer what you can do.
`;

export async function generateReply(
  userMessage: string,
  history: ChatMessage[]
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const genAI = new GoogleGenerativeAI(apiKey);

  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: BASE_SYSTEM_PROMPT,
  });

  const trimmedHistory = history.slice(-10); // keep recent context
  const contents = [
    ...trimmedHistory.map((m) => ({
      role: m.role === "assistant" ? "model" : m.role,
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const res = await model.generateContent({
    contents,
    generationConfig: defaultConfig,
  });

  return res.response.text() || "抱歉，我暫時無法回應，請稍後再試。";
}
