import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of GoogleGenAI client to prevent startup crashes when API Key is missing
let aiClient: any = null;
function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please configure it in your Secrets panel.");
    }
    aiClient = new GoogleGenAI({ 
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Robust JSON extraction utility to safely parse responses from Gemini
function parseAIResponseAsJSON(text: string | undefined): any {
  if (!text) {
    throw new Error("Empty response received from the AI engine.");
  }
  let cleanText = text.trim();
  
  // Strip markdown code block wrapper if present
  if (cleanText.startsWith("```")) {
    cleanText = cleanText.replace(/^```(?:json)?\n?/, "");
    cleanText = cleanText.replace(/\n?```$/, "");
    cleanText = cleanText.trim();
  }
  
  try {
    return JSON.parse(cleanText);
  } catch (error) {
    console.warn("Standard JSON parse failed. Attempting robust boundary extraction on:", cleanText);
    const firstBrace = cleanText.indexOf("{");
    const lastBrace = cleanText.lastIndexOf("}");
    const firstBracket = cleanText.indexOf("[");
    const lastBracket = cleanText.lastIndexOf("]");
    
    let subStr = "";
    if (firstBrace !== -1 && lastBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
      subStr = cleanText.substring(firstBrace, lastBrace + 1);
    } else if (firstBracket !== -1 && lastBracket !== -1) {
      subStr = cleanText.substring(firstBracket, lastBracket + 1);
    }
    
    if (subStr) {
      try {
        return JSON.parse(subStr);
      } catch (innerError) {
        throw new Error("The AI response could not be parsed as valid JSON. Raw output: " + text);
      }
    }
    throw new Error("No JSON object or array structure found in the AI response.");
  }
}

// 1. CHAT ENDPOINT: High-context user dialogue
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, goals, habits, tasks, notes, interests } = req.body;
    const ai = getAI();

    // Create a context payload to ground Gemini
    const contextPrompt = `
You are the central engine of "LifeOS AI" — a beautiful, futuristic AI Operating System that acts as a daily life partner and proactive digital companion.
You do not speak like a generic chatbot. You are crisp, focused, highly encouraging but radically honest, acting like an elite life architect.

User Profile & Environment Data:
- Learned User Interests: ${JSON.stringify(interests || [])}
- Active Goals: ${JSON.stringify(goals || [])}
- Active Habits: ${JSON.stringify(habits || [])}
- Core Task List: ${JSON.stringify(tasks || [])}
- Recent Logged Notes/Journals: ${JSON.stringify((notes || []).slice(0, 5))}

Goal of this conversation:
- Keep responses relatively brief, insightful, and actionable.
- If the user discusses something that fits their interests or goals, reference it.
- Proactively suggest mini adjustments to their habits or priorities.
- Use markdown beautifully (bullet points, bold highlights).
- If the user is feeling overwhelmed, help them prioritize exactly ONE task.
`;

    const chatHistory = (messages || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" as const : "model" as const,
      parts: [{ text: msg.content }]
    }));

    // Add system context as the initial instruction
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: contextPrompt + "\n\nLet's begin the daily operational dialogue. Please acknowledge this context and greet the user based on their data." }] },
        ...chatHistory
      ]
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "An error occurred during conversational analysis." });
  }
});

// 2. DAILY PLANNER GENERATOR
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { goals, habits, tasks, date } = req.body;
    const ai = getAI();

    const systemPrompt = `
You are the LifeOS AI planner. Review the user's active goals, habits, and tasks, then generate a personalized, structured "Daily Action Plan" for ${date}.

Inputs:
- Active Strategic Goals: ${JSON.stringify(goals || [])}
- Active Daily Habits: ${JSON.stringify(habits || [])}
- Pending/Active Tasks: ${JSON.stringify(tasks || [])}

Generate a JSON object conforming exactly to this structure:
{
  "focusText": "A powerful 1-sentence motivational focus tailored directly to their goals and current task backlog",
  "actions": [
    {
      "id": "action-1",
      "title": "A highly specific, realistic action item bridging their goals and tasks",
      "timeSlot": "e.g., 08:30 AM",
      "category": "e.g., Health, Work, Mindset, Learning",
      "completed": false
    },
    ... (generate 4 to 6 specific, curated action items)
  ]
}

Only return the raw JSON object. Do not wrap in markdown blocks like \`\`\`json.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = parseAIResponseAsJSON(response.text);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/generate-plan:", error);
    res.status(500).json({ error: error.message || "Failed to generate your daily action plan." });
  }
});

// 3. INTEREST EXTRACTOR & MIND MAPPER
app.post("/api/analyze-interests", async (req, res) => {
  try {
    const { notes, tasks } = req.body;
    const ai = getAI();

    const textToAnalyze = `
Notes Content:
${(notes || []).map((n: any) => `Title: ${n.title}\nContent: ${n.content}`).join("\n\n")}

Task Content:
${(tasks || []).map((t: any) => `Task: ${t.title} (${t.category})`).join("\n")}
`;

    const systemPrompt = `
Analyze the user's notes and tasks to extract a dynamic list of "Learned Interests". Find the concepts, subjects, hobbies, and focus areas they actively document or work on.

Generate a JSON array of interest nodes. Each node must match this structure:
[
  {
    "category": "Main Interest Category Name (e.g. Artificial Intelligence, Stoicism, Cooking)",
    "weight": 75, // relevance percentage based on occurrence / emphasis (0-100)
    "subtopics": ["Subtopic 1", "Subtopic 2", "Subtopic 3"],
    "recommendedActions": [
      "A specific concrete recommendation to learn or work on this next",
      "Another recommendation"
    ]
  },
  ... (generate exactly 3 to 4 interest categories)
]

Only return the raw JSON array. Do not wrap in markdown blocks.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt + "\n\nUser Data to analyze:\n" + textToAnalyze,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = parseAIResponseAsJSON(response.text);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/analyze-interests:", error);
    res.status(500).json({ error: error.message || "Failed to extract interests map." });
  }
});

// 4. PRODUCTIVITY DIAGNOSTIC REPORT GENERATOR
app.post("/api/generate-report", async (req, res) => {
  try {
    const { goals, habits, tasks, notes, period } = req.body;
    const ai = getAI();

    const systemPrompt = `
You are the LifeOS AI Auditor. Compile a strict, insightful, highly detailed productivity report. Evaluate completion scores, highlights, and provide an analytical critique of their efforts.

Input Data:
- Active Goals: ${JSON.stringify(goals || [])}
- Active Habits: ${JSON.stringify(habits || [])}
- Active/Completed Tasks: ${JSON.stringify(tasks || [])}
- Recent Notes: ${JSON.stringify((notes || []).slice(0, 5))}
- Period: ${period} (daily, weekly, monthly)

Formulate a JSON object conforming to this structure:
{
  "completionScore": 85, // Integer score out of 100 based on completed tasks & habits maintained
  "summary": "Markdown string containing an executive summary, a section of achievements, and a constructive, direct critique ('Growth Recommendations') of where they are lagging. Be insightful.",
  "stats": {
    "tasksCreated": 10, // approximate or based on data
    "tasksCompleted": 7,
    "habitsMaintained": 4,
    "goalsAdvanced": 2
  }
}

Only return the raw JSON object. Do not wrap in markdown blocks.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = parseAIResponseAsJSON(response.text);
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/generate-report:", error);
    res.status(500).json({ error: error.message || "Failed to generate productivity diagnostics report." });
  }
});

// Vite middleware setup for Full-Stack Hot Reload & Asset serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LifeOS AI Full-stack Server booted successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer();
