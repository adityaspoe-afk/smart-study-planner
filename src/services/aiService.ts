import { GoogleGenAI, Type } from "@google/genai";
import { Subject, Task, DailyPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateStudyPlan(
  subjects: Subject[],
  tasks: Task[],
  availableHours: number = 4
): Promise<DailyPlan> {
  const prompt = `
    You are an expert academic study planner. Given the following subjects and tasks, create a highly optimized study plan for today (approx ${availableHours} hours).
    
    Subjects: ${JSON.stringify(subjects)}
    Tasks: ${JSON.stringify(tasks)}
    
    Important Constraints:
    1. Prioritize tasks for subjects with closer exam dates.
    2. Account for subject difficulty (allocate more time to harder subjects).
    3. Include 5-10 minute breaks every 25-50 minutes (Pomodoro style).
    4. Provide a brief piece of motivational AI advice.
    
    Return the plan in valid JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["sessions", "aiAdvice"],
          properties: {
            sessions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["id", "subjectId", "startTime", "endTime", "activity"],
                properties: {
                  id: { type: Type.STRING },
                  subjectId: { type: Type.STRING },
                  startTime: { type: Type.STRING, description: "e.g. 09:00" },
                  endTime: { type: Type.STRING, description: "e.g. 09:50" },
                  activity: { type: Type.STRING },
                  isCompleted: { type: Type.BOOLEAN, default: false }
                }
              }
            },
            aiAdvice: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return {
      date: new Date().toISOString().split('T')[0],
      sessions: result.sessions || [],
      aiAdvice: result.aiAdvice || "Keep pushing, consistency is key!"
    };
  } catch (error) {
    console.error("Failed to generate plan:", error);
    return {
      date: new Date().toISOString().split('T')[0],
      sessions: [],
      aiAdvice: "Could not generate plan right now. Try focusing on your most urgent deadline first!"
    };
  }
}
