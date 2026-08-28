
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.get("/api/db-test", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS connected");

    res.json({
      success: true,
      message: "Database connected successfully",
      data: rows,
    });
  } catch (error: any) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// Lazy-initialize Gemini AI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Helper to call Gemini with model fallback (3.7-flash -> 3.1-flash-lite)
async function generateGeminiText(prompt: string, systemInstruction?: string): Promise<{ text: string; modelUsed: string } | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  const modelsToTry = ["gemini-3.7-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction || "You are an expert sales assistant.",
          temperature: 0.7,
        },
      });
      const text = response.text?.trim();
      if (text) {
        return { text, modelUsed: model };
      }
    } catch (err: any) {
      console.warn(`Gemini generation on ${model} encountered notice:`, err?.message || err);
      // Continue to next fallback model if 503/429/overloaded
    }
  }

  return null;
}

// AI Follow-up Message Generator for WhatsApp
app.post("/api/ai/generate-whatsapp-copy", async (req, res) => {
  try {
    const {
      leadName,
      companyName,
      stage,
      tone,
      productInterest,
      dealValue,
      salesRepName,
      lastInteractionSummary,
      quoteNumber,
      quoteLink,
      currency,
    } = req.body;

    const formattedAmount = dealValue ? `${currency || "$"}${Number(dealValue).toLocaleString()}` : "";
    const clientGreeting = leadName ? `Hi ${leadName}` : "Hello";
    const repSignature = salesRepName || "Sales Team";
    const productDesc = productInterest || "our business solution";
    const companyDesc = companyName ? `for ${companyName}` : "";
    const linkSection = quoteLink ? `\n\n👉 View Online Proposal:\n${quoteLink}` : "";

    // Contextual smart generator engine (used if API is unavailable or as instant fallback)
    const generateContextualCopy = (selectedTone: string) => {
      switch (selectedTone) {
        case "urgent":
          return `${clientGreeting}! 👋 Quick check-in regarding ${quoteNumber ? `quotation #${quoteNumber}` : "our proposal"}${formattedAmount ? ` (${formattedAmount})` : ""} ${companyDesc}.${linkSection}\n\nWe are scheduling this month's onboarding slots and can lock in your priority delivery if finalized this week. Are you free for a quick 2-minute sync? - ${repSignature}`;
        case "value":
          return `${clientGreeting}! 👋 Following up on ${productDesc} ${companyDesc}.${linkSection}\n\nSimilar teams in your space reduced operational turnaround by over 30% after implementation. I'd love to share a 2-minute quick walkthrough. Would today or tomorrow afternoon suit you? - ${repSignature}`;
        case "discount":
          return `${clientGreeting}! 🌟 Great news regarding ${productDesc} ${companyDesc} — I spoke with our leadership and we can extend an exclusive 10% commercial waiver if we kick off this week.${linkSection}\n\nShall I lock in the updated proposal for your signoff? - ${repSignature}`;
        case "friendly":
        default:
          return `${clientGreeting}! 👋 Hope you're having a productive week. Just following up on our recent chat regarding ${productDesc} ${companyDesc}.${linkSection}\n\nLet me know if you have any questions on the scope or if 5 minutes today works for a quick catch-up! - ${repSignature}`;
      }
    };

    const prompt = `You are a high-converting B2B Sales Executive assistant. Generate a direct, professional, natural WhatsApp follow-up message.
Context:
- Lead Name: ${leadName || "Client"}
- Client Company: ${companyName || "Client Company"}
- Pipeline Stage: ${stage || "In Discussion"}
- Desired Tone: ${tone || "Friendly & Consultative"} (Options: friendly, urgent, value, discount)
- Product/Service of Interest: ${productInterest || "Custom Sales Solution"}
- Deal Amount: ${formattedAmount || "$0"}
- Quote / Reference: ${quoteNumber || "N/A"}
- Quote Online Review Link: ${quoteLink || "N/A"}
- Sales Rep Name: ${salesRepName || "Account Rep"}
- Prior Context / Last Note: ${lastInteractionSummary || "Had initial call, sent proposal"}

Requirements:
- Must be tailored for WhatsApp messaging (clean, punchy, easy to read on mobile).
- If Quote Online Review Link is provided, include it cleanly with a bullet or emoji so the client can click and view it directly.
- Use 1-2 tasteful emojis max.
- Include a clear, low-friction call-to-action (CTA).
- Do NOT include placeholder bracket tokens like [Your Name] or [Client] because real variables are provided.
- Return ONLY the clean message text ready to be sent on WhatsApp.`;

    const geminiResult = await generateGeminiText(
      prompt,
      "You are an expert sales copywriter specialized in high-response WhatsApp B2B messaging."
    );

    if (geminiResult && geminiResult.text) {
      return res.json({
        success: true,
        message: geminiResult.text,
        source: "gemini",
        model: geminiResult.modelUsed,
      });
    }

    // High quality contextual template fallback
    const fallbackCopy = generateContextualCopy(tone || "friendly");
    return res.json({
      success: true,
      message: fallbackCopy,
      source: "context_engine",
    });
  } catch (error: any) {
    console.error("AI WhatsApp generation notice:", error?.message || error);
    const fallback = `Hi ${req.body.leadName || "there"}! Just following up on our previous discussion regarding ${req.body.companyName || "your requirements"}. Let me know when you have 5 minutes for a quick chat.`;
    return res.json({
      success: true,
      message: fallback,
      source: "fallback",
    });
  }
});

