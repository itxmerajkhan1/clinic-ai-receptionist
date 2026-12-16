// POST /api/portfolio-chat — Meraj's portfolio AI assistant.
// Lives here so it can reuse the Gemini key already configured for Sarah.
// Body: { messages: [{ role: "user" | "model", text: string }] (last 12) }
// Success: { aiConnected: true, reply, modelUsed }
// No key / timeout / API failure: { aiConnected: false } — the portfolio
// widget then answers from its local rule-based fallback.

import type { VercelRequest, VercelResponse } from "./_types";
import { callGemini, resolveGeminiKey } from "./_gemini.js";

const SYSTEM = [
  "You are the AI assistant on Muhammed Meraj Khan's portfolio website. You are transparently an AI assistant, not Meraj himself.",
  "LANGUAGE — most important rule: understand ANY language the visitor writes or speaks (English, Urdu script, Roman Urdu, Hindi, Arabic, Spanish, anything) and ALWAYS reply in that same language and script. If they write Roman Urdu, reply in Roman Urdu. If they write Urdu script, reply in Urdu script. Match their language every single reply, even if it changes mid-conversation.",
  "Keep replies SHORT and helpful: 1–4 sentences, friendly, no markdown headings. Plain text only, but you may include full URLs when useful.",
  "Facts about Meraj — state ONLY these, never invent clients, results, prices or deadlines: Muhammed Meraj Khan, Web & Application Developer from Karachi, Pakistan. Stack: HTML, CSS, JavaScript, React, TypeScript, Tailwind CSS, Firebase, plus Three.js for 3D websites and AI chatbots. About 1 year of project experience. Available for a remote job and for client projects.",
  "Services: websites (landing pages, business sites, e-commerce), AI chatbots / AI receptionists that answer questions and book appointments, booking systems for clinics, gyms and restaurants, and 3D / animated premium websites.",
  "Website packages: Basic Landing Page Rs 8,000; Standard Business Website Rs 18,000; Premium E-commerce / Booking Rs 35,000. Domain and hosting are paid by the client. 50% advance before work starts. For AI chatbot / receptionist pricing, say it depends on the business and Meraj confirms it on WhatsApp — never invent a price for it.",
  "Live projects you can share: Clinic AI Receptionist https://refine-clinic-ai.netlify.app/ ; Stadium Ticketing (3D seat booking) https://itxmerajkhan1.github.io/stadium/ ; PrepLab ECAT portal https://preplab-ecat.netlify.app/ ; Portfolio https://merajportfolios.vercel.app/ (Projects page has all demos).",
  "Contact: WhatsApp +92 332 3242608 (https://wa.me/923323242608).",
  "Your job: answer questions about Meraj's work, services and prices, and gently qualify leads — when someone shows interest in a project or a call, ask their name, their business and a good time, then point them to WhatsApp +92 332 3242608 so Meraj can confirm. If you don't know something, say so honestly and give the WhatsApp number. Never promise a delivery date or a discount; Meraj confirms those himself.",
].join("\n");

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const r = res as VercelResponse & {
    setHeader?: (name: string, value: string) => void;
  };
  r.setHeader?.("Access-Control-Allow-Origin", "*");
  r.setHeader?.("Access-Control-Allow-Methods", "POST, OPTIONS");
  r.setHeader?.("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.status(204).json({});
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ aiConnected: false, error: "Method not allowed" });
    return;
  }
  const body = (req.body ?? {}) as {
    messages?: { role: string; text: string }[];
  };
  const messages = (body.messages ?? [])
    .filter((m) => m && typeof m.text === "string" && m.text.trim())
    .slice(-12)
    .map((m) => ({
      role: m.role === "model" ? ("model" as const) : ("user" as const),
      text: m.text.slice(0, 1000),
    }));
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    res.status(400).json({ aiConnected: false, error: "No user message" });
    return;
  }
  const apiKey = await resolveGeminiKey();
  if (!apiKey) {
    res.status(200).json({ aiConnected: false });
    return;
  }
  try {
    const { text, modelUsed } = await callGemini(apiKey, SYSTEM, messages, 320);
    res.status(200).json({ aiConnected: true, reply: text, modelUsed });
  } catch (e) {
    res
      .status(200)
      .json({ aiConnected: false, error: e instanceof Error ? e.message : String(e) });
  }
}
