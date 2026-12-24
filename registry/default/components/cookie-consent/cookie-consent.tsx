"use client"

import * as React from "react"
import { cn } from "cn"

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

const memory = new Map<string, string>()

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? ""
  } catch {
    return memory.get(key) ?? ""
  }
}

function write(key: string, value: string) {
  memory.set(key, value)
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {}
  listeners.forEach((listener) => listener())
}

export type CookieCategory = {
  id: string
  label: string
  description?: string
  required?: boolean
}

export type CookieChoice = Record<string, boolean>

export function resetCookieConsent(storageKey = "cookie-consent") {
  write(storageKey, "")
}

export type CookieConsentProps = Omit<React.ComponentProps<"section">, "onChange"> & {
  categories: CookieCategory[]
  onChange?: (choice: CookieChoice) => void
  storageKey?: string
  title?: string
}

export function CookieConsent({
  categories,
  onChange,
  storageKey = "cookie-consent",
  title = "We use cookies",
  className,
  children,
  ...props
}: CookieConsentProps) {
  const stored = React.useSyncExternalStore(
    subscribe,
    () => read(storageKey),
    () => null
  )
  const [customizing, setCustomizing] = React.useState(false)
  const [picked, setPicked] = React.useState<CookieChoice>({})
  if (stored !== "") return null

  const save = (allowed: (category: CookieCategory) => boolean) => {
    const choice = Object.fromEntries(
      categories.map((category) => [category.id, Boolean(category.required) || allowed(category)])
    )
    write(storageKey, JSON.stringify(choice))
    setCustomizing(false)
    onChange?.(choice)
  }

  return (
    <section
      data-slot="cookie-consent"
      aria-label={title}
      className={cn(
        "fixed inset-x-3 bottom-3 z-50 mx-auto max-h-[80dvh] max-w-lg overflow-y-auto rounded-2xl border bg-card p-5 text-sm text-card-foreground shadow-[0_2px_8px_oklch(0.2_0.03_262/0.1),0_32px_72px_-20px_oklch(0.2_0.03_262/0.4)]",
        className
      )}
      {...props}
    >
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-1 leading-6 text-muted-foreground">
        {children ?? "Choose what we may store on your device."}
      </div>
      {customizing && (
        <ul className="mt-3 divide-y">
          {categories.map((category) => (
            <li key={category.id}>
              <label className="flex items-start gap-3 py-3">
                <input
                  type="checkbox"
                  disabled={category.required}
                  checked={category.required || Boolean(picked[category.id])}
                  onChange={(event) =>
                    setPicked({ ...picked, [category.id]: event.target.checked })
                  }
                  className="mt-0.5 size-4 accent-primary"
                />
                <span>
                  <span className="block font-medium">{category.label}</span>
                  <span className="text-muted-foreground">{category.description}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        {customizing ? (
          <button
            type="button"
            onClick={() => save((category) => Boolean(picked[category.id]))}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent order-last col-span-2 sm:order-none sm:mr-auto"
          >
            Save choices
          </button>
        ) : (
          <button type="button" onClick={() => setCustomizing(true)} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent order-last col-span-2 sm:order-none sm:mr-auto">
            Customize
          </button>
        )}
        <button type="button" onClick={() => save(() => false)} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90">
          Reject all
        </button>
        <button type="button" onClick={() => save(() => true)} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_1px_2px_oklch(0_0_0/0.16)] hover:bg-primary/90">
          Accept all
        </button>
      </div>
    </section>
  )
}
