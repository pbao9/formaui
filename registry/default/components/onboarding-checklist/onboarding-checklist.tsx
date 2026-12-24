"use client"

import * as React from "react"
import { cn } from "cn"
import { Check } from "lucide-react"

export type ChecklistItem = {
  id: string
  title: string
  description?: string
  done: boolean
  action?: React.ReactNode
}

export type OnboardingChecklistProps = Omit<React.ComponentProps<"section">, "onToggle"> & {
  title: string
  items: ChecklistItem[]
  onToggle?: (id: string, done: boolean) => void
}

export function OnboardingChecklist({
  title,
  items,
  onToggle,
  className,
  ...props
}: OnboardingChecklistProps) {
  const completed = items.filter((item) => item.done).length

  return (
    <section
      data-slot="onboarding-checklist"
      className={cn("w-full rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]", className)}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">
          {completed} of {items.length}
        </p>
      </div>
      <progress
        value={completed}
        max={items.length || 1}
        aria-label={`${title} progress`}
        className="mt-3 block h-2 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
      />
      <ul className="mt-2 divide-y">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 py-3">
            <button
              type="button"
              role="checkbox"
              aria-checked={item.done}
              aria-label={item.title}
              disabled={!onToggle}
              onClick={() => onToggle?.(item.id, !item.done)}
              className={cn(
                "mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border border-input disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                item.done && "border-primary bg-primary text-primary-foreground"
              )}
            >
              {item.done && <Check aria-hidden className="size-3" />}
            </button>
            <div className="min-w-0 flex-1 text-sm">
              <p className={cn("font-medium", item.done && "text-muted-foreground line-through")}>
                {item.title}
              </p>
              {item.description && !item.done && (
                <p className="text-muted-foreground">{item.description}</p>
              )}
              {item.action && !item.done && <div className="mt-2">{item.action}</div>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
