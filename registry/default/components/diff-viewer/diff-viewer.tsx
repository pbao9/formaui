"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Check,
  Columns2,
  Copy,
  FileCode2,
  Rows2,
  X,
} from "lucide-react"

export type DiffViewerVariant = "solid" | "glass"
export type DiffViewMode = "unified" | "split"
export type DiffLineType = "context" | "added" | "removed"
export type DiffDecision = "accepted" | "rejected"

export type DiffLine = {
  type: DiffLineType
  content: string
  oldLine?: number
  newLine?: number
}

export type DiffViewerProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: DiffViewerVariant
  filename?: string
  language?: string
  oldText?: string
  newText?: string
  lines?: DiffLine[]
  viewMode?: DiffViewMode
  defaultViewMode?: DiffViewMode
  onViewModeChange?: (mode: DiffViewMode) => void
  allowViewToggle?: boolean
  decision?: DiffDecision
  onAccept?: () => void
  onReject?: () => void
  acceptLabel?: string
  rejectLabel?: string
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function computeLineDiff(oldText: string, newText: string): DiffLine[] {
  const a = oldText.length === 0 ? [] : oldText.split("\n")
  const b = newText.length === 0 ? [] : newText.split("\n")
  const m = a.length
  const n = b.length

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  )

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const result: DiffLine[] = []
  let i = 0
  let j = 0
  let oldNum = 1
  let newNum = 1

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ type: "context", content: a[i], oldLine: oldNum++, newLine: newNum++ })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: "removed", content: a[i], oldLine: oldNum++ })
      i++
    } else {
      result.push({ type: "added", content: b[j], newLine: newNum++ })
      j++
    }
  }

  while (i < m) {
    result.push({ type: "removed", content: a[i], oldLine: oldNum++ })
    i++
  }

  while (j < n) {
    result.push({ type: "added", content: b[j], newLine: newNum++ })
    j++
  }

  return result
}

type SplitRow = {
  left?: DiffLine
  right?: DiffLine
}

function buildSplitRows(lines: DiffLine[]): SplitRow[] {
  const rows: SplitRow[] = []
  let idx = 0

  while (idx < lines.length) {
    const line = lines[idx]
    if (line.type === "context") {
      rows.push({ left: line, right: line })
      idx++
      continue
    }

    const removed: DiffLine[] = []
    const added: DiffLine[] = []

    while (idx < lines.length && lines[idx].type === "removed") {
      removed.push(lines[idx])
      idx++
    }
    while (idx < lines.length && lines[idx].type === "added") {
      added.push(lines[idx])
      idx++
    }

    const maxLen = Math.max(removed.length, added.length)
    for (let k = 0; k < maxLen; k++) {
      rows.push({ left: removed[k], right: added[k] })
    }
  }

  return rows
}

