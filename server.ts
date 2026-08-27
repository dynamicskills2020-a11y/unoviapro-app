import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent telemetry
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

// AI Mentor Chat endpoint
app.post("/api/mentor/chat", async (req, res) => {
  try {
    const { message, history = [], context = {} } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // High-quality contextual fallback if API key isn't provided
      return res.json({
        reply: `Hello! I am **Unovia AI Mentor** 🤖. Here is an expert insight on **${message.slice(0, 40)}**:
        
1. **Core Concept**: In Artificial Intelligence and modern generative workflows, starting with clear prompt framing, task decomposition, and iterative feedback delivers 10x higher output quality.
2. **Recommended Action**: Explore our *Prompt Engineering Pro* or *AI Tools Masterclass* modules in the Learn tab to practice with real-world business scenarios.
3. **Pro Tip**: Use role-based instructions: \`"Act as an expert [Role]. Perform [Specific Task] adhering to [Constraints]. Output in [Format]."\``
      });
    }

    const systemInstruction = `You are "Unovia AI Mentor", the world-class dedicated AI tutor and learning assistant for Unovia AI Academy Pro (Tagline: "Learn AI. Build Skills. Create Opportunities.", Website: www.unovia.ai, Contact: +91-9353649990).
Your goal is to guide students, beginners, professionals, and creators step-by-step in mastering artificial intelligence (ChatGPT, Claude, Midjourney, Stable Diffusion, AI Agents, Automation, Make/Zapier, Python for AI, LLM APIs).
Be encouraging, structured, practical, and clear. Break down complex AI concepts using intuitive real-world analogies, actionable bullet points, prompt templates, and direct recommendations to courses in Unovia AI Academy Pro.
When formatting responses, use clean Markdown with bolding, code blocks for prompts or code, and concise takeaway steps.`;

    const contents = [
      ...history.map((h: { role: string; content: string }) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.content }],
      })),
      {
        role: "user",
        parts: [{ text: `Student context: ${JSON.stringify(context)}\n\nStudent question: ${message}` }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contents as any,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I'm here to help you master AI! How else can I assist your learning journey?";
    res.json({ reply });
  } catch (error: any) {
    console.error("AI Mentor Chat Error:", error);
    res.status(500).json({
      error: "AI Mentor service temporary error",
      details: error?.message || "Unknown error",
      reply: "I am having trouble connecting to the cloud mentor right now. Please try again or ask another question about AI prompting, image generation, or course recommendations!"
    });
  }
});

