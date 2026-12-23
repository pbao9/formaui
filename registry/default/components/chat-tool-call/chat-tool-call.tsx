"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  Copy,
  LoaderCircle,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react"
import { Collapsible } from "radix-ui"

export type ChatToolVariant = "solid" | "glass"
export type ChatToolStatus = "pending" | "running" | "done" | "error"
export type ChatPermissionDecision = "allowed-once" | "allowed-session" | "denied"

export type ChatToolCallProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: ChatToolVariant
  name: string
  status: ChatToolStatus
  input?: string
  output?: string
  durationMs?: number
  defaultOpen?: boolean
}

const focusClass =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

const statusMeta: Record<ChatToolStatus, { label: string; cls: string; icon: React.ReactNode }> = {
  pending: {
    label: "Queued",
    cls: "bg-foreground/8 text-muted-foreground",
    icon: <Clock className="size-3" />,
  },
  running: {
    label: "Running",
    cls: "bg-sky-500/16 text-sky-700 dark:text-sky-300",
    icon: <LoaderCircle className="size-3 animate-spin" />,
  },
  done: {
    label: "Done",
    cls: "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300",
    icon: <Check className="size-3" />,
  },
  error: {
    label: "Failed",
    cls: "bg-red-500/16 text-red-700 dark:text-red-300",
    icon: <CircleAlert className="size-3" />,
  },
}

function CopyPayload({ text, isGlass }: { text: string; isGlass: boolean }) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(t)
  }, [copied])

  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy payload"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
        } catch {
          setCopied(false)
        }
      }}
      className={cn(
        "grid size-6 cursor-pointer place-items-center rounded-md text-muted-foreground hover:text-foreground",
        isGlass ? "glass-hover" : "hover:bg-muted",
        focusClass
      )}
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
    </button>
  )
}

export function ChatToolCall({
  variant = "solid",
  name,
  status,
  input,
  output,
  durationMs,
  defaultOpen,
  className,
  ...props
}: ChatToolCallProps) {
  const isGlass = variant === "glass"
  const meta = statusMeta[status]
  const sections = [
    { key: "Input", value: input },
    { key: "Output", value: output },
  ].filter((item): item is { key: string; value: string } => Boolean(item.value))

  return (
    <div data-slot="chat-tool-call" data-variant={variant} className={cn("w-full", className)} {...props}>
      <Collapsible.Root
        defaultOpen={defaultOpen ?? status === "error"}
        className={cn(
          "overflow-hidden rounded-2xl text-foreground",
          isGlass ? "glass glass-soft" : "border bg-card"
        )}
      >
        <Collapsible.Trigger
          disabled={sections.length === 0}
          className={cn(
            "group/trigger flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs disabled:cursor-default",
            isGlass ? "glass-hover" : "hover:bg-muted/60",
            focusClass
          )}
        >
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-lg bg-foreground/8">
            <Terminal className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1 truncate font-mono font-medium">{name}</span>
          {durationMs !== undefined && status === "done" && (
            <span className="hidden text-[11px] tabular-nums text-muted-foreground sm:inline">
              {durationMs}ms
            </span>
          )}
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", meta.cls)}>
            <span aria-hidden>{meta.icon}</span>
            {meta.label}
          </span>
          {sections.length > 0 && (
            <ChevronDown
              aria-hidden
              className="size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/trigger:rotate-180"
            />
          )}
        </Collapsible.Trigger>

        <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
          <div className={cn("space-y-2.5 border-t p-3.5", isGlass && "border-foreground/10")}>
            {sections.map(({ key, value }) => (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground">{key}</span>
                  <CopyPayload text={value} isGlass={isGlass} />
                </div>
                <pre className="overflow-x-auto rounded-xl bg-foreground/6 p-2.5 font-mono text-xs leading-5">
                  {value}
                </pre>
              </div>
            ))}
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}

export type ChatPermissionCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: ChatToolVariant
  title: string
  command: string
  reason?: string
  decision?: ChatPermissionDecision
  onDecision?: (decision: ChatPermissionDecision) => void
}

export function ChatPermissionCard({
  variant = "solid",
  title,
  command,
  reason,
  decision,
  onDecision,
  className,
  ...props
}: ChatPermissionCardProps) {
  const isGlass = variant === "glass"

  if (decision) {
    const labelMap: Record<ChatPermissionDecision, string> = {
      "allowed-once": "Allowed once",
      "allowed-session": "Allowed for session",
      denied: "Denied",
    }
    const denied = decision === "denied"
    return (
      <div
        data-slot="chat-permission-card"
        className={cn(
          "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs text-foreground",
          isGlass ? "glass glass-soft" : "border bg-card",
          className
        )}
        {...props}
      >
        <span
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full",
            denied
              ? "bg-red-500/16 text-red-700 dark:text-red-300"
              : "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300"
          )}
        >
          {denied ? <X className="size-3" /> : <Check className="size-3" />}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
          {labelMap[decision]}
        </span>
      </div>
    )
  }

  return (
    <div
      data-slot="chat-permission-card"
      className={cn(
        "w-full space-y-2.5 rounded-2xl p-3.5 text-xs text-foreground",
        isGlass ? "glass glass-strong" : "border border-amber-500/35 bg-card",
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-2.5">
        <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-amber-500/18 text-amber-800 dark:text-amber-300">
          <ShieldAlert className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{title}</div>
          {reason && <div className="mt-0.5 text-muted-foreground">{reason}</div>}
        </div>
      </div>
      <pre className="overflow-x-auto rounded-xl bg-foreground/6 px-3 py-2 font-mono text-xs">
        {command}
      </pre>
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => onDecision?.("denied")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 font-medium text-muted-foreground hover:text-foreground",
            isGlass ? "glass-hover" : "hover:bg-muted",
            focusClass
          )}
        >
          <X className="size-3.5" aria-hidden />
          Deny
        </button>
        <button
          type="button"
          onClick={() => onDecision?.("allowed-session")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 font-medium",
            isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted",
            focusClass
          )}
        >
          Allow session
        </button>
        <button
          type="button"
          onClick={() => onDecision?.("allowed-once")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 font-medium text-primary-foreground hover:opacity-90",
            focusClass
          )}
        >
          <Check className="size-3.5" aria-hidden />
          Allow once
        </button>
      </div>
    </div>
  )
}
