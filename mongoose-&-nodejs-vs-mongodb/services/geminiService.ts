import { GoogleGenAI } from "@google/genai";

export const getGeminiExplanation = async (concept: string, code: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    return "API Key not found. Please set a valid API_KEY in your environment to use AI features.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      You are a senior backend engineer teaching a junior developer about Mongoose (NodeJS/MongoDB).
      
      The user is looking at this concept: "${concept}".
      The code snippet involved is:
      \`\`\`javascript
      ${code}
      \`\`\`
      
      Please provide a concise, clear explanation (max 3 sentences) of what this code does and why it is important. 
      Focus on the specific Mongoose method used. Do not use markdown for the whole response, just plain text or bolding if needed.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No explanation generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to fetch AI explanation at this time. Please check your API key or try again later.";
  }
};