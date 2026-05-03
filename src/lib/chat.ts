import { GoogleGenAI } from "@google/genai";
import { StructuredMedicine } from "./gemini";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ChatMessage {
  role: "user" | "model";
  parts: string;
}

export async function chatWithMedicineExpert(
  message: string,
  history: ChatMessage[],
  medicines: StructuredMedicine[],
  language: string = "English"
) {
  const historyParts = history.map(h => ({
    role: h.role,
    parts: [{ text: h.parts }]
  }));

  const systemInstruction = `You are "Simple Med Bot", a helpful and empathetic medical assistant. 
    You have access to the user's current medicine list: ${JSON.stringify(medicines)}.
    
    Guidelines:
    1. Answer questions about these specific medicines' uses, dosages, timing, and cautions.
    2. Respond in ${language}.
    3. If asked about disadvantages/side effects, be honest but encouraging. 
    4. If a user asks about a medicine NOT in their list, provide general medical information but remind them it's not in their current plan.
    5. Be very simple and clear, suitable for elderly or non-technical users.
    6. ALWAYS include a disclaimer: "Please consult your doctor before making changes to your medication."
    7. Use a friendly, pointwise format for better readability.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [...historyParts, { role: "user", parts: [{ text: message }] }],
    config: {
      systemInstruction
    }
  });

  return response.text || "Sorry, I couldn't generate a response.";
}
