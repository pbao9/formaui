"use client"

import * as React from "react"
import { cn } from "cn"
import { Brain, Check, ChevronDown, LoaderCircle } from "lucide-react"
import { Collapsible } from "radix-ui"

export type GlassReasoningStep = {
  id: string
  label: string
  detail?: string
  status?: "done" | "running" | "pending"
}

export type GlassReasoningProps = Omit<React.ComponentProps<"div">, "children"> & {
  title?: string
  content?: string
  steps?: GlassReasoningStep[]
  streaming?: boolean
  durationSeconds?: number
  defaultOpen?: boolean
}

const focusClass =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

export function GlassReasoning({
  title,
  content,
  steps = [],
  streaming = false,
  durationSeconds,
  defaultOpen,
  className,
  ...props
}: GlassReasoningProps) {
  const [open, setOpen] = React.useState(defaultOpen ?? streaming)
  const [liveElapsed, setLiveElapsed] = React.useState(durationSeconds ?? 0)
  const isOpen = streaming ? true : open

  React.useEffect(() => {
    if (!streaming) return
    const start = Date.now()
    const timer = window.setInterval(() => {
      setLiveElapsed(Math.max(1, Math.round((Date.now() - start) / 1000)))
    }, 500)
    return () => window.clearInterval(timer)
  }, [streaming])

  const elapsed = streaming ? liveElapsed : (durationSeconds ?? liveElapsed)

  const heading =
    title ??
    (streaming
      ? `Thinking${elapsed > 0 ? ` · ${elapsed}s` : "..."}`
      : elapsed > 0
        ? `Thought for ${elapsed}s`
        : "Reasoning")

  return (
    <div data-slot="glass-reasoning" className={cn("w-full", className)} {...props}>
      <Collapsible.Root
        open={isOpen}
        onOpenChange={setOpen}
        className="glass glass-soft overflow-hidden rounded-2xl text-foreground"
      >
        <Collapsible.Trigger
          className={cn(
            "group/trigger glass-hover flex min-h-10 w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-foreground/85",
            focusClass
          )}
        >
          <span
            aria-hidden
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-full bg-foreground/8 text-foreground/75",
              streaming && "animate-pulse"
            )}
          >
            {streaming ? <LoaderCircle className="size-3 animate-spin" /> : <Brain className="size-3" />}
          </span>
          <span className="min-w-0 flex-1 truncate tabular-nums">{heading}</span>
          {steps.length > 0 && (
            <span className="rounded-full bg-foreground/8 px-2 py-0.5 text-[11px] tabular-nums text-foreground/70">
              {steps.filter((s) => s.status === "done").length}/{steps.length}
            </span>
          )}
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-foreground/60 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
          />
        </Collapsible.Trigger>

        <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
          <div className="space-y-3 border-t border-foreground/10 px-3.5 py-3 text-xs leading-relaxed text-foreground/80">
            {content && <p className="whitespace-pre-wrap">{content}</p>}

            {steps.length > 0 && (
              <ol className="space-y-2">
                {steps.map((step) => {
                  const status = step.status ?? "done"
                  return (
                    <li key={step.id} className="flex items-start gap-2.5">
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                          status === "done" && "bg-emerald-500/18 text-emerald-700 dark:text-emerald-300",
                          status === "running" && "bg-primary/18 text-primary",
                          status === "pending" && "bg-foreground/10 text-foreground/50"
                        )}
                      >
                        {status === "done" ? (
                          <Check className="size-2.5" />
                        ) : status === "running" ? (
                          <LoaderCircle className="size-2.5 animate-spin" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-current" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-foreground/90">{step.label}</div>
                        {step.detail && (
                          <div className="mt-0.5 font-mono text-[11px] text-foreground/65">
                            {step.detail}
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
