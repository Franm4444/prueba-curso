import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { APP_CONFIG, SYSTEM_PROMPT } from "../config";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

let conversationHistory: any[] = [];

export async function* sendMessageStream(text: string) {
  conversationHistory.push({
    role: "user",
    parts: [{ text }],
  });

  try {
    const responseStream = await ai.models.generateContentStream({
      model: APP_CONFIG.modelName,
      contents: conversationHistory,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    let fullResponse = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullResponse += chunk.text;
        yield chunk.text;
      }
    }

    conversationHistory.push({
      role: "model",
      parts: [{ text: fullResponse }],
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    // Para ver el error detallado, lo devolvemos temporalmente
    throw new Error(error?.message || "No se pudo conectar con el servidor.");
  }
}
