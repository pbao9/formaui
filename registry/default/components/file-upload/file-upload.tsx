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

const ringRadius = 15
const ringCircumference = 2 * Math.PI * ringRadius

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
          "flex w-full cursor-pointer flex-col items-center gap-1 rounded-2xl border border-dashed border-input bg-card px-6 py-9 text-center text-card-foreground transition-colors hover:border-ring hover:bg-accent/40 focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
          dragging && "border-solid border-ring bg-accent"
        )}
      >
        <motion.span
          aria-hidden
          animate={{ y: dragging ? -4 : 0, scale: dragging ? 1.06 : 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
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
          {entries.map((entry) => {
            const percent = Math.round(entry.progress * 100)
            const uploading = entry.status === "uploading"
            const done = entry.status === "done"
            const errored = entry.status === "error"

            return (
              <motion.li
                key={entry.id}
                layout
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "relative flex items-center gap-3 overflow-hidden rounded-xl border bg-card p-3 text-card-foreground transition-colors",
                  errored && "border-destructive/40"
                )}
              >
                <motion.div
                  aria-hidden
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{
                    scaleX: uploading ? entry.progress : done ? 1 : 0,
                    opacity: uploading ? 1 : 0,
                  }}
                  transition={{
                    scaleX: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.35, ease: "easeOut" },
                  }}
                  className="pointer-events-none absolute inset-0 origin-left bg-primary/[0.06] dark:bg-primary/[0.1]"
                />

                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-200",
                    done
                      ? "bg-emerald-500/14 text-emerald-600 dark:text-emerald-400"
                      : errored
                        ? "bg-destructive/12 text-destructive"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {uploading && (
                    <svg
                      viewBox="0 0 36 36"
                      className="pointer-events-none absolute inset-0 size-full -rotate-90"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r={ringRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="opacity-15"
                      />
                      <motion.circle
                        cx="18"
                        cy="18"
                        r={ringRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        initial={{ strokeDashoffset: ringCircumference }}
                        animate={{
                          strokeDashoffset: ringCircumference * (1 - entry.progress),
                        }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="text-primary"
                      />
                    </svg>
                  )}
                  <AnimatePresence mode="wait" initial={false}>
                    {done ? (
                      <motion.span
                        key="done"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 520, damping: 28 }}
                        className="grid place-items-center"
                      >
                        <Check className="size-4" strokeWidth={2.4} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="file"
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.85, opacity: 0 }}
                        transition={{ duration: 0.14 }}
                        className="grid place-items-center"
                      >
                        <FileIcon className="size-4" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>

                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-medium">{entry.file.name}</p>
                    {uploading && (
                      <span className="shrink-0 text-xs font-medium text-primary tabular-nums">
                        {percent}%
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "text-xs text-muted-foreground tabular-nums",
                      errored && "text-destructive"
                    )}
                  >
                    {errored
                      ? entry.error
                      : uploading
                        ? `${formatBytes(Math.round(entry.file.size * entry.progress))} / ${formatBytes(entry.file.size)}`
                        : formatBytes(entry.file.size)}
                  </p>
                  <AnimatePresence initial={false}>
                    {uploading && (
                      <motion.div
                        key="progress"
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: 6, marginTop: 8 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        role="progressbar"
                        aria-label={`Uploading ${entry.file.name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        className="overflow-hidden rounded-full bg-muted"
                      >
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: entry.progress }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="relative h-full origin-left overflow-hidden rounded-full bg-primary"
                        >
                          <motion.span
                            aria-hidden
                            initial={{ x: "-100%" }}
                            animate={{ x: "200%" }}
                            transition={{
                              repeat: Infinity,
                              duration: 1.15,
                              ease: "linear",
                            }}
                            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-primary-foreground/35 to-transparent"
                          />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="relative z-10 flex shrink-0 items-center gap-0.5">
                  {errored && (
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
                </div>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}
