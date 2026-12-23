"use client"

import * as React from "react"
import { Bug, Code2, FileText, Sparkles } from "lucide-react"

import {
  PromptSuggestions,
  type PromptSuggestionItem,
  type PromptSuggestionsLayout,
  type PromptSuggestionsVariant,
} from "./prompt-suggestions"

const suggestions: PromptSuggestionItem[] = [
  {
    id: "review-pr",
    label: "Audit this diff for race conditions",
    description: "Check async effects, stale closures, and concurrent state writes.",
    prompt: "Audit the current pull request diff for race conditions and stale closures.",
    category: "Code",
    icon: <Bug className="size-3.5" />,
  },
  {
    id: "refactor-api",
    label: "Convert REST handler to streaming",
    description: "Stream Server-Sent Events with abort signal cleanup.",
    prompt: "Refactor the chat completion route to stream SSE chunks with AbortSignal support.",
    category: "Code",
    icon: <Code2 className="size-3.5" />,
  },
  {
    id: "release-notes",
    label: "Draft concise release notes",
    description: "Group merged commits into user-facing highlights and breaking changes.",
    prompt: "Draft concise release notes from the last 15 commits grouped by impact.",
    category: "Writing",
    icon: <FileText className="size-3.5" />,
  },
  {
    id: "architecture",
    label: "Compare caching strategies",
    description: "Trade-offs between edge revalidation, Redis, and stale-while-revalidate.",
    prompt: "Compare ISR, Redis, and stale-while-revalidate for a multi-tenant dashboard.",
    category: "Research",
    icon: <Sparkles className="size-3.5" />,
  },
]

export default function PromptSuggestionsDemo() {
  const [variant, setVariant] = React.useState<PromptSuggestionsVariant>("solid")
  const [layout, setLayout] = React.useState<PromptSuggestionsLayout>("cards")
  const [selectedPrompt, setSelectedPrompt] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label="Layout mode"
          className="inline-flex rounded-full border bg-card p-0.5 text-xs"
        >
          {(["cards", "chips"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={layout === mode}
              onClick={() => setLayout(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                layout === mode
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div
          role="radiogroup"
          aria-label="Surface mode"
          className="inline-flex rounded-full border bg-card p-0.5 text-xs"
        >
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                variant === mode
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`space-y-3 rounded-3xl p-5 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <PromptSuggestions
          variant={variant}
          layout={layout}
          heading="Start a conversation"
          subtitle="Pick a suggestion to populate the composer"
          items={suggestions}
          onSelect={(item) => setSelectedPrompt(item.prompt)}
        />

        {selectedPrompt && (
          <div
            className={`rounded-2xl px-3.5 py-2.5 text-xs ${
              variant === "glass" ? "glass glass-soft" : "border bg-card/70"
            }`}
          >
            <span className="font-semibold text-foreground">Sent: </span>
            <span className="text-muted-foreground">{selectedPrompt}</span>
          </div>
        )}
      </div>
    </div>
  )
}
