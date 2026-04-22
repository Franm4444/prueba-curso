import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import * as dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const APP_CONFIG = { modelName: 'gemini-3.1-pro-preview' };

async function run() {
  const chatSession = ai.chats.create({
    model: APP_CONFIG.modelName,
    config: {
      systemInstruction: "test",
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    }
  });

  try {
    const stream = await chatSession.sendMessageStream({ message: "Hello" });
    for await (const chunk of stream) {
      console.log(chunk.text);
    }
  } catch(e) {
    console.error("ERROR CAUGHT:");
    console.error(e);
  }
}
run();
