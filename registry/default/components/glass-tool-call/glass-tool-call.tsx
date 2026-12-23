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

export type GlassToolCallStatus =
  | "pending"
  | "running"
  | "done"
  | "error"
  | "awaiting-approval"

export type GlassToolCallProps = Omit<React.ComponentProps<"div">, "children"> & {
  name: string
  status: GlassToolCallStatus
  input?: string
  output?: string
  durationMs?: number
  defaultOpen?: boolean
  onApprove?: () => void
  onDeny?: () => void
}

const focusClass =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

const statusMeta: Record<
  GlassToolCallStatus,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  pending: {
    label: "Queued",
    badgeClass: "bg-foreground/8 text-foreground/75",
    icon: <Clock className="size-3.5" />,
  },
  running: {
    label: "Running",
    badgeClass: "bg-sky-500/16 text-sky-700 dark:text-sky-300",
    icon: <LoaderCircle className="size-3.5 animate-spin" />,
  },
  done: {
    label: "Completed",
    badgeClass: "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300",
    icon: <Check className="size-3.5" />,
  },
  error: {
    label: "Failed",
    badgeClass: "bg-red-500/16 text-red-700 dark:text-red-300",
    icon: <CircleAlert className="size-3.5" />,
  },
  "awaiting-approval": {
    label: "Approval required",
    badgeClass: "bg-amber-500/18 text-amber-800 dark:text-amber-300",
    icon: <ShieldAlert className="size-3.5" />,
  },
}

function CopyCodeButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1600)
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
        "glass-hover grid size-6 cursor-pointer place-items-center rounded-md text-foreground/65 hover:text-foreground",
        focusClass
      )}
    >
      {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
    </button>
  )
}

export function GlassToolCall({
  name,
  status,
  input,
  output,
  durationMs,
  defaultOpen,
  onApprove,
  onDeny,
  className,
  ...props
}: GlassToolCallProps) {
  const meta = statusMeta[status]
  const sections = [
    { key: "Input", value: input },
    { key: "Output", value: output },
  ].filter((item): item is { key: string; value: string } => Boolean(item.value))

  const [open, setOpen] = React.useState(
    defaultOpen ?? (status === "awaiting-approval" || status === "error")
  )
  const isOpen = status === "awaiting-approval" ? true : open

  return (
    <div data-slot="glass-tool-call" className={cn("w-full", className)} {...props}>
      <Collapsible.Root
        open={isOpen}
        onOpenChange={setOpen}
        className="glass overflow-hidden rounded-2xl text-foreground"
      >
        <Collapsible.Trigger
          disabled={sections.length === 0 && status !== "awaiting-approval"}
          className={cn(
            "group/trigger glass-hover flex min-h-11 w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-sm disabled:cursor-default",
            focusClass
          )}
        >
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-lg bg-foreground/8 text-foreground/80"
          >
            <Terminal className="size-3.5" />
          </span>
          <span className="min-w-0 flex-1 truncate font-mono text-xs font-medium">{name}</span>
          {durationMs !== undefined && status === "done" && (
            <span className="hidden text-[11px] tabular-nums text-foreground/55 sm:inline">
              {durationMs}ms
            </span>
          )}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
              meta.badgeClass
            )}
          >
            <span aria-hidden>{meta.icon}</span>
            <span>{meta.label}</span>
          </span>
          {(sections.length > 0 || status === "awaiting-approval") && (
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 text-foreground/60 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
            />
          )}
        </Collapsible.Trigger>

        <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
          <div className="space-y-3 border-t border-foreground/10 p-3.5">
            {sections.map(({ key, value }) => (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-foreground/60">{key}</span>
                  <CopyCodeButton text={value} />
                </div>
                <pre className="overflow-x-auto rounded-xl bg-foreground/6 p-2.5 font-mono text-xs leading-5 text-foreground/90">
                  {value}
                </pre>
              </div>
            ))}

            {status === "awaiting-approval" && (onApprove || onDeny) && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/10 px-3 py-2">
                <span className="text-xs font-medium text-foreground/85">
                  Allow this tool call to execute?
                </span>
                <div className="flex items-center gap-1.5">
                  {onDeny && (
                    <button
                      type="button"
                      onClick={onDeny}
                      className={cn(
                        "glass-hover inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium text-foreground/80",
                        focusClass
                      )}
                    >
                      <X className="size-3.5" aria-hidden />
                      Deny
                    </button>
                  )}
                  {onApprove && (
                    <button
                      type="button"
                      onClick={onApprove}
                      className={cn(
                        "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90",
                        focusClass
                      )}
                    >
                      <Check className="size-3.5" aria-hidden />
                      Approve
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}
