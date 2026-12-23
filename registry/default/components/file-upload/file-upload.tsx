"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, FileIcon, RotateCcw, Upload, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { Button } from "@/components/ui/button"

export type FileUploadContext = {
  onProgress: (fraction: number) => void
  signal: AbortSignal
}

export type FileUploadProps = Omit<React.ComponentProps<"div">, "onDrop"> & {
  accept?: string
  maxSize?: number
  maxFiles?: number
  disabled?: boolean
  label?: string
  hint?: string
  upload?: (file: File, context: FileUploadContext) => Promise<void>
  onFilesChange?: (files: File[]) => void
}

type Entry = {
  id: number
  file: File
  status: "ready" | "uploading" | "done" | "error"
  progress: number
  error?: string
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), 4)
  const value = bytes / 1024 ** exponent
  return `${value.toFixed(value < 10 ? 1 : 0)} ${["B", "KB", "MB", "GB", "TB"][exponent]}`
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true
  return accept
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule === "*/*") return true
      if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule)
      if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1))
      return file.type === rule
    })
}

export function FileUpload({
  accept,
  maxSize,
  maxFiles = 10,
  disabled = false,
  label = "Drop files here",
  hint,
  upload,
  onFilesChange,
  className,
  ...props
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const nextId = React.useRef(0)
  const controllers = React.useRef(new Map<number, AbortController>())
  const [entries, setEntries] = React.useState<Entry[]>([])
  const [rejections, setRejections] = React.useState<string[]>([])
  const [dragging, setDragging] = React.useState(false)
  const hintId = React.useId()

  React.useEffect(() => {
    const active = controllers.current
    return () => active.forEach((controller) => controller.abort())
  }, [])

  const patch = (id: number, change: Partial<Entry>) =>
    setEntries((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...change } : entry))
    )

  const start = async (entry: Entry) => {
    if (!upload) return
    const controller = new AbortController()
    controllers.current.set(entry.id, controller)
    patch(entry.id, { status: "uploading", progress: 0, error: undefined })
    try {
      await upload(entry.file, {
        signal: controller.signal,
        onProgress: (fraction) => patch(entry.id, { progress: Math.min(1, Math.max(0, fraction)) }),
      })
      patch(entry.id, { status: "done", progress: 1 })
    } catch (error) {
      if (controller.signal.aborted) return
      patch(entry.id, {
        status: "error",
        error: error instanceof Error ? error.message : "Upload failed",
      })
    } finally {
      controllers.current.delete(entry.id)
    }
  }

  const add = (files: File[]) => {
    const accepted: Entry[] = []
    const problems: string[] = []
    for (const file of files) {
      if (!matchesAccept(file, accept)) {
        problems.push(`${file.name} is not an accepted file type.`)
      } else if (maxSize && file.size > maxSize) {
        problems.push(`${file.name} is larger than ${formatBytes(maxSize)}.`)
      } else if (entries.length + accepted.length >= maxFiles) {
        problems.push(`${file.name} was skipped. The limit is ${maxFiles} files.`)
      } else {
        accepted.push({ id: nextId.current++, file, status: "ready", progress: 0 })
      }
    }
    setRejections(problems)
    if (!accepted.length) return
    setEntries((current) => [...current, ...accepted])
    onFilesChange?.([...entries, ...accepted].map((entry) => entry.file))
    accepted.forEach(start)
  }

  const remove = (id: number) => {
    controllers.current.get(id)?.abort()
    setEntries((current) => current.filter((entry) => entry.id !== id))
    onFilesChange?.(entries.filter((entry) => entry.id !== id).map((entry) => entry.file))
  }

  return (
    <div data-slot="file-upload" className={cn("w-full space-y-3", className)} {...props}>
      <button
        type="button"
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          add([...event.dataTransfer.files])
        }}
        className={cn(
          "flex w-full flex-col items-center gap-1 rounded-2xl border border-dashed border-input bg-card px-6 py-9 text-center text-card-foreground transition-colors hover:border-ring hover:bg-accent/40 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
          dragging && "border-solid border-ring bg-accent"
        )}
      >
        <motion.span
          aria-hidden
          animate={{ y: dragging ? -4 : 0 }}
          className="mb-2 grid size-10 place-items-center rounded-full bg-primary text-primary-foreground"
        >
          <Upload className="size-4.5" />
        </motion.span>
        <span className="font-medium">{dragging ? "Release to add" : label}</span>
        <span className="text-sm text-muted-foreground">or click to choose from your device</span>
        {hint && (
          <span id={hintId} className="text-sm text-muted-foreground">
            {hint}
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={maxFiles > 1}
        accept={accept}
        disabled={disabled}
        onChange={(event) => {
          add([...(event.target.files ?? [])])
          event.target.value = ""
        }}
      />

      {rejections.length > 0 && (
        <ul role="alert" className="space-y-1 text-sm text-destructive">
          {rejections.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <ul aria-label="Selected files" className="space-y-2 empty:hidden">
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.li
              key={entry.id}
              layout
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="flex items-center gap-3 rounded-xl border bg-card p-3 text-card-foreground"
            >
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted"
              >
                {entry.status === "done" ? (
                  <Check className="size-4" />
                ) : (
                  <FileIcon className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{entry.file.name}</p>
                <p
                  className={cn(
                    "text-xs text-muted-foreground tabular-nums",
                    entry.status === "error" && "text-destructive"
                  )}
                >
                  {entry.status === "error"
                    ? entry.error
                    : entry.status === "uploading"
                      ? `${Math.round(entry.progress * 100)}% of ${formatBytes(entry.file.size)}`
                      : formatBytes(entry.file.size)}
                </p>
                {entry.status === "uploading" && (
                  <div
                    role="progressbar"
                    aria-label={`Uploading ${entry.file.name}`}
                    aria-valuenow={Math.round(entry.progress * 100)}
                    className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className="h-full origin-left bg-primary transition-transform"
                      style={{ transform: `scaleX(${entry.progress})` }}
                    />
                  </div>
                )}
              </div>
              {entry.status === "error" && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Retry ${entry.file.name}`}
                  onClick={() => start(entry)}
                >
                  <RotateCcw />
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove ${entry.file.name}`}
                onClick={() => remove(entry.id)}
              >
                <X />
              </Button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
