import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

export const generateDiffSummary = async (original: string, modified: string): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are an expert legal AI assistant. Compare the following two versions of a legal text.
    
    Original Text:
    "${original.substring(0, 5000)}"
    
    Modified Text:
    "${modified.substring(0, 5000)}"
    
    Please provide a concise, professional summary of the key changes. 
    Focus on material changes in meaning, obligations, or dates. 
    Format the output as a clean list of markdown bullet points.
    Do not mention minor formatting changes unless they impact interpretation.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Disable thinking for faster summary
      }
    });
    
    return response.text || "No summary generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate summary.");
  }
};
