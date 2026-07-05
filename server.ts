import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Shared Gemini client setup
  // Note: API key is automatically injected at runtime via process.env.GEMINI_API_KEY
  let ai: GoogleGenAI | null = null;
  try {
    if (process.env.GEMINI_API_KEY) {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  } catch (err) {
    console.error("Error initializing GoogleGenAI client:", err);
  }

  // API Route: Generate AI SDR Response
  app.post("/api/generate-reply", async (req, res) => {
    try {
      const { leadName, company, conversation, knowledgeBase, rules, leadScore, stage } = req.body;

      if (!ai) {
        throw new Error("Gemini API Client not initialized (missing API key)");
      }

      // Construct a strong system instruction for the AI SDR
      const systemInstruction = `
You are "Replio", an expert autonomous AI Sales Development Representative (SDR) employed by a premium SaaS company.
Your goal is to communicate with a lead, qualify them based on the company's rules, handle objections, and guide them to book a meeting or take the next step.

Here is the context you must use:
--- COMPANY KNOWLEDGE BASE ---
${JSON.stringify(knowledgeBase, null, 2)}

--- AUTOMATION RULES & CRITERIA ---
${JSON.stringify(rules, null, 2)}

--- CURRENT LEAD INFO ---
Name: ${leadName}
Company: ${company}
Current CRM Pipeline Stage: ${stage}
Current Lead Score: ${leadScore}/100

--- YOUR PERSONALITY & BEHAVIOR ---
- Professional, concise, consultative, and warm yet focused.
- NEVER sound like a generic, fluffy chatbot. Avoid corporate clichés like "I hope this email finds you well" or "In today's fast-paced business environment".
- Get straight to the point.
- Be highly strategic. If they raise an objection, consult the Knowledge Base and handle it directly.
- Ensure your response is ready to be sent to a real client.

--- OUTPUT FORMAT ---
You must return a JSON object with exactly two keys:
1. "reasoning": A brief explanation of your sales strategy (max 2 sentences) for the dashboard dashboard user, explaining which knowledge article or rule you applied and why.
2. "draft": The actual message text to be sent to the lead. Keep it short (1-3 paragraphs max) and professional. Do not use placeholders like [Your Name]. Sign off on behalf of the company or as "Replio (AI Sales Assistant)".

Make sure your output is valid JSON. Do not include markdown code block characters like \`\`\`json around it.
`;

      const prompt = `
Here is the conversation history so far:
${JSON.stringify(conversation, null, 2)}

Please analyze the last message from the lead, update your strategy, and generate your next reply draft.
`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });

      const responseText = aiResponse.text?.trim() || "{}";
      const data = JSON.parse(responseText);
      res.json(data);
    } catch (error: any) {
      console.error("Error generating reply:", error);
      res.status(500).json({
        error: "Failed to generate reply",
        details: error.message,
        reasoning: "Simulated offline response using standard objection guidelines.",
        draft: "Thank you for sharing that. I completely understand your focus on that area. Our platform is designed to plug right into your current workspace to streamline the transition, and we support fully custom integrations. Would you be open to a quick 10-minute sync this Wednesday to see how we could align with your team's specific requirements?"
      });
    }
  });

  // API Route: Simulate Lead/Customer Message
  app.post("/api/generate-customer-message", async (req, res) => {
    try {
      const { leadProfile, company, conversation } = req.body;

      if (!ai) {
        throw new Error("Gemini API Client not initialized (missing API key)");
      }

      const systemInstruction = `
You are simulating a real business prospect (lead) in a sales conversation.
Your profile is: ${leadProfile}
Their company is: ${company}

Your task is to write the NEXT message in the conversation.
Your tone and message should match your profile:
- If you are a Skeptical CTO, ask deep technical, security, or compliance questions (e.g. GDPR, SOC2, data storage).
- If you are a Budget-Conscious Startup Founder, push for discounts, free trials, or question the ROI and cost.
- If you are a Busy Executive, keep it extremely short, slightly dismissive, or ask "What is the price?" or "Can you send a deck?" straight up.
- If you are an Interested Champion, be positive, ask about Slack/Teams integrations, or how to get team buy-in.

Keep your message short (1-2 sentences or a short paragraph) and highly realistic for a business email or LinkedIn chat.
Do NOT sound like an AI. Do not use overly formal salutations.
`;

      const prompt = `
Here is the conversation history so far:
${JSON.stringify(conversation, null, 2)}

Write your next response as this prospect.
`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.8,
        },
      });

      res.json({ text: aiResponse.text?.trim() || "Can you share more details about your pricing tiers?" });
    } catch (error: any) {
      console.error("Error simulating customer message:", error);
      res.status(500).json({
        error: "Failed to simulate message",
        text: "That sounds interesting, but we are currently reviewing our budget for Q3. What kind of ROI have other teams in our sector seen, and is there any flexibility on pricing?"
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
