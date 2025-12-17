import { GoogleGenAI } from "@google/genai";
import { Employee, TimeLog, LogType } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateHRReport = async (employees: Employee[], logs: TimeLog[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "API Key not configured. Please set up your environment variables.";

  // Prepare data for the model
  const now = Date.now();
  const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);
  
  // Filter logs for the last week for relevance
  const recentLogs = logs.filter(l => l.timestamp > oneWeekAgo);

  const dataSummary = {
    reportDate: new Date(now).toISOString(),
    totalEmployees: employees.length,
    employees: employees.map(e => ({
      name: `${e.firstName} ${e.lastName}`,
      role: e.role,
      id: e.id
    })),
    logs: recentLogs.map(l => ({
      employeeId: l.employeeId,
      action: l.type,
      time: new Date(l.timestamp).toLocaleString()
    }))
  };

  const prompt = `
    You are an expert HR analyst AI. Analyze the following JSON data representing time clock logs for the last 7 days.
    
    Data:
    ${JSON.stringify(dataSummary, null, 2)}

    Please provide a concise, professional executive summary formatted in Markdown. 
    Include:
    1. A brief overview of activity.
    2. Identify any attendance patterns (e.g., who is working the most, late hours).
    3. Any anomalies (e.g., missing clock outs, though assume simpler logic if data is sparse).
    4. A "Kudos" section for the most active employee.
    
    Keep the tone helpful and professional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Speed over deep reasoning for simple summaries
      }
    });

    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate report due to an API error.";
  }
};