"use client"

import * as React from "react"

import {
  AssigneePicker,
  type AssigneeOption,
  type AssigneeStackMode,
} from "./assignee-picker"

const TEAM: AssigneeOption[] = [
  { id: "adam", name: "Adam Marsh", role: "Design" },
  { id: "priya", name: "Priya Raman", role: "Research" },
  { id: "nora", name: "Nora Wilder", role: "Engineering" },
  { id: "marco", name: "Marco Bellini", role: "Product" },
]

export default function AssigneePickerDemo() {
  const [selected, setSelected] = React.useState<string[]>(["adam", "priya"])
  const [stack, setStack] = React.useState<AssigneeStackMode>("row")
  const [overlap, setOverlap] = React.useState(10)
  const [corner, setCorner] = React.useState(20)
  const [stroke, setStroke] = React.useState(true)

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
        <div
          role="radiogroup"
          aria-label="Stack layout"
          className="inline-flex rounded-full border bg-card p-0.5"
        >
          {(["row", "grid"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={stack === mode}
              onClick={() => setStack(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                stack === mode
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-muted-foreground">
          <span>Overlap</span>
          <input
            type="range"
            min={0}
            max={22}
            value={overlap}
            onChange={(event) => setOverlap(Number(event.target.value))}
            className="w-20 accent-foreground"
          />
          <span className="w-7 text-right font-mono text-foreground">{overlap}px</span>
        </label>

        <label className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-muted-foreground">
          <span>Corner</span>
          <input
            type="range"
            min={0}
            max={26}
            value={corner}
            onChange={(event) => setCorner(Number(event.target.value))}
            className="w-20 accent-foreground"
          />
          <span className="w-7 text-right font-mono text-foreground">{corner}px</span>
        </label>

        <button
          type="button"
          onClick={() => setStroke((value) => !value)}
          aria-pressed={stroke}
          className={`cursor-pointer rounded-full border px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
            stroke
              ? "border-foreground bg-foreground text-background"
              : "bg-card text-muted-foreground hover:text-foreground"
          }`}
        >
          Stroke
        </button>
      </div>

      <div className="flex min-h-[320px] w-full items-start justify-center rounded-3xl bg-muted/60 p-8 pt-10">
        <div className="w-[264px]">
          <AssigneePicker
            assignees={TEAM}
            value={selected}
            onValueChange={setSelected}
            defaultOpen
            closeOnOutsideClick={false}
            stack={stack}
            overlap={overlap}
            corner={corner}
            stroke={stroke}
          />
        </div>
      </div>
    </div>
  )
}
