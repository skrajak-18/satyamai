
import { GoogleGenAI, Modality } from "@google/genai";
import { AIMode, MessagePart } from "../types";
import { SYSTEM_PROMPT } from "../constants";

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

interface AIResponse {
  text: string;
}

/**
 * Main service to handle AI text and file analysis.
 */
export const generateAIResponse = async (
  prompt: string,
  mode: AIMode,
  history: { role: string; parts: { text: string }[] }[],
  attachments: MessagePart[] = []
): Promise<AIResponse> => {
  const ai = getAIClient();
  let systemInstruction = SYSTEM_PROMPT;

  // Append mode specific instructions
  switch (mode) {
    case AIMode.KIDS:
      systemInstruction += "\n\nSPECIAL MODE: Explain like I'm 10 years old.";
      break;
    case AIMode.PROFESSIONAL:
      systemInstruction += "\n\nSPECIAL MODE: Professional Mode. Advanced explanations.";
      break;
    case AIMode.EXAM:
      systemInstruction += "\n\nSPECIAL MODE: Exam Mode. Short and precise.";
      break;
    case AIMode.DEVELOPER:
      systemInstruction += "\n\nSPECIAL MODE: Developer Mode. Focus on code.";
      break;
  }

  try {
    const contents = [
      ...history,
      { role: 'user', parts: [...attachments, { text: prompt }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents as any,
      config: {
        systemInstruction,
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 4000 }
      },
    });

    return { text: response.text || "I apologize, but I couldn't generate a response." };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "I encountered an error. Please try again." };
  }
};

export const textToSpeech = async (text: string): Promise<string | null> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return base64Audio;
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
  return null;
};
