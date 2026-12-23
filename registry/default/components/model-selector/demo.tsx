"use client"

import * as React from "react"

import {
  ModelSelector,
  type ModelOption,
  type ModelSelectorVariant,
} from "./model-selector"

const demoModels: ModelOption[] = [
  {
    id: "claude-sonnet-4",
    name: "Claude Sonnet 4",
    provider: "Anthropic",
    description: "Balanced speed and intelligence for daily engineering",
    contextWindow: "200K",
    capabilities: ["reasoning", "vision", "code", "tools"],
    pricingTier: "$$",
    badge: "Default",
  },
  {
    id: "claude-opus-4",
    name: "Claude Opus 4",
    provider: "Anthropic",
    description: "Deep architectural reasoning and complex refactors",
    contextWindow: "200K",
    capabilities: ["reasoning", "vision", "code"],
    pricingTier: "$$$",
  },
  {
    id: "gpt-4-1",
    name: "GPT-4.1",
    provider: "OpenAI",
    description: "Long-context instruction following and tool orchestration",
    contextWindow: "1M",
    capabilities: ["vision", "code", "tools"],
    pricingTier: "$$",
  },
  {
    id: "o3-mini",
    name: "o3-mini",
    provider: "OpenAI",
    description: "Compact reasoning model tuned for STEM and coding",
    contextWindow: "200K",
    capabilities: ["reasoning", "fast", "code"],
    pricingTier: "$",
  },
  {
    id: "gemini-2-5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    description: "Multimodal analysis across codebases, video, and docs",
    contextWindow: "1M",
    capabilities: ["reasoning", "vision", "tools"],
    pricingTier: "$$",
  },
  {
    id: "gemini-2-5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    description: "Low-latency streaming for high-throughput tasks",
    contextWindow: "1M",
    capabilities: ["fast", "vision", "tools"],
    pricingTier: "$",
  },
]

export default function ModelSelectorDemo() {
  const [variant, setVariant] = React.useState<ModelSelectorVariant>("solid")
  const [selectedId, setSelectedId] = React.useState<string>("claude-sonnet-4")
  const current = demoModels.find((m) => m.id === selectedId) ?? demoModels[0]

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center justify-end">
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
        className={`flex flex-col items-center gap-3 rounded-3xl p-6 ${
          variant === "glass"
            ? "bg-gradient-to-br from-sky-100 via-indigo-50 to-rose-100 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900"
            : ""
        }`}
      >
        <ModelSelector
          variant={variant}
          models={demoModels}
          value={selectedId}
          onValueChange={(id) => setSelectedId(id)}
        />

        <div
          className={`w-full max-w-sm rounded-2xl px-3.5 py-2.5 text-xs text-muted-foreground ${
            variant === "glass" ? "glass glass-soft" : "border bg-card/60"
          }`}
        >
          Active: <span className="font-semibold text-foreground">{current.name}</span>{" "}
          ({current.provider}) · <span className="font-mono">{current.contextWindow}</span>{" "}
          window
        </div>
      </div>
    </div>
  )
}
