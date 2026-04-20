import { NextRequest, NextResponse } from "next/server";

interface BorderSuggestion {
  id: string;
  sourceText: string;
  sourceType: "x-post" | "article" | "manual";
  faction: string;
  location: string;
  eventType: string;
  summary: string;
  confidence: string;
  status: "pending" | "approved" | "dismissed";
  createdAt: string;
}

const suggestions: BorderSuggestion[] = [];

export async function GET() {
  return NextResponse.json({
    suggestions: suggestions.filter((s) => s.status === "pending"),
    total: suggestions.length,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const suggestion: BorderSuggestion = {
    id: `bs-${Date.now()}`,
    sourceText: body.sourceText || "",
    sourceType: body.sourceType || "manual",
    faction: body.faction || "",
    location: body.location || "",
    eventType: body.eventType || "",
    summary: body.summary || "",
    confidence: body.confidence || "medium",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  suggestions.push(suggestion);
  return NextResponse.json({ suggestion }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const { id, status } = await req.json();
  const suggestion = suggestions.find((s) => s.id === id);
  if (!suggestion) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  suggestion.status = status;
  return NextResponse.json({ suggestion });
}
