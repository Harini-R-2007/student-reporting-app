import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeIssue(title: string, description: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this college issue and suggest a category, priority level, and sentiment.
      Title: ${title}
      Description: ${description}
      
      Categories: Infrastructure, Academic, Safety, Health, IT Services, Other.
      Priorities: Low, Medium, High, Urgent.
      Sentiment: Positive, Neutral, Frustrated, Urgent.
      Urgency Score: 0 to 100.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            priority: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            urgency_score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["category", "priority", "sentiment", "urgency_score"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return { category: "Other", priority: "Medium", sentiment: "Neutral", urgency_score: 50 };
  }
}

export async function detectDuplicates(title: string, existingIssues: any[]) {
  try {
    const issuesContext = existingIssues.map(i => `ID: ${i.id}, Title: ${i.title}`).join('\n');
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Check if this new issue is a duplicate of any existing issues.
      New Issue Title: ${title}
      
      Existing Issues:
      ${issuesContext}
      
      If it's a duplicate, return the ID of the most similar issue. If not, return null.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            duplicateId: { type: Type.NUMBER, nullable: true },
            confidence: { type: Type.NUMBER }
          },
          required: ["duplicateId", "confidence"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { duplicateId: null, confidence: 0 };
  }
}

export async function rewriteComplaint(text: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Rewrite this campus complaint to be more professional, clear, and detailed.
      Original: ${text}
      
      Provide only the rewritten text.`,
    });
    return response.text;
  } catch (error) {
    return text;
  }
}

export async function analyzeImage(base64Image: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: "Analyze this image of a campus issue and suggest a category (Infrastructure, Academic, Safety, Health, IT Services, Other)." },
        { inlineData: { mimeType: "image/jpeg", data: base64Image } }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["category", "description"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    return { category: "Other", description: "" };
  }
}

export async function getChatResponse(message: string, context: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the CampusResolve Assistant. Help students with their campus issues.
      Context of current issues: ${context}
      User message: ${message}
      
      Keep responses helpful, professional, and concise. If a similar issue exists, mention it.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini chat error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
  }
}

export async function summarizeIssue(issue: any, comments: any[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize this campus issue and its discussion for a staff member.
      Issue: ${JSON.stringify(issue)}
      Comments: ${JSON.stringify(comments)}
      
      Provide a concise summary of the problem, current status, and any key student concerns.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini summary error:", error);
    return "Failed to generate summary.";
  }
}
