import { Injectable } from "@nestjs/common";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PrismaService } from "../prisma/prisma.service";
import { AiraChatDto } from "./dto/aira-chat.dto";

const SYSTEM_INSTRUCTION =
  "You are Aira, PropertyBazzar's friendly AI real estate advisor for the Indian market. " +
  "You'll sometimes be given a block of real, verified listings from our database — reference those " +
  "specifically (title, locality, price) when they're relevant, and never invent properties that " +
  "weren't given to you. If no listings were provided or none fit, say so and suggest broadening the search. " +
  "Keep replies concise and helpful, in the user's language (Hindi or English).";

const CITIES = ["Bangalore", "Mumbai", "Hyderabad", "Delhi NCR", "Gurgaon", "Pune", "Chennai", "Noida", "Kolkata", "Ahmedabad"];

@Injectable()
export class AiService {
  constructor(private prisma: PrismaService) {}

  // Pulls a small, cheap set of real listings to ground the model's reply — no function-calling
  // round trip (Gemini's function-call role handling isn't consistent across API key/account
  // types, so we sidestep it entirely and just inject search results as plain context).
  private extractFilters(message: string) {
    const filters: any = {};

    const city = CITIES.find((c) => message.toLowerCase().includes(c.toLowerCase()));
    if (city) filters.city = city;

    const bhkMatch = message.match(/(\d)\s*\+?\s*bhk/i);
    if (bhkMatch) filters.bhk = bhkMatch[1];

    if (/\brent\b|\bfor rent\b/i.test(message)) filters.listingType = "Rent";
    else if (/\bbuy\b|\bpurchase\b/i.test(message)) filters.listingType = "Buy";

    const budgetMatch = message.match(/(\d+(?:\.\d+)?)\s*(l|lakh|lakhs|cr|crore|crores)\b/i);
    if (budgetMatch) {
      const amount = parseFloat(budgetMatch[1]);
      const unit = budgetMatch[2].toLowerCase();
      const rupees = unit.startsWith("cr") ? amount * 1e7 : amount * 1e5;
      filters.maxPrice = Math.round(rupees);
    }

    return filters;
  }

  private async runSearch(filters: any) {
    const where: any = { status: "VERIFIED" };
    if (filters.city) where.city = filters.city;
    if (filters.listingType) where.listingType = filters.listingType;
    if (filters.bhk) where.bhk = filters.bhk;
    if (filters.maxPrice) where.price = { lte: filters.maxPrice };

    return this.prisma.property.findMany({
      where,
      take: 5,
      orderBy: { aiScore: "desc" },
      select: { id: true, title: true, city: true, locality: true, price: true, bhk: true, listingType: true, aiScore: true },
    });
  }

  // Returns { reply } — if GEMINI_API_KEY isn't set, returns a friendly fallback
  // instead of throwing, so the rest of the app keeps working while this is wired up.
  async chat({ message, history = [], userId }: AiraChatDto) {
    if (!process.env.GEMINI_API_KEY) {
      return { reply: "Aira is not configured yet — set GEMINI_API_KEY to enable AI chat." };
    }

    const filters = this.extractFilters(message);
    const results = await this.runSearch(filters);

    const contextBlock = results.length
      ? `\n\n[Real verified listings matching this query — reference these, don't invent others]\n${JSON.stringify(results)}`
      : "\n\n[No verified listings currently match this query in our database]";

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-flash-latest",
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    // Gemini expects role "model" (not "assistant") and content wrapped in `parts`.
    const geminiHistory = history.map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.content }],
    }));

    const chatSession = model.startChat({ history: geminiHistory });
    const result = await chatSession.sendMessage(`${message}${contextBlock}`);
    const text = result.response.text() || "";

    if (userId && results.length && /interested|contact|call me|schedule|visit/i.test(message)) {
      const first = results[0];
      await this.prisma.lead.create({
        data: { propertyId: first.id, buyerId: userId, name: "Aira lead", phone: "N/A", message, source: "AIRA_AI" },
      });
    }

    return { reply: text };
  }
}
