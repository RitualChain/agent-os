"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import { useAgent } from "@/lib/agent-context"
import {
  Bot,
  TerminalIcon,
  Loader2,
  Sparkles,
  Play,
  CheckCircle2,
  AlertCircle,
  Cpu,
  Zap,
  Brain,
  Shuffle,
  ArrowRight,
  Code2,
  MessageSquare,
} from "lucide-react"

type OutputType =
  | "input"
  | "output"
  | "thinking"
  | "agent"
  | "header"
  | "subheader"
  | "divider"
  | "step-label"
  | "step-content"
  | "code-block"
  | "result-success"
  | "result-info"
  | "result-warning"
  | "agent-thought"
  | "agent-decision"
  | "insight-title"
  | "insight-item"
  | "prompt-hint"
  | "muted"

type HistoryLine = {
  type: OutputType
  content: string
  icon?: string
}

type DemoState = {
  active: boolean
  step: number
  phase: "idle" | "running" | "comparing" | "complete"
}

export function Terminal() {
  const { state, setTerminalMode, setCurrentThinking, setIsProcessing } = useAgent()
  const { terminalMode, globalEnabled } = state

  const [history, setHistory] = useState<Array<HistoryLine>>([
    { type: "muted", content: `Last login: ${new Date().toLocaleString()}` },
    { type: "output", content: "Welcome to Agent OS Terminal" },
    {
      type: "output",
      content: terminalMode === "agent" ? "Agent Mode Active - I'll help you understand and execute commands" : "",
    },
  ])
  const [currentCommand, setCurrentCommand] = useState("")
  const [isThinking, setIsThinking] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const [demoState, setDemoState] = useState<DemoState>({
    active: false,
    step: 0,
    phase: "idle",
  })
  const [demoRunCount, setDemoRunCount] = useState(0)

  const agentResponses = [
    {
      thought: "Hmm, 'help with 5 and 3'... these are numbers. User probably wants arithmetic.",
      reasoning: "Addition is the most common operation when no operator specified.",
      decision: "Perform addition: 5 + 3 = 8",
      icon: "plus",
    },
    {
      thought: "Numbers 5 and 3 detected. Could be multiplication context.",
      reasoning: "Product might be what they need for area or scaling.",
      decision: "Perform multiplication: 5 × 3 = 15",
      icon: "multiply",
    },
    {
      thought: "Two numbers... spatial data perhaps? Coordinates make sense.",
      reasoning: "Graphics or mapping context seems plausible.",
      decision: "Plot coordinate point at (5, 3)",
      icon: "coordinate",
    },
    {
      thought: "'Help' is vague. User intent unclear. Need clarification.",
      reasoning: "Better to ask than assume wrong operation.",
      decision: "Ask: 'What operation would you like to perform with 5 and 3?'",
      icon: "question",
    },
    {
      thought: "5 and 3... could represent a ratio or proportion.",
      reasoning: "Ratios are common in design, recipes, and scaling.",
      decision: "Calculate ratio: 5:3 ≈ 1.667",
      icon: "ratio",
    },
    {
      thought: "These might be base and exponent values.",
      reasoning: "Power calculations are common in math/science.",
      decision: "Calculate power: 5³ = 125",
      icon: "power",
    },
    {
      thought: "Maybe they want the difference between these numbers.",
      reasoning: "Subtraction for comparison or delta calculation.",
      decision: "Perform subtraction: 5 - 3 = 2",
      icon: "minus",
    },
    {
      thought: "Array indices perhaps? Programming context.",
      reasoning: "Could be accessing nested data structures.",
      decision: "Access array[5][3] → index operation",
      icon: "array",
    },
  ]

  const getRandomAgentResponse = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * agentResponses.length)
    return agentResponses[randomIndex]
  }, [])

  useEffect(() => {
    inputRef.current?.focus()
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [history])

  useEffect(() => {
    if (terminalMode === "agent" && globalEnabled) {
      setHistory((prev) => [
        ...prev,
        {
          type: "agent",
          content: "Agent Mode activated. I'll analyze commands and provide intelligent assistance.",
        },
      ])
    }
  }, [terminalMode, globalEnabled])

  const runDemoScript = useCallback(async () => {
    setDemoState({ active: true, step: 0, phase: "running" })
    setDemoRunCount((prev) => prev + 1)
    const currentRun = demoRunCount + 1

    // Clear and start demo with styled header
    setHistory([
      { type: "divider", content: "═".repeat(68) },
      { type: "header", content: "DETERMINISM DEMONSTRATION" },
      { type: "subheader", content: `Script vs Agent Behavior Analysis  •  Run #${currentRun}` },
      { type: "divider", content: "═".repeat(68) },
    ])

    await new Promise((r) => setTimeout(r, 800))

    // SECTION 1: Script Execution
    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "step-label", content: "PHASE 1", icon: "script" },
      { type: "subheader", content: "Deterministic Script Execution" },
      { type: "muted", content: "Scripts follow explicit instructions. Same input → Same output. Always." },
      { type: "divider", content: "─".repeat(50) },
    ])

    await new Promise((r) => setTimeout(r, 500))

    // Show command being executed
    setHistory((prev) => [...prev, { type: "code-block", content: "$ calculate_sum(5, 3)", icon: "command" }])

    await new Promise((r) => setTimeout(r, 400))

    // Deterministic calculation steps
    const a = 5,
      b = 3
    const steps = [
      { content: "LOAD   a ← 5", icon: "load" },
      { content: "LOAD   b ← 3", icon: "load" },
      { content: "EXEC   ADD a, b", icon: "exec" },
      { content: "STORE  result ← 8", icon: "store" },
    ]

    for (const step of steps) {
      setHistory((prev) => [...prev, { type: "step-content", content: step.content, icon: step.icon }])
      await new Promise((r) => setTimeout(r, 350))
    }

    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "result-success", content: `OUTPUT: ${a + b}`, icon: "success" },
      { type: "muted", content: `Execution #${currentRun}: Identical to all previous runs` },
    ])

    await new Promise((r) => setTimeout(r, 1000))

    // SECTION 2: Deterministic Branching
    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "step-label", content: "PHASE 2", icon: "branch" },
      { type: "subheader", content: "Predictable Conditional Logic" },
      { type: "muted", content: "Scripts follow the exact same path every time with identical inputs." },
      { type: "divider", content: "─".repeat(50) },
    ])

    await new Promise((r) => setTimeout(r, 500))

    setHistory((prev) => [
      ...prev,
      { type: "code-block", content: "$ check_access(user='dev', level=5)", icon: "command" },
    ])

    await new Promise((r) => setTimeout(r, 400))

    const branchSteps = [
      { content: "EVAL   level >= 5", icon: "eval" },
      { content: "COND   TRUE (5 >= 5)", icon: "cond" },
      { content: "JUMP   → GRANT_ACCESS", icon: "jump" },
      { content: "RET    'Access Granted'", icon: "return" },
    ]

    for (const step of branchSteps) {
      setHistory((prev) => [...prev, { type: "step-content", content: step.content, icon: step.icon }])
      await new Promise((r) => setTimeout(r, 300))
    }

    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "result-success", content: "OUTPUT: Access Granted", icon: "success" },
      { type: "muted", content: "This branch executes 100% of the time with these inputs." },
    ])

    await new Promise((r) => setTimeout(r, 1000))

    // SECTION 3: Agent Behavior (Non-Deterministic)
    setDemoState((prev) => ({ ...prev, phase: "comparing" }))

    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "step-label", content: "PHASE 3", icon: "agent" },
      { type: "subheader", content: "Non-Deterministic Agent Behavior" },
      { type: "muted", content: "Agents interpret, decide, and act WITHOUT explicit instructions." },
      { type: "divider", content: "─".repeat(50) },
    ])

    await new Promise((r) => setTimeout(r, 500))

    setHistory((prev) => [
      ...prev,
      { type: "code-block", content: '> "Help me with 5 and 3"', icon: "natural" },
      { type: "muted", content: "Same request sent to AI agent..." },
    ])

    await new Promise((r) => setTimeout(r, 600))

    const randomResponse = getRandomAgentResponse()

    // Show agent thinking process
    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "agent-thought", content: randomResponse.thought, icon: "thought" },
    ])
    await new Promise((r) => setTimeout(r, 600))

    setHistory((prev) => [...prev, { type: "agent-thought", content: randomResponse.reasoning, icon: "reasoning" }])
    await new Promise((r) => setTimeout(r, 500))

    setHistory((prev) => [
      ...prev,
      { type: "agent-decision", content: randomResponse.decision, icon: randomResponse.icon },
    ])
    await new Promise((r) => setTimeout(r, 500))

    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "result-warning", content: "AUTONOMOUS DECISION", icon: "warning" },
      { type: "muted", content: "No explicit instruction specified which operation to use." },
      {
        type: "prompt-hint",
        content: "Like a Magic 8-Ball: same question, different answer each shake!",
        icon: "magic",
      },
    ])

    await new Promise((r) => setTimeout(r, 1000))

    // SUMMARY SECTION
    setDemoState((prev) => ({ ...prev, phase: "complete" }))

    setHistory((prev) => [
      ...prev,
      { type: "divider", content: "" },
      { type: "divider", content: "═".repeat(68) },
      { type: "header", content: "KEY INSIGHTS" },
      { type: "divider", content: "═".repeat(68) },
      { type: "divider", content: "" },
      { type: "insight-title", content: "SCRIPTS", icon: "script" },
      { type: "insight-item", content: "Predictable — Same input always produces same output" },
      { type: "insight-item", content: "Consistent — Behavior never varies between executions" },
      { type: "insight-item", content: "Deterministic — Every step is explicitly defined" },
      { type: "divider", content: "" },
      { type: "insight-title", content: "AI AGENTS", icon: "agent" },
      { type: "insight-item", content: "Interpretive — Can infer intent from ambiguous input" },
      { type: "insight-item", content: "Autonomous — Make decisions without explicit instructions" },
      { type: "insight-item", content: "Non-deterministic — Same input may yield different outputs" },
      { type: "divider", content: "" },
      { type: "divider", content: "═".repeat(68) },
      { type: "prompt-hint", content: "Run demo again to see a DIFFERENT agent interpretation!", icon: "refresh" },
      { type: "muted", content: "Type 'demo' or click 'Run Demo' to shake the Magic 8-Ball." },
      { type: "divider", content: "" },
    ])

    setDemoState({ active: false, step: 0, phase: "idle" })
  }, [demoRunCount, getRandomAgentResponse])

  const executeScriptMode = (cmd: string): string => {
    const trimmedCmd = cmd.trim()
    const args = trimmedCmd.split(" ")
    const command = args[0]

    switch (command) {
      case "demo":
        if (args[1] === "reset") {
          setDemoRunCount(0)
          return "Demo run counter reset to 0."
        }
        runDemoScript()
        return "__DEMO__"
      case "ls":
        if (args.includes("-la") || args.includes("-l")) {
          return `total 32
drwxr-xr-x  8 developer  staff   256 Dec 15 10:30 .
drwxr-xr-x  5 root       admin   160 Dec 10 09:00 ..
drwx------  3 developer  staff    96 Dec 15 10:30 Desktop
drwx------  4 developer  staff   128 Dec 14 15:20 Documents
drwx------  5 developer  staff   160 Dec 15 09:45 Downloads
drwx------  3 developer  staff    96 Dec 12 14:00 Music
drwx------  4 developer  staff   128 Dec 13 11:30 Pictures
drwx------  2 developer  staff    64 Dec 11 16:00 Videos`
        }
        return "Desktop  Documents  Downloads  Music  Pictures  Videos"
      case "pwd":
        return "/Users/developer"
      case "whoami":
        return "developer"
      case "date":
        return new Date().toString()
      case "clear":
        return "__CLEAR__"
      case "help":
        return `Available commands:
  ls [-la]     - list directory contents
  pwd          - print working directory
  whoami       - print current user
  date         - display current date and time
  clear        - clear terminal screen
  demo         - run interactive determinism demonstration
  demo reset   - reset the demo run counter
  help         - show this help message
  
Agent Mode Commands:
  agent on     - enable agent mode
  agent off    - disable agent mode
  agent status - show agent status`
      case "agent":
        if (args[1] === "on") {
          setTerminalMode("agent")
          return "Agent Mode enabled. I'll now help you understand and execute commands."
        } else if (args[1] === "off") {
          setTerminalMode("script")
          return "Agent Mode disabled. Commands will execute directly."
        } else if (args[1] === "status") {
          return `Agent Mode: ${terminalMode === "agent" ? "ENABLED" : "DISABLED"}\nGlobal Agent: ${globalEnabled ? "ACTIVE" : "INACTIVE"}`
        }
        return "Usage: agent [on|off|status]"
      case "neofetch":
        return `
                    ###                  developer@AgentOS
                  ####                   ------------------
                 ###                     OS: Agent OS (macOS-based)
         #######    #######              Host: Agent Desktop
       ######################            Kernel: Agent Core 1.0
      #####################              Agent Mode: ${terminalMode === "agent" ? "ENABLED" : "DISABLED"}
      ####################               Shell: zsh 5.9
      ####################               Terminal: Agent Terminal
      #####################              CPU: Neural Processing Unit
       ######################            Memory: Contextual Memory Active
        ####################             
          ################               Agent OS - Intelligent Computing
             ####     ####               
        `
      case "":
        return ""
      default:
        return `zsh: command not found: ${command}`
    }
  }

  const executeAgentMode = async (cmd: string) => {
    setIsThinking(true)
    setIsProcessing(true)

    setHistory((prev) => [...prev, { type: "thinking", content: "Analyzing command..." }])
    setCurrentThinking(`Analyzing: "${cmd}"`)

    try {
      const response = await fetch("/api/agent/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `User entered this terminal command: "${cmd}"
          
Analyze this command and provide:
1. What it does (1 sentence)
2. Any potential concerns
3. Should it be executed? (yes/no)
4. The actual output if executed

Format your response as:
ANALYSIS: [what it does]
CONCERNS: [any concerns or "None"]
EXECUTE: [yes/no]
OUTPUT: [simulated output]`,
          app: "terminal",
        }),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null)
        throw new Error(
          errorBody?.message || errorBody?.error || `Request failed (${response.status})`,
        )
      }

      const { text } = await response.json()

      setHistory((prev) => {
        const filtered = prev.filter((h) => h.type !== "thinking")
        return [...filtered, { type: "agent", content: text }]
      })

      const scriptOutput = executeScriptMode(cmd)
      if (
        scriptOutput &&
        scriptOutput !== "__CLEAR__" &&
        scriptOutput !== "__DEMO__" &&
        !scriptOutput.includes("command not found")
      ) {
        setHistory((prev) => [...prev, { type: "output", content: scriptOutput }])
      }
    } catch (error) {
      setHistory((prev) => {
        const filtered = prev.filter((h) => h.type !== "thinking")
        return [
          ...filtered,
          {
            type: "output",
            content: `Agent error: ${
              error instanceof Error ? error.message : "Unable to analyze command."
            } Falling back to direct execution.`,
          },
        ]
      })

      const output = executeScriptMode(cmd)
      if (output === "__CLEAR__") {
        setHistory([])
      } else if (output && output !== "__DEMO__") {
        setHistory((prev) => [...prev, { type: "output", content: output }])
      }
    } finally {
      setIsThinking(false)
      setIsProcessing(false)
      setCurrentThinking(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentCommand.trim() || isThinking || demoState.active) return

    const cmd = currentCommand.trim()
    setHistory((prev) => [...prev, { type: "input", content: `developer@AgentOS ~ % ${cmd}` }])
    setCurrentCommand("")

    if (cmd === "clear") {
      setHistory([])
      return
    }

    if (cmd === "demo" || cmd === "demo reset") {
      const output = executeScriptMode(cmd)
      if (output && output !== "__DEMO__") {
        setHistory((prev) => [...prev, { type: "output", content: output }])
      }
      return
    }

    if (terminalMode === "agent" && globalEnabled && cmd !== "agent off" && !cmd.startsWith("agent ")) {
      await executeAgentMode(cmd)
    } else {
      const output = executeScriptMode(cmd)
      if (output && output !== "__CLEAR__" && output !== "__DEMO__") {
        setHistory((prev) => [...prev, { type: "output", content: output }])
      }
    }
  }

  const renderLine = (line: HistoryLine, index: number) => {
    const getIcon = (iconType?: string) => {
      switch (iconType) {
        case "script":
          return <Code2 className="w-3.5 h-3.5" />
        case "branch":
          return <ArrowRight className="w-3.5 h-3.5" />
        case "agent":
          return <Brain className="w-3.5 h-3.5" />
        case "command":
          return <span className="text-terminal-prompt font-bold">$</span>
        case "natural":
          return <MessageSquare className="w-3.5 h-3.5" />
        case "success":
          return <CheckCircle2 className="w-3.5 h-3.5" />
        case "warning":
          return <AlertCircle className="w-3.5 h-3.5" />
        case "thought":
          return <Brain className="w-3 h-3 opacity-70" />
        case "reasoning":
          return <Zap className="w-3 h-3 opacity-70" />
        case "magic":
          return <Shuffle className="w-3.5 h-3.5" />
        case "refresh":
          return <Play className="w-3.5 h-3.5" />
        case "load":
          return <span className="text-terminal-step opacity-60">●</span>
        case "exec":
          return <span className="text-terminal-result">▶</span>
        case "store":
          return <span className="text-success">◆</span>
        case "eval":
          return <span className="text-terminal-step opacity-60">?</span>
        case "cond":
          return <span className="text-success">✓</span>
        case "jump":
          return <span className="text-info">→</span>
        case "return":
          return <span className="text-terminal-result">◀</span>
        default:
          return null
      }
    }

    const baseClasses = "leading-relaxed whitespace-pre-wrap break-all"

    switch (line.type) {
      case "header":
        return (
          <div
            key={index}
            className={`${baseClasses} text-terminal-header text-center font-bold text-base tracking-wider py-1`}
          >
            {line.content}
          </div>
        )
      case "subheader":
        return (
          <div key={index} className={`${baseClasses} text-terminal-subheader text-center text-sm`}>
            {line.content}
          </div>
        )
      case "divider":
        return (
          <div key={index} className={`${baseClasses} text-terminal-divider text-center select-none`}>
            {line.content || " "}
          </div>
        )
      case "step-label":
        return (
          <div key={index} className={`${baseClasses} flex items-center gap-2 mt-3 mb-1`}>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-terminal-highlight-bg text-terminal-header font-semibold text-xs uppercase tracking-wide">
              {getIcon(line.icon)}
              {line.content}
            </span>
          </div>
        )
      case "code-block":
        return (
          <div
            key={index}
            className={`${baseClasses} flex items-center gap-2 my-2 px-3 py-2 rounded bg-terminal-highlight-bg border-l-2 border-terminal-code`}
          >
            {getIcon(line.icon)}
            <code className="text-terminal-code font-mono">{line.content}</code>
          </div>
        )
      case "step-content":
        return (
          <div key={index} className={`${baseClasses} flex items-center gap-3 pl-6 py-0.5 text-terminal-foreground`}>
            <span className="w-4 flex justify-center">{getIcon(line.icon)}</span>
            <code className="font-mono text-sm">{line.content}</code>
          </div>
        )
      case "result-success":
        return (
          <div
            key={index}
            className={`${baseClasses} flex items-center gap-2 px-3 py-2 my-1 rounded bg-success/10 border border-success/30`}
          >
            {getIcon(line.icon)}
            <span className="text-success font-semibold">{line.content}</span>
          </div>
        )
      case "result-info":
        return (
          <div
            key={index}
            className={`${baseClasses} flex items-center gap-2 px-3 py-2 my-1 rounded bg-info/10 border border-info/30`}
          >
            {getIcon(line.icon)}
            <span className="text-info font-semibold">{line.content}</span>
          </div>
        )
      case "result-warning":
        return (
          <div
            key={index}
            className={`${baseClasses} flex items-center gap-2 px-3 py-2 my-1 rounded bg-warning/10 border border-warning/30`}
          >
            {getIcon(line.icon)}
            <span className="text-warning font-semibold">{line.content}</span>
          </div>
        )
      case "agent-thought":
        return (
          <div
            key={index}
            className={`${baseClasses} flex items-start gap-2 pl-4 py-1 border-l-2 border-terminal-agent-thought/40`}
          >
            <span className="text-terminal-agent-thought mt-0.5">{getIcon(line.icon)}</span>
            <span className="text-terminal-agent-thought italic">{line.content}</span>
          </div>
        )
      case "agent-decision":
        return (
          <div
            key={index}
            className={`${baseClasses} flex items-center gap-2 ml-4 px-3 py-2 my-1 rounded bg-agent-primary/10 border border-agent-primary/30`}
          >
            <Cpu className="w-4 h-4 text-terminal-agent-decision" />
            <span className="text-terminal-agent-decision font-medium">{line.content}</span>
          </div>
        )
      case "insight-title":
        return (
          <div key={index} className={`${baseClasses} flex items-center gap-2 mt-2 mb-1`}>
            <span className="text-terminal-header">{getIcon(line.icon)}</span>
            <span className="text-terminal-header font-bold tracking-wide">{line.content}</span>
          </div>
        )
      case "insight-item":
        return (
          <div key={index} className={`${baseClasses} pl-6 py-0.5 text-terminal-foreground`}>
            <span className="text-terminal-divider mr-2">•</span>
            {line.content}
          </div>
        )
      case "prompt-hint":
        return (
          <div key={index} className={`${baseClasses} flex items-center gap-2 mt-2 text-info`}>
            {getIcon(line.icon)}
            <span className="font-medium">{line.content}</span>
          </div>
        )
      case "muted":
        return (
          <div key={index} className={`${baseClasses} text-terminal-muted text-sm`}>
            {line.content}
          </div>
        )
      case "thinking":
        return (
          <div key={index} className={`${baseClasses} text-agent-primary italic flex items-center gap-2`}>
            <Loader2 className="w-3 h-3 animate-spin" />
            {line.content}
          </div>
        )
      case "agent":
        return (
          <div key={index} className={`${baseClasses} text-info bg-info/10 p-2 rounded my-1 border-l-2 border-info`}>
            {line.content}
          </div>
        )
      case "input":
        return (
          <div key={index} className={`${baseClasses} text-terminal-input font-medium`}>
            {line.content}
          </div>
        )
      default:
        return (
          <div key={index} className={`${baseClasses} text-terminal-foreground`}>
            {line.content}
          </div>
        )
    }
  }

  return (
    <div className="h-full flex flex-col bg-terminal-bg">
      <div className="flex items-center justify-between px-4 py-2 bg-secondary border-b border-border">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Agent Terminal</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (!demoState.active) {
                setHistory((prev) => [...prev, { type: "input", content: `developer@AgentOS ~ % demo` }])
                runDemoScript()
              }
            }}
            disabled={demoState.active}
            className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium bg-success/20 text-success hover:bg-success/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-3 h-3" />
            Run Demo
          </button>

          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <button
              onClick={() => setTerminalMode("script")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors ${
                terminalMode === "script"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <TerminalIcon className="w-3 h-3" />
              Script
            </button>
            <button
              onClick={() => setTerminalMode("agent")}
              disabled={!globalEnabled}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-colors ${
                terminalMode === "agent"
                  ? "bg-agent-primary text-agent-primary-foreground"
                  : globalEnabled
                    ? "text-muted-foreground hover:text-foreground"
                    : "text-muted-foreground/50 cursor-not-allowed"
              }`}
            >
              <Bot className="w-3 h-3" />
              Agent
              {terminalMode === "agent" && <Sparkles className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Terminal content */}
      <div
        ref={terminalRef}
        className="flex-1 font-mono text-xs md:text-sm p-4 overflow-auto cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {history.map((line, i) => renderLine(line, i))}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 flex-wrap mt-2">
          <span className="text-info">developer@AgentOS</span>
          <span className="text-terminal-input">~</span>
          <span className="text-terminal-prompt">{terminalMode === "agent" ? ">" : "%"}</span>
          <input
            ref={inputRef}
            type="text"
            value={currentCommand}
            onChange={(e) => setCurrentCommand(e.target.value)}
            disabled={isThinking || demoState.active}
            className="flex-1 min-w-[200px] bg-transparent outline-none text-terminal-foreground disabled:opacity-50"
            autoFocus
          />
          {isThinking || demoState.active ? <Loader2 className="w-4 h-4 text-agent-primary animate-spin" /> : null}
        </form>
      </div>
    </div>
  )
}
