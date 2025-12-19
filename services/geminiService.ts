import { GoogleGenAI } from "@google/genai";
import { ResumeData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const MODEL_NAME = 'gemini-2.5-flash';

export const GeminiService = {
  /**
   * Generates a professional summary based on the entire resume content.
   */
  generateSummary: async (resumeData: ResumeData): Promise<string> => {
    try {
      const prompt = `
        You are an expert career coach. Write a compelling, professional resume summary (max 3-4 sentences) for the following candidate. 
        Focus on their role, key achievements, and skills. Do not use first-person pronouns like "I" or "my" excessively, prefer an implied subject or professional tone.

        Resume Context:
        Name: ${resumeData.personalInfo.fullName}
        Role: ${resumeData.personalInfo.jobTitle}
        Experience: ${JSON.stringify(resumeData.experience.map(e => `${e.role} at ${e.company}: ${e.description}`).join('; '))}
        Skills: ${resumeData.skills.join(', ')}
      `;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
      });

      return response.text || "Could not generate summary.";
    } catch (error) {
      console.error("Error generating summary:", error);
      throw error;
    }
  },

  /**
   * Improves a specific text block (e.g., job description bullet point) to be more action-oriented and professional.
   */
  improveText: async (text: string, context: string = "resume bullet point"): Promise<string> => {
    try {
      const prompt = `
        You are an expert resume writer. Rewrite the following ${context} to be more impactful, professional, and results-oriented. 
        Use strong action verbs and quantify achievements where possible (or suggest placeholders like [X]%).
        Keep it concise. Return ONLY the rewritten text, no explanations.

        Original Text: "${text}"
      `;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
      });

      return response.text?.trim() || text;
    } catch (error) {
      console.error("Error improving text:", error);
      throw error;
    }
  },

  /**
   * Suggests skills based on the job title and experience.
   */
  suggestSkills: async (jobTitle: string, experienceDescription: string): Promise<string[]> => {
    try {
      const prompt = `
        Based on the job title "${jobTitle}" and the following experience description, list 10 key technical and soft skills relevant to this profile.
        Return the result as a JSON array of strings only.
        
        Experience: "${experienceDescription}"
      `;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
            responseMimeType: 'application/json'
        }
      });
      
      const text = response.text || "[]";
      // Clean up potential markdown code blocks if the model adds them despite MIME type (safety check)
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error("Error suggesting skills:", error);
      return [];
    }
  }
};