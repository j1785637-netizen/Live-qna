import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateAiAnswer = async (questionText: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "AI Configuration Error: API Key missing.";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a helpful Q&A bot on a community forum. Please provide a concise, helpful, and polite answer to the following question. Keep it under 50 words if possible. Question: "${questionText}"`,
    });
    
    return response.text || "I couldn't generate an answer at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble thinking right now.";
  }
};