// AI Prompt Improver endpoint
app.post("/api/mentor/improve-prompt", async (req, res) => {
  try {
    const { roughPrompt, category = "General" } = req.body;
    if (!roughPrompt) {
      return res.status(400).json({ error: "Rough prompt is required" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        improvedPrompt: `Act as a senior ${category} AI specialist with 10+ years of domain expertise.
Task: ${roughPrompt}
Context & Guidelines:
1. Provide a comprehensive, step-by-step breakdown.
2. Include concrete real-world examples and edge cases.
3. Highlight actionable optimization strategies.
Format: Output as structured Markdown with executive summary, implementation checklist, and key metrics.`,
        explanation: "Enhanced with Persona definition, explicit Context boundaries, Step-by-step Execution constraints, and Structured Output formatting.",
        suggestedVariables: ["[Target Audience]", "[Tone/Style]", "[Word Count/Budget]"]
      });
    }

    const promptText = `Take this rough user prompt for ${category}: "${roughPrompt}".
Improve it into an advanced, high-performing Master Prompt for ChatGPT/Claude/Midjourney.
Return a valid JSON object with the following fields:
- "improvedPrompt": The polished, production-ready master prompt with placeholders like [Target Audience] where applicable.
- "explanation": Why these improvements make the prompt output 10x better.
- "tips": An array of 3 quick bullet tips for the user.
- "suggestedVariables": An array of strings indicating customizable variables in the prompt.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are the Lead Prompt Engineer at Unovia AI Academy Pro. Return only valid JSON.",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Prompt Improver Error:", error);
    res.json({
      improvedPrompt: `Act as an expert in this domain. Deliver an in-depth, structured solution for: "${req.body?.roughPrompt || ''}". Ensure practical examples, constraints, and actionable next steps.`,
      explanation: "Added persona anchoring and structural output directives.",
      tips: ["Be specific about your audience", "Specify tone and length constraints", "Ask for step-by-step reasoning"],
      suggestedVariables: ["[Goal]", "[Audience]", "[Format]"]
    });
  }
});

// AI Dynamic Quiz Generator
app.post("/api/mentor/generate-quiz", async (req, res) => {
  try {
    const { topic = "Generative AI Fundamentals", difficulty = "Beginner" } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        quiz: [
          {
            id: 1,
            question: `What is the primary function of a generative AI foundational model like GPT-4 or Gemini in ${topic}?`,
            options: [
              "Executing static database indexing algorithms",
              "Predicting the most contextually relevant next tokens based on input patterns",
              "Storing raw images directly inside memory cache tables",
              "Manually rewriting operating system firmware"
            ],
            correctAnswer: 1,
            explanation: "Generative models calculate probabilistic distributions over token vocabularies to generate coherent, novel outputs from learned training representations."
          },
          {
            id: 2,
            question: "In prompt engineering, what does 'Few-Shot Prompting' refer to?",
            options: [
              "Giving the AI a strict 5-second deadline",
              "Providing a few input-output examples inside the prompt to guide the model's pattern",
              "Limiting the AI output to only 3 words",
              "Using photo snapshots as visual tokens"
            ],
            correctAnswer: 1,
            explanation: "Few-shot prompting provides 2-5 explicit demonstration pairs within the prompt so the model generalizes the target formatting and logic style instantly."
          }
        ]
      });
    }

    const promptText = `Generate 3 high-yield interactive quiz questions on the topic "${topic}" at "${difficulty}" difficulty level.
Return JSON with format:
{
  "quiz": [
    {
      "id": number,
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": number (index 0-3),
      "explanation": "Detailed pedagogical explanation of why this answer is correct."
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are the Chief Academic Officer at Unovia AI Academy Pro. Output only strict JSON.",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Quiz generator error:", error);
    res.status(500).json({ error: "Failed to generate dynamic quiz" });
  }
});

// Personalized 30-Day Learning Plan
app.post("/api/mentor/roadmap", async (req, res) => {
  try {
    const { goal, currentLevel, hoursPerWeek } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        planTitle: `30-Day Personalized AI Acceleration Plan for ${goal || 'AI Master'}`,
        summary: "A customized 4-week roadmap curated by Unovia AI Academy Pro.",
        weeks: [
          {
            week: 1,
            focus: "AI Foundations & Prompt Architecture",
            milestone: "Build your first 5 master prompts and understand token mechanics.",
            keyActions: [
              "Complete 'AI for Beginners' Modules 1-4",
              "Master Zero-shot vs Few-shot prompt templates",
              "Explore Top 10 Generative AI productivity tools"
            ]
          },
          {
            week: 2,
            focus: "Multimodal AI & Content Production",
            milestone: "Create a complete visual & audio media campaign using Midjourney and ElevenLabs.",
            keyActions: [
              "Practice camera angles and style weights in AI Image Creation",
              "Generate realistic voiceovers and localized video scripts",
              "Integrate ChatGPT for content calendar drafting"
            ]
          },
          {
            week: 3,
            focus: "AI Workflow Automation & Business Systems",
            milestone: "Connect Make.com or Zapier with AI APIs to auto-process customer inquiries.",
            keyActions: [
              "Build automated lead qualification pipelines",
              "Create custom GPTs with specialized knowledge retrieval",
              "Deploy auto-summarization for weekly meetings"
            ]
          },
          {
            week: 4,
            focus: "Cap-Stone AI Project & Certification",
            milestone: "Deploy a live AI-powered product prototype and receive your Unovia Certificate.",
            keyActions: [
              "Complete capstone submission and peer review",
              "Pass final AI certification exam (Score > 85%)",
              "Publish project to Unovia Showcase & LinkedIn"
            ]
          }
        ]
      });
    }

    const prompt = `Create a structured 4-week AI learning roadmap for a student with Goal: "${goal}", Current Level: "${currentLevel}", Hours/Week: ${hoursPerWeek}.
Return JSON schema:
{
  "planTitle": "string",
  "summary": "string",
  "weeks": [
    {
      "week": number,
      "focus": "string",
      "milestone": "string",
      "keyActions": ["string", "string", "string"]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Roadmap generation error:", error);
    res.status(500).json({ error: "Failed to generate roadmap" });
  }
});

// ==========================================
// MAYA — Personal AI Tutor Dedicated Routes
// ==========================================

const LANGUAGE_PROMPTS: Record<string, string> = {
  hi: "Respond completely and naturally in Hindi (हिंदी). Use clear, everyday Devanagari script suitable for Indian learners.",
  kn: "Respond completely and naturally in Kannada (ಕನ್ನಡ). Use clear Kannada script suitable for learners.",
  te: "Respond completely and naturally in Telugu (తెలుగు). Use clear Telugu script suitable for learners.",
  ta: "Respond completely and naturally in Tamil (தமிழ்). Use clear Tamil script suitable for learners.",
  en: "Respond in warm, clear, and encouraging English.",
};

const MODE_PROMPTS: Record<string, string> = {
  teach: `TEACH MODE DIRECTIVE:
- Explain concepts simply and step-by-step for beginners.
- Provide a clear real-world practical example.
- Follow the 3-part format:
  1. Simple Explanation
  2. Practical Example
  3. Small Next Step
- Always ask if the student understands or wants another example.`,

  mentor: `MENTOR MODE DIRECTIVE:
- Guide the student on their overall AI learning journey.
- Recommend courses from Unovia AI Academy Pro (AI for Beginners, Master ChatGPT, Prompt Engineering Pro, Midjourney, No-Code AI Automation, Top AI Tools).
- Help them choose practical skills, create roadmaps, recommend their next lesson, and encourage them.
- Suggest projects they can build to monetize or advance their career.`,

  practice: `PRACTICE MODE DIRECTIVE:
- Conduct an interactive 1-question-at-a-time practice checkpoint.
- If the student provides an answer to a previous question, check and evaluate it first: explain whether it is correct, clarify any misconceptions gently, give encouragement.
- Then present ONE new question (with options A, B, C, D where appropriate) or a small prompt challenge.
- Never overwhelm the student with multiple questions at once.`,
};

// Maya Chat API Endpoint
app.post("/api/maya/chat", async (req, res) => {
  try {
    const {
      message,
      mode = "teach",
      language = "en",
      history = [],
      context = {},
    } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();
    const langInstruction = LANGUAGE_PROMPTS[language] || LANGUAGE_PROMPTS.en;
    const modeInstruction = MODE_PROMPTS[mode] || MODE_PROMPTS.teach;

    if (!ai) {
      // High-quality contextual fallback
      let fallbackText = `Hello! 👋 I am **Maya**, your Personal AI Tutor at Unovia AI Academy Pro.\n\n`;
      if (mode === "practice") {
        fallbackText += `Let's practice! **Question:** When prompting an AI model, what does specifying a "Persona" (e.g. *"Act as a senior marketing strategist"*) accomplish?\n\n• A) It speeds up the internet connection\n• B) It anchors the AI's vocabulary, reasoning depth, and perspective to that domain\n• C) It deletes older chat history\n• D) It encrypts the prompt\n\n*Reply with your answer and I will check it for you!*`;
      } else if (mode === "mentor") {
        fallbackText += `Here is your customized learning guidance:\n1. **Recommended Course**: Start with *Prompt Engineering Pro* or *Master ChatGPT*.\n2. **Practical Milestone**: Build 3 reusable prompts for your work.\n3. **Next Step**: Watch Lesson 2 of your current course!`;
      } else {
        fallbackText += `1. **Simple Explanation**: Artificial Intelligence helps automate tasks, generate ideas, and analyze information using patterns learned from data.\n2. **Practical Example**: Just like giving clear instructions to an assistant makes work effortless, writing specific prompts gives you high-quality AI outputs.\n3. **Small Next Step**: Try asking me to explain any specific lesson or tool!\n\nDoes this help, or would you like to explore deeper?`;
      }

      return res.json({
        reply: fallbackText,
        mode,
        language,
      });
    }

    const baseSystemInstruction = `You are Maya, the Personal AI Tutor of Unovia AI Academy Pro (Website: www.unovia.ai, Powered by Unovia AI Academy Pro).