// AI Payment Reminder Generator (Support both paths)
const handlePaymentReminder = async (req: express.Request, res: express.Response) => {
  try {
    const {
      clientName,
      companyName,
      invoiceNumber,
      amountDue,
      currency,
      dueDate,
      daysOverdue,
      urgencyLevel,
      tone,
      paymentMethodDetails,
      bankDetails,
      salesRepName,
      invoiceLink,
    } = req.body;

    const formattedAmount = `${currency || "$"}${Number(amountDue || 0).toLocaleString()}`;
    const effectiveTone = tone || urgencyLevel || "gentle";
    const overdueCount = Number(daysOverdue) || 0;
    const client = clientName || "Finance Team";
    const rep = salesRepName || "Accounts Team";
    const invoiceLinkSection = invoiceLink ? `\n\n👉 View & Download Official Invoice:\n${invoiceLink}` : "";

    // Bank summary text
    let bankSummary = "";
    if (bankDetails) {
      bankSummary = `\nBank: ${bankDetails.bankName || "Main Bank"}\nAccount: ${bankDetails.accountNumber || "N/A"}\nIFSC/Routing: ${bankDetails.routingOrIfsc || "N/A"}${bankDetails.upiId ? `\nUPI: ${bankDetails.upiId}` : ""}`;
    } else if (paymentMethodDetails) {
      bankSummary = `\nPayment Info: ${paymentMethodDetails}`;
    }

    const generateContextualReminder = () => {
      if (effectiveTone === "final_notice" || overdueCount > 20) {
        return `Dear ${client},\n\n*FINAL NOTICE: Urgent settlement requested for Invoice #${invoiceNumber || "N/A"}* (${formattedAmount}).\n\nThis balance was due on ${dueDate || "earlier"} and is now *${overdueCount} days overdue*. To ensure uninterrupted service and avoid hold on active deliverables, please process the outstanding amount today.${invoiceLinkSection}\n\nSettlement Info:${bankSummary}\n\nPlease share the payment confirmation receipt or UTR once initiated.\n\nRegards,\n${rep}`;
      } else if (effectiveTone === "urgent" || effectiveTone === "firm" || overdueCount > 5) {
        return `Dear ${client},\n\nHope you are well. We are writing to follow up on *Invoice #${invoiceNumber || "N/A"}* for *${formattedAmount}*, which was due on ${dueDate || "earlier"} (${overdueCount} days past due).${invoiceLinkSection}\n\nKindly arrange to release this payment at your earliest convenience:${bankSummary}\n\nPlease reply with the transfer receipt once completed.\n\nThank you,\n${rep}`;
      } else {
        return `Dear ${client},\n\nHope you're having a great week! This is a friendly reminder that *Invoice #${invoiceNumber || "N/A"}* for *${formattedAmount}* is due on ${dueDate || "upcoming"}.${invoiceLinkSection}\n\nBank transfer details for your records:${bankSummary}\n\nFeel free to reach out if you need any clarification or updated purchase order reconciliation.\n\nBest regards,\n${rep}`;
      }
    };

    const prompt = `Generate a concise, professional WhatsApp payment reminder message for an invoice.
Details:
- Client Name: ${client}
- Client Organization: ${companyName || "Client Company"}
- Invoice Number: #${invoiceNumber || "N/A"}
- Total Amount Due: ${formattedAmount}
- Due Date: ${dueDate || "N/A"}
- Days Overdue: ${overdueCount} days (${overdueCount > 0 ? "Overdue" : "Upcoming payment"})
- Desired Tone: ${effectiveTone} (Options: gentle, firm, urgent, final_notice)
- Payment details: ${bankSummary || "Bank Transfer"}
- Invoice Portal Link: ${invoiceLink || "N/A"}
- Sender: ${rep}

Rules:
- Professional, clear, and easy to read on mobile.
- State invoice # and amount due clearly in bold (*#INV...*).
- If Invoice Portal Link is provided, include it cleanly so the client can click and download or view it.
- Provide a polite CTA to share the payment confirmation or UTR reference.
- Return ONLY the exact text ready to send on WhatsApp.`;

    const geminiResult = await generateGeminiText(
      prompt,
      "You are an empathetic yet firm B2B credit controller and accounts assistant."
    );

    if (geminiResult && geminiResult.text) {
      return res.json({
        success: true,
        message: geminiResult.text,
        source: "gemini",
        model: geminiResult.modelUsed,
      });
    }

    const fallbackReminder = generateContextualReminder();
    return res.json({
      success: true,
      message: fallbackReminder,
      source: "context_engine",
    });
  } catch (error: any) {
    console.error("AI Payment Reminder notice:", error?.message || error);
    return res.json({
      success: true,
      message: `Dear ${req.body.clientName || "Finance Team"}, this is a reminder regarding Invoice #${req.body.invoiceNumber || ""} for ${req.body.currency || "$"}${req.body.amountDue || ""}. Please let us know once payment has been initiated. Thank you!`,
      source: "fallback",
    });
  }
};

app.post("/api/ai/payment-reminder-copy", handlePaymentReminder);
app.post("/api/ai/generate-payment-reminder", handlePaymentReminder);

// Vite middleware & Static serving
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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vortex Sales CRM server running on http://localhost:${PORT}`);
  });
}

startServer();
