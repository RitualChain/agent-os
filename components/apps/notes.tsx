"use client"

import { useState } from "react"
import { Plus, Trash2, Search, Sparkles, Loader2, Tag, FolderOpen, Bot, Lightbulb } from "lucide-react"
import { useAgent } from "@/lib/agent-context"

interface Note {
  id: number
  title: string
  content: string
  date: string
  folder: string
  tags?: string[]
  aiSummary?: string
  aiCategory?: string
}

const initialNotes: Note[] = [
  {
    id: 1,
    title: "Meeting Notes",
    content:
      "Discussed project timeline and deliverables for Q1 2024.\n\nKey Points:\n- Launch date: March 15\n- Team size: 8 developers\n- Budget approved\n- Weekly standups on Mondays",
    date: "Today",
    folder: "Work",
  },
  {
    id: 2,
    title: "Shopping List",
    content:
      "Groceries:\n- Milk\n- Eggs\n- Bread\n- Coffee\n- Fruits\n- Vegetables\n\nHousehold:\n- Paper towels\n- Dish soap",
    date: "Yesterday",
    folder: "Personal",
  },
  {
    id: 3,
    title: "App Ideas",
    content:
      "New productivity app concept:\n\n1. Time tracking with AI suggestions\n2. Smart task prioritization\n3. Integration with calendar\n4. Focus mode with ambient sounds\n5. Weekly productivity reports",
    date: "Jan 10",
    folder: "Ideas",
  },
  {
    id: 4,
    title: "Book Recommendations",
    content:
      "To Read:\n- Atomic Habits by James Clear\n- Deep Work by Cal Newport\n- The Pragmatic Programmer\n- Clean Code by Robert Martin",
    date: "Jan 8",
    folder: "Personal",
  },
]