export function DiffViewer({
  variant = "solid",
  filename = "untitled.ts",
  language,
  oldText = "",
  newText = "",
  lines: providedLines,
  viewMode: controlledViewMode,
  defaultViewMode = "unified",
  onViewModeChange,
  allowViewToggle = true,
  decision,
  onAccept,
  onReject,
  acceptLabel = "Accept",
  rejectLabel = "Reject",
  className,
  ...props
}: DiffViewerProps) {
  const isGlass = variant === "glass"
  const [internalMode, setInternalMode] = React.useState<DiffViewMode>(defaultViewMode)
  const [copied, setCopied] = React.useState(false)
  const mode = controlledViewMode ?? internalMode

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(timer)
  }, [copied])

  const diffLines = React.useMemo(
    () => providedLines ?? computeLineDiff(oldText, newText),
    [providedLines, oldText, newText]
  )

  const splitRows = React.useMemo(() => buildSplitRows(diffLines), [diffLines])

  const addedCount = diffLines.filter((l) => l.type === "added").length
  const removedCount = diffLines.filter((l) => l.type === "removed").length

  const copyPayload = React.useMemo(() => {
    if (newText) return newText
    return diffLines
      .filter((l) => l.type !== "removed")
      .map((l) => l.content)
      .join("\n")
  }, [newText, diffLines])

  function setMode(next: DiffViewMode) {
    if (controlledViewMode === undefined) {
      setInternalMode(next)
    }
    onViewModeChange?.(next)
  }

  return (
    <div
      data-slot="diff-viewer"
      data-variant={variant}
      data-view={mode}
      className={cn(
        "w-full overflow-hidden rounded-2xl text-foreground",
        isGlass ? "glass glass-soft" : "border bg-card",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2.5",
          isGlass ? "border-foreground/10" : "border-border"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className="grid size-6 shrink-0 place-items-center rounded-lg bg-foreground/8 text-foreground/80"
          >
            <FileCode2 className="size-3.5" />
          </span>
          <span className="truncate font-mono text-xs font-medium">{filename}</span>
          {language && (
            <span className="hidden rounded-md bg-foreground/7 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline">
              {language}
            </span>
          )}
          <div className="flex items-center gap-1 font-mono text-[11px] font-medium tabular-nums">
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-300">
              +{addedCount}
            </span>
            <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-red-700 dark:text-red-300">
              -{removedCount}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {allowViewToggle && (
            <div
              role="radiogroup"
              aria-label="Diff layout"
              className={cn(
                "inline-flex rounded-full p-0.5 text-[11px]",
                isGlass ? "bg-foreground/8" : "border bg-muted/60"
              )}
            >
              <button
                type="button"
                role="radio"
                aria-checked={mode === "unified"}
                onClick={() => setMode("unified")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 font-medium transition-colors",
                  mode === "unified"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                  focusClass
                )}
              >
                <Rows2 className="size-3" aria-hidden />
                Unified
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={mode === "split"}
                onClick={() => setMode("split")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 font-medium transition-colors",
                  mode === "split"
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:text-foreground",
                  focusClass
                )}
              >
                <Columns2 className="size-3" aria-hidden />
                Split
              </button>
            </div>
          )}

          <button
            type="button"
            aria-label={copied ? "Copied updated content" : "Copy updated content"}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(copyPayload)
                setCopied(true)
              } catch {
                setCopied(false)
              }
            }}
            className={cn(
              "grid size-7 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground",
              isGlass ? "glass-hover" : "hover:bg-muted",
              focusClass
            )}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto font-mono text-xs leading-5">
        {mode === "unified" ? (
          <table className="w-full border-collapse">
            <tbody>
              {diffLines.map((line, index) => {
                const isAdded = line.type === "added"
                const isRemoved = line.type === "removed"
                return (
                  <tr
                    key={index}
                    className={cn(
                      isAdded && "bg-emerald-500/12 text-emerald-950 dark:text-emerald-100",
                      isRemoved && "bg-red-500/12 text-red-950 dark:text-red-100"
                    )}
                  >
                    <td className="w-9 select-none px-2 py-0.5 text-right text-[11px] tabular-nums text-muted-foreground/75">
                      {line.oldLine ?? ""}
                    </td>
                    <td className="w-9 select-none border-r border-foreground/10 px-2 py-0.5 text-right text-[11px] tabular-nums text-muted-foreground/75">
                      {line.newLine ?? ""}
                    </td>
                    <td
                      aria-hidden
                      className={cn(
                        "w-5 select-none pl-2.5 text-center font-semibold",
                        isAdded && "text-emerald-600 dark:text-emerald-400",
                        isRemoved && "text-red-600 dark:text-red-400",
                        !isAdded && !isRemoved && "text-muted-foreground/40"
                      )}
                    >
                      {isAdded ? "+" : isRemoved ? "-" : " "}
                    </td>
                    <td className="whitespace-pre px-2.5 py-0.5">{line.content}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full table-fixed border-collapse">
            <tbody>
              {splitRows.map((row, index) => {
                const leftRemoved = row.left?.type === "removed"
                const rightAdded = row.right?.type === "added"
                return (
                  <tr key={index}>
                    <td
                      className={cn(
                        "w-9 select-none px-2 py-0.5 text-right text-[11px] tabular-nums text-muted-foreground/75",
                        leftRemoved && "bg-red-500/12"
                      )}
                    >
                      {row.left?.oldLine ?? ""}
                    </td>
                    <td
                      className={cn(
                        "w-1/2 overflow-hidden border-r border-foreground/10 whitespace-pre px-2.5 py-0.5 text-ellipsis",
                        leftRemoved && "bg-red-500/12 text-red-950 dark:text-red-100",
                        !row.left && "bg-foreground/3"
                      )}
                    >
                      {row.left ? `${leftRemoved ? "- " : "  "}${row.left.content}` : ""}
                    </td>
                    <td
                      className={cn(
                        "w-9 select-none px-2 py-0.5 text-right text-[11px] tabular-nums text-muted-foreground/75",
                        rightAdded && "bg-emerald-500/12"
                      )}
                    >
                      {row.right?.newLine ?? ""}
                    </td>
                    <td
                      className={cn(
                        "w-1/2 overflow-hidden whitespace-pre px-2.5 py-0.5 text-ellipsis",
                        rightAdded && "bg-emerald-500/12 text-emerald-950 dark:text-emerald-100",
                        !row.right && "bg-foreground/3"
                      )}
                    >
                      {row.right ? `${rightAdded ? "+ " : "  "}${row.right.content}` : ""}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {(onAccept || onReject || decision) && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2.5 text-xs",
            isGlass ? "border-foreground/10" : "border-border"
          )}
        >
          {decision ? (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full",
                  decision === "accepted"
                    ? "bg-emerald-500/16 text-emerald-700 dark:text-emerald-300"
                    : "bg-red-500/16 text-red-700 dark:text-red-300"
                )}
              >
                {decision === "accepted" ? (
                  <Check className="size-3" />
                ) : (
                  <X className="size-3" />
                )}
              </span>
              <span className="font-medium">
                {decision === "accepted" ? "Changes accepted" : "Changes rejected"}
              </span>
            </div>
          ) : (
            <>
              <span className="text-muted-foreground">
                Review AI-suggested edit before applying
              </span>
              <div className="flex items-center gap-1.5">
                {onReject && (
                  <button
                    type="button"
                    onClick={onReject}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-3 font-medium text-muted-foreground hover:text-foreground",
                      isGlass ? "glass-hover" : "hover:bg-muted",
                      focusClass
                    )}
                  >
                    <X className="size-3.5" aria-hidden />
                    {rejectLabel}
                  </button>
                )}
                {onAccept && (
                  <button
                    type="button"
                    onClick={onAccept}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 font-medium text-primary-foreground hover:opacity-90",
                      focusClass
                    )}
                  >
                    <Check className="size-3.5" aria-hidden />
                    {acceptLabel}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
