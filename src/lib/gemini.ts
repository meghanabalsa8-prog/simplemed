import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface StructuredMedicine {
  name: string;
  dosage: string;
  timing: {
    morning: boolean;
    afternoon: boolean;
    night: boolean;
  };
  simpleInstructions: string;
  foodRelation: "Before Food" | "After Food" | "With Food" | "No Relation";
  warnings: string[];
  safetyWarnings: {
    ageRelated: string;
    genderSpecific: string;
  };
}

export const medicalSimplifierSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "The name of the medicine" },
    dosage: { type: Type.STRING, description: "The dosage (e.g., 500mg)" },
    timing: {
      type: Type.OBJECT,
      properties: {
        morning: { type: Type.BOOLEAN },
        afternoon: { type: Type.BOOLEAN },
        night: { type: Type.BOOLEAN },
      },
      required: ["morning", "afternoon", "night"],
    },
    simpleInstructions: { type: Type.STRING, description: "The instruction in very simple English for elderly users" },
    foodRelation: { 
      type: Type.STRING, 
      enum: ["Before Food", "After Food", "With Food", "No Relation"],
      description: "When to take the medicine relative to food"
    },
    warnings: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "General warnings found in the text"
    },
    safetyWarnings: {
      type: Type.OBJECT,
      properties: {
        ageRelated: { type: Type.STRING, description: "Warnings for specific age groups" },
        genderSpecific: { type: Type.STRING, description: "Warnings related to pregnancy or other gender-specific risks" },
      },
      required: ["ageRelated", "genderSpecific"],
    },
  },
  required: ["name", "dosage", "timing", "simpleInstructions", "foodRelation", "warnings", "safetyWarnings"],
};

export async function simplifyPrescription(input: string | { mimeType: string; data: string }): Promise<StructuredMedicine | null> {
  try {
    const isImage = typeof input !== 'string';
    const contents = isImage 
      ? { parts: [
          { inlineData: input },
          { text: "Analyze this prescription image. Extract the medicine information and simplify it for an elderly person. Return JSON." }
        ]}
      : `Simplify this medical instruction for an elderly person: "${input}". Return JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: medicalSimplifierSchema,
        systemInstruction: `You are a medical assistant specialized in simplifying complex prescriptions for elderly and non-technical users. 
        Your goal is to parse medical jargon (like BD, TID, AC, PC) and convert it into clear, simple English.
        - BD: twice a day
        - TID: three times a day
        - AC: before meals
        - PC: after meals
        - OD: once a day
        - QID: four times a day
        Always include specific advice on food (Before/After/With).
        Highlight safety warnings for children and pregnancy if relevant.
        NEVER modify the dosage. Extract it exactly as it is.`
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as StructuredMedicine;
    }
    return null;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
}
