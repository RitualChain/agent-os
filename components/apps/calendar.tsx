"use client"

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Bot,
  Send,
  Loader2,
  CheckCircle2,
  Brain,
  Wrench,
  MessageSquare,
  Sparkles,
} from "lucide-react"
import { useAgent } from "@/lib/agent-context"

interface CalendarEvent {
  id: number
  title: string
  time: string
  color: string
  createdByAgent?: boolean
}

const initialEvents: CalendarEvent[] = [
  { id: 1, title: "Team Meeting", time: "9:00 AM", color: "bg-info" },
  { id: 2, title: "Lunch with Sarah", time: "12:30 PM", color: "bg-success" },
  { id: 3, title: "Project Review", time: "3:00 PM", color: "bg-agent-primary" },
]

function FourPillars({ activePillar }: { activePillar: string | null }) {
  const pillars = [
    { id: "intent", label: "Clear Intent", icon: CheckCircle2, description: "Understanding your request" },
    { id: "memory", label: "Good Memory", icon: Brain, description: "Recalling past patterns" },
    { id: "tools", label: "Tool Discipline", icon: Wrench, description: "Using the right tools" },
    { id: "feedback", label: "Feedback Loop", icon: MessageSquare, description: "Confirming success" },
  ]

  return (
    <div className="grid grid-cols-4 gap-2 p-3 bg-muted border-b border-border">
      {pillars.map((pillar) => {
        const Icon = pillar.icon
        const isActive = activePillar === pillar.id
        return (
          <div
            key={pillar.id}
            className={`flex flex-col items-center p-2 rounded-lg transition-all ${
              isActive ? "bg-agent-primary/20 border-2 border-agent-primary scale-105" : "bg-card border border-border"
            }`}
          >
            <Icon className={`w-4 h-4 mb-1 ${isActive ? "text-agent-primary" : "text-muted-foreground"}`} />
            <span
              className={`text-[10px] font-medium text-center ${isActive ? "text-agent-primary" : "text-muted-foreground"}`}
            >
              {pillar.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function FormattedAgentResponse({ content }: { content: string }) {
  // Parse sections from the response
  const sections = {
    intent: "",
    memory: "",
    tools: "",
    feedback: "",
    summary: "",
  }

  // Extract structured sections
  const intentMatch = content.match(
    /(?:INTENT|1\.|Understanding|Clear Intent)[:\s]*([^\n]+(?:\n(?![A-Z]{2,}|2\.|3\.|4\.)[^\n]+)*)/i,
  )
  const memoryMatch = content.match(
    /(?:MEMORY|2\.|Pattern|Good Memory)[:\s]*([^\n]+(?:\n(?![A-Z]{2,}|3\.|4\.)[^\n]+)*)/i,
  )
  const toolsMatch = content.match(
    /(?:TOOLS|3\.|Conflict|Tool Discipline)[:\s]*([^\n]+(?:\n(?![A-Z]{2,}|4\.)[^\n]+)*)/i,
  )
  const feedbackMatch = content.match(
    /(?:FEEDBACK|4\.|Confirm|Feedback Loop)[:\s]*([^\n]+(?:\n(?![A-Z]{2,}|EVENT_)[^\n]+)*)/i,
  )

  if (intentMatch) sections.intent = intentMatch[1].trim()
  if (memoryMatch) sections.memory = memoryMatch[1].trim()
  if (toolsMatch) sections.tools = toolsMatch[1].trim()
  if (feedbackMatch) sections.feedback = feedbackMatch[1].trim()

  // Check if we have structured content
  const hasStructuredContent = sections.intent || sections.memory || sections.tools || sections.feedback

  if (!hasStructuredContent) {
    // Return plain text if no structure detected
    return (
      <p className="text-sm text-foreground whitespace-pre-wrap">{content.replace(/EVENT_\w+:.*$/gm, "").trim()}</p>
    )
  }

  const sectionConfig = [
    {
      key: "intent",
      icon: CheckCircle2,
      label: "Clear Intent",
      bgColor: "bg-success/10",
      borderColor: "border-success/30",
      iconColor: "text-success",
    },
    {
      key: "memory",
      icon: Brain,
      label: "Good Memory",
      bgColor: "bg-info/10",
      borderColor: "border-info/30",
      iconColor: "text-info",
    },
    {
      key: "tools",
      icon: Wrench,
      label: "Tool Discipline",
      bgColor: "bg-warning/10",
      borderColor: "border-warning/30",
      iconColor: "text-warning",
    },
    {
      key: "feedback",
      icon: MessageSquare,
      label: "Feedback Loop",
      bgColor: "bg-agent-primary/10",
      borderColor: "border-agent-primary/30",
      iconColor: "text-agent-primary",
    },
  ]

  return (
    <div className="space-y-3">
      {sectionConfig.map(({ key, icon: Icon, label, bgColor, borderColor, iconColor }) => {
        const sectionContent = sections[key as keyof typeof sections]
        if (!sectionContent) return null

        return (
          <div key={key} className={`${bgColor} ${borderColor} border rounded-lg p-3 transition-all`}>
            <div className="flex items-center gap-2 mb-1.5">
              <div className={`p-1 rounded ${bgColor}`}>
                <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
              </div>
              <span className={`text-xs font-semibold uppercase tracking-wide ${iconColor}`}>{label}</span>
            </div>
            <p className="text-sm text-foreground leading-relaxed pl-7">{sectionContent}</p>
          </div>
        )
      })}
    </div>
  )
}

export function Calendar() {
  const { state, setIsProcessing, setCurrentThinking } = useAgent()
  const { calendarAssistantEnabled, globalEnabled } = state

  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents)
  const [chatInput, setChatInput] = useState("")
  const [chatHistory, setChatHistory] = useState<
    Array<{ role: "user" | "assistant"; content: string; isStructured?: boolean }>
  >([
    {
      role: "assistant",
      content:
        'Hi! I\'m your calendar assistant. Try saying something like "Schedule lunch with John tomorrow at noon" and watch me demonstrate the Four Pillars of Reliable Agents.',
      isStructured: false,
    },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [activePillar, setActivePillar] = useState<string | null>(null)

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const dates = Array.from({ length: 35 }, (_, i) => i + 1)

  const simulatePillarProcess = async (input: string) => {
    setIsLoading(true)
    setIsProcessing(true)

    // Pillar 1: Clear Intent
    setActivePillar("intent")
    setCurrentThinking("Understanding your request...")
    await new Promise((r) => setTimeout(r, 800))

    // Pillar 2: Good Memory
    setActivePillar("memory")
    setCurrentThinking("Checking your usual patterns...")
    await new Promise((r) => setTimeout(r, 800))

    // Pillar 3: Tool Discipline
    setActivePillar("tools")
    setCurrentThinking("Checking calendar for conflicts...")
    await new Promise((r) => setTimeout(r, 800))

    // Pillar 4: Feedback Loops
    setActivePillar("feedback")
    setCurrentThinking("Confirming the event details...")
    await new Promise((r) => setTimeout(r, 800))

    setActivePillar(null)
    setCurrentThinking(null)
    setIsProcessing(false)

    return input
  }

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isLoading) return

    const userMessage = chatInput.trim()
    setChatInput("")
    setChatHistory((prev) => [...prev, { role: "user", content: userMessage, isStructured: false }])

    if (!globalEnabled || !calendarAssistantEnabled) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Agent assistant is currently disabled. Enable it to use natural language scheduling.",
          isStructured: false,
        },
      ])
      return
    }

    await simulatePillarProcess(userMessage)

    try {
      const response = await fetch("/api/agent/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `You are a calendar assistant demonstrating the Four Pillars of Reliable Agents. The user wants to schedule something.

User request: "${userMessage}"

Respond with EXACTLY this format (each section on its own line):

INTENT: [One clear sentence about what the user wants to schedule]

MEMORY: [One sentence referencing a pattern, e.g., "I notice you usually schedule meetings in the morning" or "Based on your past events..."]

TOOLS: [One sentence about checking conflicts and suggesting timing, e.g., "I've checked your calendar and 2:00 PM is available with no conflicts"]

FEEDBACK: [One sentence confirming the action, e.g., "I'll create this event for you now"]

EVENT_TITLE: [title of the event]
EVENT_TIME: [time like "2:00 PM"]
EVENT_COLOR: [one of: bg-info, bg-success, bg-agent-primary, bg-warning, bg-destructive]

Keep each section brief (1-2 sentences max). Be helpful and conversational.`,
          app: "calendar",
        }),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null)
        throw new Error(
          errorBody?.message || errorBody?.error || `Request failed (${response.status})`,
        )
      }

      const { text } = await response.json()
      setChatHistory((prev) => [...prev, { role: "assistant", content: text, isStructured: true }])

      // Parse and create event if details are found
      const titleMatch = text.match(/EVENT_TITLE:\s*(.+)/i)
      const timeMatch = text.match(/EVENT_TIME:\s*(.+)/i)
      const colorMatch = text.match(/EVENT_COLOR:\s*(bg-[\w-]+)/i)

      if (titleMatch && timeMatch) {
        const newEvent: CalendarEvent = {
          id: Date.now(),
          title: titleMatch[1].trim(),
          time: timeMatch[1].trim(),
          color: colorMatch ? colorMatch[1] : "bg-info",
          createdByAgent: true,
        }
        setEvents((prev) => [...prev, newEvent])
      }
    } catch (error) {
      setChatHistory((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "I encountered an error processing your request. Please try again.",
          isStructured: false,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-64 border-r border-border p-4 bg-card">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-card-foreground">January 2024</h2>
            <div className="flex gap-1">
              <button className="p-1 hover:bg-muted rounded">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="p-1 hover:bg-muted rounded">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-xs">
            {days.map((day) => (
              <div key={day} className="text-center text-muted-foreground font-medium">
                {day[0]}
              </div>
            ))}
            {dates.map((date) => (
              <button
                key={date}
                className={`aspect-square flex items-center justify-center rounded hover:bg-muted ${
                  date === 15 ? "bg-primary text-primary-foreground hover:bg-primary/90" : ""
                }`}
              >
                {date}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col bg-card">
        <FourPillars activePillar={activePillar} />

        <div className="h-12 border-b border-border flex items-center justify-between px-6">
          <h1 className="text-xl font-semibold text-card-foreground">Today's Events</h1>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Bot
              className={`w-4 h-4 ${calendarAssistantEnabled && globalEnabled ? "text-agent-primary" : "text-muted-foreground"}`}
            />
            <span>Agent Assistant {calendarAssistantEnabled && globalEnabled ? "Active" : "Inactive"}</span>
          </div>
        </div>

        {/* Events list */}
        <div className="flex-1 overflow-auto p-6">
          <div className="space-y-3">
            {events.map((event) => (
              <div key={event.id} className={`${event.color} text-primary-foreground p-4 rounded-lg relative`}>
                <div className="font-semibold">{event.title}</div>
                <div className="text-sm opacity-90">{event.time}</div>
                {event.createdByAgent && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-background/20 px-2 py-0.5 rounded text-xs">
                    <Bot className="w-3 h-3" />
                    Agent
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border bg-muted">
          <div className="h-56 overflow-auto p-4 space-y-4">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "user" ? (
                  <div className="max-w-[80%] p-3 rounded-lg text-sm bg-primary text-primary-foreground">
                    {msg.content}
                  </div>
                ) : (
                  <div className="max-w-[90%] p-4 rounded-xl bg-card border border-border shadow-sm">
                    {msg.isStructured ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-agent-primary mb-3">
                          <Sparkles className="w-4 h-4" />
                          <span className="text-xs font-semibold uppercase tracking-wide">Agent Analysis</span>
                        </div>
                        <FormattedAgentResponse content={msg.content} />
                      </div>
                    ) : (
                      <p className="text-sm text-card-foreground">{msg.content}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-3 text-muted-foreground text-sm bg-card border border-border rounded-lg p-3">
                <Loader2 className="w-4 h-4 animate-spin text-agent-primary" />
                <span>Processing with Four Pillars...</span>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-border flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Try: 'Schedule a meeting with the team tomorrow at 2pm'"
              className="flex-1 px-4 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !chatInput.trim()}
              className="px-4 py-2 bg-agent-primary text-agent-primary-foreground rounded-lg hover:bg-agent-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
