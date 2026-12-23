"use client"

import * as React from "react"
import { TagInput, type TagInputVariant } from "./tag-input"

export default function TagInputDemo() {
  const [variant, setVariant] = React.useState<TagInputVariant>("solid")
  const [tags, setTags] = React.useState<string[]>(["design-system", "react", "typescript"])

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950/60"
            : ""
        }
      >
        <div className="space-y-2">
          <TagInput
            label="Project topics"
            value={tags}
            onChange={setTags}
            maxTags={8}
            placeholder="Type a tag and press Enter or comma..."
            variant={variant}
          />
          <p className="text-xs text-muted-foreground">
            Press Enter or comma to add, paste comma-separated values, or press Backspace to remove.
          </p>
        </div>
      </div>
    </div>
  )
}