export function Notes() {
  const { state, setIsProcessing, setCurrentThinking } = useAgent()
  const { notesAiEnabled, globalEnabled } = state

  const [notes, setNotes] = useState<Note[]>(initialNotes)
  const [selectedNote, setSelectedNote] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analyzingNoteId, setAnalyzingNoteId] = useState<number | null>(null)
  const [aiError, setAiError] = useState<string | null>(null)

  const currentNote = notes.find((n) => n.id === selectedNote)

  const handleAddNote = () => {
    const newNote: Note = {
      id: Date.now(),
      title: "Untitled Note",
      content: "",
      date: "Today",
      folder: "Notes",
    }
    setNotes([newNote, ...notes])
    setSelectedNote(newNote.id)
  }

  const handleDeleteNote = () => {
    setNotes(notes.filter((n) => n.id !== selectedNote))
    if (notes.length > 1) {
      setSelectedNote(notes[0].id === selectedNote ? notes[1].id : notes[0].id)
    }
  }

  const handleUpdateContent = (content: string) => {
    setNotes(notes.map((n) => (n.id === selectedNote ? { ...n, content } : n)))
  }

  const handleUpdateTitle = (title: string) => {
    setNotes(notes.map((n) => (n.id === selectedNote ? { ...n, title } : n)))
  }

  const handleAiCategorize = async (noteId: number) => {
    if (!globalEnabled || !notesAiEnabled) return

    const note = notes.find((n) => n.id === noteId)
    if (!note) return

    setIsAnalyzing(true)
    setAnalyzingNoteId(noteId)
    setAiError(null)
    setIsProcessing(true)
    setCurrentThinking(`Analyzing "${note.title}"...`)

    try {
      const response = await fetch("/api/agent/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Analyze this note and categorize it. This demonstrates a SPECIALIZED agent - focused only on note organization.

Title: ${note.title}
Content: ${note.content}

Respond with a JSON object (no markdown):
{
  "category": "Work|Personal|Ideas|Reference|Tasks",
  "tags": ["tag1", "tag2", "tag3"],
  "summary": "One sentence summary",
  "suggestedFolder": "folder name"
}`,
          app: "notes",
        }),
      })

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null)
        throw new Error(
          errorBody?.message || errorBody?.error || `Request failed (${response.status})`,
        )
      }

      const { text } = await response.json()

      // Parse the AI response
      try {
        // Clean the response - remove markdown code blocks if present
        const cleanedText = text
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim()
        const parsed = JSON.parse(cleanedText)

        setNotes((prev) =>
          prev.map((n) =>
            n.id === noteId
              ? {
                  ...n,
                  tags: parsed.tags || [],
                  aiSummary: parsed.summary,
                  aiCategory: parsed.category,
                  folder: parsed.suggestedFolder || n.folder,
                }
              : n,
          ),
        )
      } catch {
        // Silently handle parse errors - AI response format may vary
      }
    } catch (error) {
      setAiError(
        error instanceof Error ? error.message : "Categorization failed. Please try again.",
      )
    } finally {
      setIsAnalyzing(false)
      setAnalyzingNoteId(null)
      setIsProcessing(false)
      setCurrentThinking(null)
    }
  }

  const handleCategorizeAll = async () => {
    if (!globalEnabled || !notesAiEnabled) return

    for (const note of notes) {
      if (!note.aiCategory) {
        await handleAiCategorize(note.id)
        await new Promise((r) => setTimeout(r, 500)) // Small delay between requests
      }
    }
  }

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags?.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  return (
    <div className="flex h-full bg-notes-bg">
      {/* Sidebar */}
      <div className="w-72 border-r border-notes-muted/30 flex flex-col bg-notes-surface">
        <div className="p-4 border-b border-notes-muted/30">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-notes-foreground">Notes</h2>
            <div className="flex gap-2">
              <button
                onClick={handleAddNote}
                className="p-1.5 hover:bg-notes-muted/20 rounded-lg transition-colors"
                title="New Note"
              >
                <Plus className="w-5 h-5 text-notes-muted" />
              </button>
              <button
                onClick={handleDeleteNote}
                className="p-1.5 hover:bg-notes-muted/20 rounded-lg transition-colors"
                title="Delete Note"
              >
                <Trash2 className="w-5 h-5 text-notes-muted" />
              </button>
            </div>
          </div>

          <button
            onClick={handleCategorizeAll}
            disabled={!globalEnabled || !notesAiEnabled || isAnalyzing}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              globalEnabled && notesAiEnabled
                ? "bg-agent-primary/20 text-agent-primary hover:bg-agent-primary/30"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                AI Categorize All
              </>
            )}
          </button>

          {!globalEnabled || !notesAiEnabled ? (
            <p className="text-xs text-notes-muted mt-2 text-center">Enable Agent OS to use AI features</p>
          ) : (
            <p className="text-xs text-agent-primary mt-2 text-center flex items-center justify-center gap-1">
              <Lightbulb className="w-3 h-3" />
              Specialized note agent active
            </p>
          )}
        </div>

        <div className="p-3 border-b border-notes-muted/30">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-notes-muted" />
            <input
              type="text"
              placeholder="Search notes or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-card border border-notes-muted/30 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {filteredNotes.map((note) => (
            <button
              key={note.id}
              className={`w-full p-4 text-left border-b border-notes-muted/20 hover:bg-notes-muted/10 transition-colors ${
                selectedNote === note.id ? "bg-notes-muted/20" : ""
              }`}
              onClick={() => setSelectedNote(note.id)}
            >
              <div className="flex items-center justify-between">
                <div className="font-semibold text-sm mb-1 text-notes-foreground">{note.title}</div>
                {analyzingNoteId === note.id && <Loader2 className="w-3 h-3 text-agent-primary animate-spin" />}
              </div>
              <div className="text-xs text-notes-muted mb-2 flex items-center gap-2">
                <span>{note.date}</span>
                <span>-</span>
                <span className="flex items-center gap-1">
                  <FolderOpen className="w-3 h-3" />
                  {note.folder}
                </span>
                {note.aiCategory && (
                  <>
                    <span>-</span>
                    <span className="flex items-center gap-1 text-agent-primary">
                      <Bot className="w-3 h-3" />
                      {note.aiCategory}
                    </span>
                  </>
                )}
              </div>
              {note.tags && note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {note.tags.slice(0, 3).map((tag, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 bg-agent-primary/20 text-agent-primary text-[10px] rounded flex items-center gap-1"
                    >
                      <Tag className="w-2 h-2" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="text-xs text-notes-muted line-clamp-2">{note.aiSummary || note.content}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {currentNote && (
          <>
            {currentNote.aiCategory && (
              <div className="px-8 py-3 bg-agent-primary/10 border-b border-agent-primary/30 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-agent-primary" />
                    <span className="text-sm font-medium text-agent-primary">AI Analysis</span>
                  </div>
                  <span className="px-2 py-0.5 bg-agent-primary/20 text-agent-primary text-xs rounded-full">
                    {currentNote.aiCategory}
                  </span>
                  {currentNote.tags?.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-card text-agent-primary text-xs rounded-full border border-agent-primary/30"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => handleAiCategorize(currentNote.id)}
                  disabled={isAnalyzing}
                  className="text-xs text-agent-primary hover:text-agent-primary/80"
                >
                  Re-analyze
                </button>
              </div>
            )}

            {/* Note header with categorize button */}
            <div className="px-8 pt-8 pb-4 flex items-start justify-between">
              <input
                type="text"
                placeholder="Title"
                className="flex-1 text-3xl font-bold focus:outline-none bg-transparent text-notes-foreground placeholder-notes-muted"
                value={currentNote.title}
                onChange={(e) => handleUpdateTitle(e.target.value)}
              />
              {!currentNote.aiCategory && globalEnabled && notesAiEnabled && (
                <button
                  onClick={() => handleAiCategorize(currentNote.id)}
                  disabled={isAnalyzing}
                  className="flex items-center gap-1 px-3 py-1.5 bg-agent-primary/20 text-agent-primary rounded-lg text-sm hover:bg-agent-primary/30 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Categorize
                </button>
              )}
            </div>

            {currentNote.aiSummary && (
              <div className="px-8 pb-4">
                <p className="text-sm text-notes-muted italic bg-notes-surface p-3 rounded-lg">
                  <span className="font-medium">AI Summary:</span> {currentNote.aiSummary}
                </p>
              </div>
            )}

            {aiError && (
              <div className="px-8 pb-4">
                <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                  <span className="font-medium">Categorization failed:</span> {aiError}
                </p>
              </div>
            )}

            <div className="flex-1 px-8 pb-8 overflow-auto">
              <textarea
                className="w-full h-full resize-none focus:outline-none text-notes-foreground bg-transparent text-lg leading-relaxed"
                placeholder="Start typing..."
                value={currentNote.content}
                onChange={(e) => handleUpdateContent(e.target.value)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
