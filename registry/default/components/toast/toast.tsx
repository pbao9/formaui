"use client"

import * as React from "react"
import { cn } from "cn"
import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from "lucide-react"
import { Toast } from "radix-ui"

const tones = {
  default: null,
  info: { icon: Info, className: "bg-sky-500/12 text-sky-700 dark:text-sky-300" },
  success: { icon: CircleCheck, className: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
  warning: { icon: TriangleAlert, className: "bg-amber-500/12 text-amber-700 dark:text-amber-300" },
  error: { icon: CircleAlert, className: "bg-red-500/12 text-red-700 dark:text-red-300" },
  loading: { icon: LoaderCircle, className: "bg-muted text-muted-foreground" },
}

const positions = {
  "top-left": "top-0 left-0 flex-col-reverse",
  "top-center": "top-0 left-1/2 -translate-x-1/2 flex-col-reverse",
  "top-right": "top-0 right-0 flex-col-reverse",
  "bottom-left": "bottom-0 left-0 flex-col",
  "bottom-center": "bottom-0 left-1/2 -translate-x-1/2 flex-col",
  "bottom-right": "right-0 bottom-0 flex-col",
}

export type ToastOptions = {
  id?: string
  description?: string
  tone?: keyof typeof tones
  duration?: number
  action?: { label: string; onClick: () => void }
}

type ToastItem = ToastOptions & { id: string; title: string }

const empty: ToastItem[] = []
const listeners = new Set<() => void>()
let items = empty
let count = 0

function emit(next: ToastItem[]) {
  items = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function show(title: string, options: ToastOptions = {}) {
  const id = options.id ?? `toast-${++count}`
  const item = { ...options, id, title }
  emit(
    items.some((current) => current.id === id)
      ? items.map((current) => (current.id === id ? item : current))
      : [...items, item].slice(-5)
  )
  return id
}

const withTone = (tone: keyof typeof tones) => (title: string, options?: ToastOptions) =>
  show(title, { ...options, tone })

export const toast = Object.assign(show, {
  info: withTone("info"),
  success: withTone("success"),
  warning: withTone("warning"),
  error: withTone("error"),
  loading: (title: string, options?: ToastOptions) =>
    show(title, { duration: Infinity, ...options, tone: "loading" }),
  dismiss: (id?: string) => emit(id ? items.filter((item) => item.id !== id) : empty),
})

export type ToasterProps = {
  position?: keyof typeof positions
  duration?: number
  className?: string
}

export function Toaster({ position = "bottom-right", duration = 4000, className }: ToasterProps) {
  const toasts = React.useSyncExternalStore(
    subscribe,
    () => items,
    () => empty
  )

  return (
    <Toast.Provider duration={duration}>
      {toasts.map((item) => {
        const tone = tones[item.tone ?? "default"]
        return (
          <Toast.Root
            key={item.id}
            data-slot="toast"
            type={item.tone === "error" ? "foreground" : "background"}
            duration={item.duration ?? duration}
            onOpenChange={(open) => !open && toast.dismiss(item.id)}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border bg-card p-3.5 text-sm text-card-foreground shadow-[0_2px_6px_oklch(0.2_0.03_262/0.08),0_16px_40px_-12px_oklch(0.2_0.03_262/0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {tone && (
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", tone.className)}>
                <tone.icon
                  aria-hidden
                  className={cn(
                    "size-4.5",
                    item.tone === "loading" && "animate-spin motion-reduce:animate-none"
                  )}
                />
              </span>
            )}
            <div className="min-w-0 flex-1 self-center">
              <Toast.Title className="leading-6 font-medium">{item.title}</Toast.Title>
              {item.description && (
                <Toast.Description className="leading-5 text-muted-foreground">
                  {item.description}
                </Toast.Description>
              )}
              {item.action && (
                <Toast.Action
                  altText={item.action.label}
                  onClick={item.action.onClick}
                  className="mt-2 h-8 cursor-pointer rounded-lg border border-input px-3 font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {item.action.label}
                </Toast.Action>
              )}
            </div>
            <Toast.Close
              aria-label="Dismiss"
              className="shrink-0 grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-4" />
            </Toast.Close>
          </Toast.Root>
        )
      })}
      <Toast.Viewport
        className={cn(
          "pointer-events-none fixed z-100 flex max-h-dvh w-full max-w-sm gap-2 p-4",
          positions[position],
          className
        )}
      />
    </Toast.Provider>
  )
}
