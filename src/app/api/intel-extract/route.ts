import { NextRequest, NextResponse } from "next/server";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

const EXTRACTION_PROMPT = `You are a geopolitical intelligence analyst. Given the following text from a news article or social media post, extract structured intelligence data.

Return a JSON object with these fields:
- faction: The primary armed group or actor mentioned (e.g., "IRGC", "Hamas", "HTS", "IDF")
- faction2: Secondary actor if applicable (e.g., opposing force)
- location: Specific location name (city, region, or landmark)
- country: Country where the event is taking place
- eventType: One of: "battle", "airstrike", "shelling", "capture", "withdrawal", "buildup", "protest", "violence"
- date: Date of the event if mentioned (ISO format), or null
- confidence: "high", "medium", or "low" based on source reliability
- summary: One-sentence summary of the intelligence
- suggestsBorderChange: true/false - whether this suggests a territorial control change
- borderChangeDescription: If suggestsBorderChange is true, describe what changed

If you cannot extract meaningful intelligence, return { "extractable": false, "reason": "..." }

Text to analyze:`;

export async function POST(req: NextRequest) {
  if (!OPENAI_API_KEY) {
    return NextResponse.json({
      error: "OpenAI API key not configured. Add OPENAI_API_KEY to .env.local",
    });
  }

  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing 'text' field in request body" }, { status: 400 });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: EXTRACTION_PROMPT },
          { role: "user", content: text },
        ],
        temperature: 0.1,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      return NextResponse.json({ error: "OpenAI API error" }, { status: 500 });
    }

    const data = await response.json();
    const extracted = JSON.parse(data.choices[0].message.content);

    return NextResponse.json({ extracted, source: "gpt-4o-mini" });
  } catch {
    return NextResponse.json({ error: "Failed to extract intelligence" }, { status: 500 });
  }
}
