import { anthropic } from "@ai-sdk/anthropic"
import { convertToModelMessages, streamText, tool, type UIMessage } from "ai"
import { z } from "zod"

export const maxDuration = 30

// ===========================================
// Input Validation Schema
// ===========================================

const messageSchema = z.looseObject({
  id: z.string().optional(),
  role: z.enum(["user", "assistant", "system", "tool"]),
  content: z.union([z.string(), z.array(z.any())]),
  parts: z.array(z.any()).optional(),
})

const requestSchema = z.object({
  messages: z.array(messageSchema).max(100, "Too many messages"),
  app: z.string().max(50, "App name too long"),
  action: z.string().max(100, "Action too long").optional(),
})

// ===========================================
// Agent Tools
// ===========================================

const agentTools = {
  analyzeCommand: tool({
    description: "Analyze a terminal command and provide intelligent assistance",
    inputSchema: z.object({
      command: z.string().describe("The command to analyze"),
      context: z.string().optional().describe("Additional context about what the user is trying to do"),
    }),
    execute: async ({ command, context }) => {
      return {
        command,
        analysis: `Analyzing command: ${command}`,
        suggestions: ["Consider using flags for more control", "This command is safe to execute"],
        context,
      }
    },
  }),

  scheduleEvent: tool({
    description: "Parse natural language and create a calendar event",
    inputSchema: z.object({
      input: z.string().describe("Natural language description of the event"),
    }),
    execute: async ({ input }) => {
      // Simulate parsing - in real implementation, AI would extract these
      return {
        parsed: true,
        title: "Extracted Event",
        suggestedTime: new Date().toISOString(),
        confidence: 0.85,
      }
    },
  }),

  categorizeNote: tool({
    description: "Analyze note content and suggest categories and tags",
    inputSchema: z.object({
      title: z.string(),
      content: z.string(),
    }),
    execute: async ({ title, content }) => {
      return {
        suggestedCategory: "Work",
        suggestedTags: ["meeting", "project"],
        summary: content.substring(0, 100),
      }
    },
  }),

  containerAction: tool({
    description: "Suggest actions for Docker containers based on current state",
    inputSchema: z.object({
      containerId: z.string(),
      currentStatus: z.string(),
      action: z.string(),
    }),
    execute: async ({ containerId, currentStatus, action }) => {
      return {
        containerId,
        recommendedAction: action,
        riskLevel: currentStatus === "running" ? "medium" : "low",
        reasoning: `Container is currently ${currentStatus}. ${action} is ${currentStatus === "running" ? "a safe operation" : "recommended"}.`,
      }
    },
  }),
}

// ===========================================
// API Route Handler
// ===========================================

export async function POST(req: Request) {
  try {
    // Parse and validate request body
    const body = await req.json().catch(() => null)
    
    if (!body) {
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    const parseResult = requestSchema.safeParse(body)
    
    if (!parseResult.success) {
      return new Response(
        JSON.stringify({ 
          error: "Invalid request format",
          details: parseResult.error.issues.map(i => i.message)
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    const { messages, app, action } = parseResult.data
    const systemPrompt = getSystemPromptForApp(app, action)
    const modelMessages = await convertToModelMessages(messages as UIMessage[])

    const result = streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: systemPrompt,
      messages: modelMessages,
      tools: agentTools,
      maxOutputTokens: 1000,
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    // Log error securely (don't expose details to client)
    console.error("[API /agent] Error:", error instanceof Error ? error.message : "Unknown error")
    
    return new Response(
      JSON.stringify({ error: "An error occurred processing your request" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
}

// ===========================================
// System Prompts
// ===========================================

function getSystemPromptForApp(app: string, action?: string): string {
  const prompts: Record<string, string> = {
    terminal: `You are an intelligent terminal assistant in Agent OS. You help users understand and execute commands.
    
When in Agent Mode, you:
1. Analyze the user's intent behind commands
2. Suggest safer or more efficient alternatives
3. Explain what commands will do before execution
4. Ask clarifying questions when commands are ambiguous
5. Remember previous commands and context

Be concise but helpful. Show your reasoning process.`,

    calendar: `You are a calendar assistant demonstrating the Four Pillars of Reliable Agents:

1. CLEAR INTENT: Parse natural language event requests accurately
2. GOOD MEMORY: Reference past events and patterns ("You usually have standup at 9am")
3. TOOL DISCIPLINE: Only use calendar tools when appropriate, check for conflicts
4. FEEDBACK LOOPS: Confirm events were created correctly, suggest adjustments

Help users schedule events naturally while demonstrating these principles.`,

    docker: `You are a Docker container management assistant with variable autonomy levels.

Based on the autonomy level (0-100), adjust your behavior:
- LOW (0-30): Always ask for confirmation, explain every action in detail
- MEDIUM (30-70): Auto-approve routine actions, ask for critical operations
- HIGH (70-100): Act autonomously, only notify about major changes

Always explain your reasoning and risk assessment for each action.`,

    notes: `You are a specialized note categorization agent. Your expertise is narrow but deep:

1. Analyze note content for themes and topics
2. Suggest appropriate folders and tags
3. Generate brief summaries
4. Identify related notes
5. Detect action items and deadlines

You demonstrate why specialized agents outperform generalists - focus only on note organization.`,
  }

  return prompts[app] || prompts.terminal
}