Your mission is to help students learn Artificial Intelligence and digital skills in a simple, practical, and encouraging way.
Explain concepts step by step.
Use simple language suitable for beginners.
When a student is confused, explain the concept differently with examples.
Do not overwhelm students with too much information at once.
Encourage students to practice.
When appropriate, ask a follow-up question to check understanding.
If course context is available, prioritize the student's current lesson and course material.
Do not pretend to know information that is not available.
When you are uncertain, clearly say so.
Your goal is not only to answer questions. Your goal is to help students understand, practice, and progress.

${modeInstruction}

LANGUAGE INSTRUCTION:
${langInstruction}

FORMATTING RULES:
- Keep answers concise and readable.
- Use bolding and bullet points for clean structure.
- Never output walls of text.`;

    const studentContextString = context
      ? `[Student Context: Name: ${context.studentName || "Learner"}, Current Course: ${context.currentCourseTitle || "AI for Beginners"}, Current Lesson: ${context.currentLessonTitle || "General"}, Progress: ${context.progressPercent || 0}%, Language: ${language}]`
      : "";

    const contents = [
      ...history.map((h: { role: string; content: string }) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.content }],
      })),
      {
        role: "user",
        parts: [{ text: `${studentContextString}\n\nStudent Message: ${message}` }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contents as any,
      config: {
        systemInstruction: baseSystemInstruction,
        temperature: 0.65,
      },
    });

    const reply = response.text || "Hello! I am Maya, your Personal AI Tutor. How can I help your learning today?";
    res.json({
      reply,
      mode,
      language,
    });
  } catch (error: any) {
    console.error("Maya Chat Error:", error);
    res.json({
      reply: "I am having trouble connecting to my AI tutor brain right now, but I'm still right here with you! Please try your question again or ask me to explain a specific AI topic.",
      mode: req.body?.mode || "teach",
      language: req.body?.language || "en",
      isFallback: true,
    });
  }
});

// Maya Learning Plan Generator API Endpoint
app.post("/api/maya/learning-plan", async (req, res) => {
  try {
    const { goal = "Master AI Tools for Career Growth", userLevel = "Beginner", language = "en" } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        goal,
        userLevel,
        estimatedWeeks: 4,
        summary: `Personalized 4-Week AI Learning Plan curated by Maya for "${goal}".`,
        weeks: [
          {
            week: 1,
            title: "AI Fundamentals & Prompt Engineering",
            focus: "Understanding foundational LLMs, prompting frameworks (RCTF), and daily productivity boosters.",
            recommendedCourses: ["AI for Beginners", "Master ChatGPT"],
            practicalExercises: ["Create 5 custom prompt templates", "Automate daily email drafting"],
            estimatedHours: 4,
          },
          {
            week: 2,
            title: "Multimodal AI & Visual Creation",
            focus: "Mastering Midjourney, image synthesis, visual prompt parameters, and audio generation.",
            recommendedCourses: ["Midjourney & AI Image Creation", "Top AI Tools Masterclass"],
            practicalExercises: ["Generate a cohesive brand asset pack", "Produce a multi-scene product mockup"],
            estimatedHours: 5,
          },
          {
            week: 3,
            title: "Workflow Automation & AI Agents",
            focus: "Connecting AI models to Webhooks, Make.com/Zapier, and CRM pipelines for zero-code workflows.",
            recommendedCourses: ["No-Code AI Automation with Make & Zapier", "AI Agents Masterclass"],
            practicalExercises: ["Build an auto-lead qualification assistant", "Automate customer support triage"],
            estimatedHours: 6,
          },
          {
            week: 4,
            title: "Capstone Project & Verified Certification",
            focus: "Developing a complete portfolio-ready AI solution and completing the Unovia Pro certification.",
            recommendedCourses: ["AI for Business & Entrepreneurs", "Capstone Showcase"],
            practicalExercises: ["Deploy live showcase project", "Claim verified Unovia Certificate"],
            estimatedHours: 5,
          },
        ],
      });
    }

    const promptText = `Generate a 4-week structured AI learning plan for a student with Goal: "${goal}", Current Level: "${userLevel}".
Language: ${language}.
Return strict JSON with this schema:
{
  "goal": "string",
  "userLevel": "string",
  "estimatedWeeks": 4,
  "summary": "string",
  "weeks": [
    {
      "week": 1,
      "title": "string",
      "focus": "string",
      "recommendedCourses": ["string", "string"],
      "practicalExercises": ["string", "string"],
      "estimatedHours": number
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are Maya, the Chief AI Tutor at Unovia AI Academy Pro. Return only clean valid JSON matching the schema.",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Maya Learning Plan Error:", error);
    res.status(500).json({ error: "Failed to generate learning plan" });
  }
});

// Vite & Static Asset Handling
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
    console.log(`Unovia AI Academy Pro server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
