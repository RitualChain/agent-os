import { anthropic } from "@ai-sdk/anthropic"
import { generateText } from "ai"
import { z } from "zod"

export const maxDuration = 30

// ===========================================
// Input Validation Schema
// ===========================================

const requestSchema = z.object({
  prompt: z.string()
    .min(1, "Prompt cannot be empty")
    .max(10000, "Prompt too long (max 10000 characters)"),
  app: z.string()
    .max(50, "App name too long")
    .optional()
    .default("terminal"),
})

// ===========================================
// API Route Handler
// ===========================================

export async function POST(req: Request) {
  try {
    // Parse and validate request body
    const body = await req.json().catch(() => null)
    
    if (!body) {
      return Response.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      )
    }

    const parseResult = requestSchema.safeParse(body)
    
    if (!parseResult.success) {
      return Response.json(
        { 
          error: "Invalid request format",
          details: parseResult.error.issues.map(i => i.message)
        },
        { status: 400 }
      )
    }

    const { prompt, app } = parseResult.data
    const systemPrompt = getSystemPrompt(app)

    const { text } = await generateText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: systemPrompt,
      prompt,
      maxOutputTokens: 500,
    })

    return Response.json({ text })
  } catch (error) {
    // Log error securely (don't expose details to client)
    console.error("[API /agent/generate] Error:", error instanceof Error ? error.message : "Unknown error")
    
    return Response.json(
      { error: "An error occurred processing your request" },
      { status: 500 }
    )
  }
}

// ===========================================
// System Prompts
// ===========================================

function getSystemPrompt(app: string): string {
  const prompts: Record<string, string> = {
    terminal: `You are analyzing terminal commands. Provide brief, helpful analysis including:
- What the command does
- Any potential risks
- Suggested improvements
Keep responses under 3 sentences.`,

    calendar: `You are a calendar assistant. Parse event requests and respond with JSON:
{
  "title": "event title",
  "date": "suggested date",
  "time": "suggested time", 
  "duration": "duration in minutes",
  "conflicts": "any potential conflicts"
}`,

    notes: `You are a note categorizer. Analyze the note and respond with JSON:
{
  "category": "suggested category",
  "tags": ["tag1", "tag2"],
  "summary": "one sentence summary",
  "actionItems": ["any action items found"]
}`,

    docker: `You are a Docker assistant. Analyze the action and respond with JSON:
{
  "action": "the action to take",
  "risk": "low/medium/high",
  "reasoning": "why this action is appropriate",
  "requiresApproval": true or false
}`,
  }

  return prompts[app] || prompts.terminal
}
