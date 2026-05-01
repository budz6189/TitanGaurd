import { GoogleGenAI, Type } from "@google/genai";
import { ThreatLevel, ScanResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function scanContent(content: string, type: 'file' | 'url'): Promise<ScanResult> {
  const prompt = type === 'file' 
    ? `Analyze the following code/file content for malicious patterns, security vulnerabilities, or malware:
       
       CONTENT:
       ${content}
       
       Provide a structured security analysis.`
    : `Analyze the following URL for phishing, malicious redirection, or known threat patterns:
       
       URL: ${content}
       
       Provide a structured security analysis.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            threatLevel: { 
              type: Type.STRING, 
              enum: Object.values(ThreatLevel),
              description: "The assessed threat level."
            },
            score: { 
              type: Type.NUMBER, 
              description: "Numeric threat score from 0 (clean) to 100 (malicious)." 
            },
            summary: { 
              type: Type.STRING, 
              description: "A brief summary of the findings." 
            },
            details: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Key indicators found."
            },
            recommendation: { 
              type: Type.STRING, 
              description: "Actionable advice for the user." 
            }
          },
          required: ["threatLevel", "score", "summary", "details", "recommendation"]
        }
      }
    });

    const data = JSON.parse(response.text);
    
    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      target: content.substring(0, 50) + (content.length > 50 ? '...' : ''),
      type,
      ...data
    };
  } catch (error) {
    console.error("Scanning failed:", error);
    // Fallback Mock (though instructions say building real integrations is preferred, 
    // AI analysis *is* the real integration here).
    throw error;
  }
}
