import { MayaLanguage, MayaLearningContext, MayaLearningPlan, MayaMode, MayaMessage } from '../types/maya';

export interface MayaChatRequest {
  message: string;
  mode: MayaMode;
  language: MayaLanguage;
  history?: Array<{ role: 'user' | 'maya'; content: string }>;
  context?: MayaLearningContext;
}

export interface MayaChatResponse {
  reply: string;
  practiceQuestion?: any;
  learningPlan?: MayaLearningPlan;
  mode: MayaMode;
  language: MayaLanguage;
}

export const MayaApiService = {
  async sendChat(request: MayaChatRequest): Promise<MayaChatResponse> {
    try {
      const response = await fetch('/api/maya/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      console.warn('[MayaApiService] Backend chat failed, generating local pedagogical response:', err);
      return this.getLocalFallbackResponse(request);
    }
  },

  async generateLearningPlan(goal: string, userLevel = 'Beginner', language: MayaLanguage = 'en'): Promise<MayaLearningPlan> {
    try {
      const response = await fetch('/api/maya/learning-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, userLevel, language }),
      });

      if (response.ok) {
        return await response.json();
      }
    } catch (err) {
      console.warn('[MayaApiService] Learning plan API error:', err);
    }

    // Default high quality fallback plan
    return {
      goal,
      userLevel,
      estimatedWeeks: 4,
      summary: `A structured 4-week step-by-step master plan curated by Maya to achieve "${goal}".`,
      weeks: [
        {
          week: 1,
          title: 'AI Fundamentals & Prompt Precision',
          focus: 'Mastering prompt structures (RCTF framework), zero-shot vs few-shot prompting, and core LLM capabilities.',
          recommendedCourses: ['AI for Beginners', 'Master ChatGPT'],
          practicalExercises: ['Craft 5 business prompt templates', 'Build an automated text summarizer'],
          estimatedHours: 4,
        },
        {
          week: 2,
          title: 'Multimodal AI & Content Production',
          focus: 'Generating photorealistic visuals, high-converting copy, and audio voiceovers with modern AI tools.',
          recommendedCourses: ['Midjourney & AI Image Creation', 'Top AI Tools Masterclass'],
          practicalExercises: ['Generate a 5-image visual brand kit', 'Draft an end-to-end marketing campaign'],
          estimatedHours: 5,
        },
        {
          week: 3,
          title: 'AI Automation & Workflow Integration',
          focus: 'Connecting AI models with Make.com/Zapier, Webhooks, and CRM systems for zero-code agent automations.',
          recommendedCourses: ['No-Code AI Automation with Make & Zapier', 'AI Agents Masterclass'],
          practicalExercises: ['Build a lead qualification bot', 'Deploy automated meeting note distribution'],
          estimatedHours: 6,
        },
        {
          week: 4,
          title: 'Capstone Project & Verified Certification',
          focus: 'Developing an end-to-end real-world AI solution, peer review, and passing the Unovia Pro assessment.',
          recommendedCourses: ['AI for Business & Entrepreneurs', 'Capstone AI Incubator'],
          practicalExercises: ['Deploy live AI portfolio project', 'Pass Unovia Certification Assessment'],
          estimatedHours: 5,
        },
      ],
    };
  },

  getLocalFallbackResponse(req: MayaChatRequest): MayaChatResponse {
    const { mode, language, message, context } = req;
    const student = context?.studentName || 'Learner';

    if (mode === 'practice') {
      return {
        reply: `**Practice Mode Checkpoint** 📝
        
Let's test your understanding on **${message || 'AI Fundamentals'}**:

**Question**: When using Few-Shot Prompting with a Large Language Model, what is the primary benefit?
• A) It guarantees 100% lower latency on every API request
• B) It provides 2–3 concrete input/output examples inside the prompt to guide the output format and pattern
• C) It restricts the model to only responding with binary numbers
• D) It disables temperature parameters completely

*Reply with your answer (e.g., A, B, C, or D) and I will evaluate it step by step!*`,
        mode: 'practice',
        language,
      };
    }

    if (mode === 'mentor') {
      return {
        reply: `Hello ${student}! 🤝 **Mentor Mode Guidance**:

1. **Recommended Focus**: Based on your goal, starting with **Prompt Engineering Pro** and **AI Tools Masterclass** will give you high-leverage practical skills within 7 days.
2. **Actionable Step**: Spend 20 minutes today practicing the RCTF (Role, Context, Task, Format) framework on your daily work tasks.
3. **Next Lesson**: Check out *Introduction to Generative AI* in your student portal.

How can I help tailor your personal roadmap further?`,
        mode: 'mentor',
        language,
      };
    }

    // Default Teach mode
    return {
      reply: `**Explanation for ${student}** 👩‍🏫:

1. **Simple Explanation**: Artificial Intelligence systems process contextual patterns in data to predict, generate, and automate solutions.
2. **Practical Example**: Think of an AI model like a highly trained digital apprentice. If you give vague instructions, you get vague results. If you specify the exact role, constraints, and format, you get high-quality output every time.
3. **Small Next Step**: Try formulating a prompt starting with: *"Act as a [Specific Role]. Generate [Specific Output] using [Specific Format]."*

Does this explanation make sense, or would you like another example?`,
      mode: 'teach',
      language,
    };
  },
};
