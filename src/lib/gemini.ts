import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { APP_CONFIG, SYSTEM_PROMPT } from "../config";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

let chatSession: any = null;

export async function* sendMessageStream(text: string) {
  if (!chatSession) {
    chatSession = ai.chats.create({
      model: APP_CONFIG.modelName,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      }
    });
  }

  try {
    const responseStream = await chatSession.sendMessageStream({ message: text });
    for await (const chunk of responseStream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("No se pudo conectar con el servidor.");
  }
}
