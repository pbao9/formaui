"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/forma-ui/button"

export type FooterLink = { label: string; href: string }

export type FooterColumn = { title: string; links: FooterLink[] }

export type FooterSocial = FooterLink & { icon: React.ReactNode }

export type FooterNewsletter = {
  title: string
  description?: string
  buttonLabel?: string
  successMessage?: string
  onSubscribe: (email: string) => Promise<void> | void
}

export type MultiColumnFooterProps = Omit<React.ComponentProps<"footer">, "children"> & {
  brand: React.ReactNode
  description?: string
  columns: FooterColumn[]
  social?: FooterSocial[]
  newsletter?: FooterNewsletter
  legal?: React.ReactNode
  legalLinks?: FooterLink[]
  linkComponent?: React.ElementType
}

const linkClass =
  "rounded-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function Newsletter({
  title,
  description,
  buttonLabel = "Subscribe",
  successMessage = "You’re subscribed. Check your inbox to confirm.",
  onSubscribe,
}: FooterNewsletter) {
  const [status, setStatus] = React.useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = React.useState("")
  const id = React.useId()

  return (
    <form
      noValidate
      className="grid items-end gap-x-12 gap-y-5 border-b pb-10 md:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault()
        const field = event.currentTarget.elements.namedItem("email") as HTMLInputElement
        if (!field.value || !field.validity.valid) {
          setError("Enter an email address like name@example.com.")
          field.focus()
          return
        }
        setError("")
        setStatus("sending")
        try {
          await onSubscribe(field.value)
          setStatus("done")
        } catch {
          setStatus("idle")
          setError("That didn’t go through. Check your connection and try again.")
        }
      }}
    >
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {description && (
          <p className="mt-2 max-w-[48ch] text-pretty text-muted-foreground">{description}</p>
        )}
      </div>
      <div>
        {status === "done" ? (
          <p role="status" className="flex min-h-11 items-center font-medium">
            {successMessage}
          </p>
        ) : (
          <>
            <label htmlFor={id} className="text-sm font-medium">
              Email
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id={id}
                name="email"
                type="email"
                required
                autoComplete="email"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={() => setError("")}
                className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-base outline-none hover:border-foreground/35 focus:border-ring aria-invalid:border-red-600 sm:text-sm dark:aria-invalid:border-red-400"
              />
              <Button type="submit" loading={status === "sending"}>
                {buttonLabel}
              </Button>
            </div>
            {error && (
              <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </form>
  )
}

export function MultiColumnFooter({
  brand,
  description,
  columns,
  social = [],
  newsletter,
  legal,
  legalLinks = [],
  linkComponent: Link = "a",
  className,
  ...props
}: MultiColumnFooterProps) {
  return (
    <footer
      data-slot="multi-column-footer"
      className={cn("@container w-full border-t bg-card text-card-foreground", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-5 pt-12 pb-8 @2xl:px-8">
        {newsletter && <Newsletter {...newsletter} />}
        <div className="grid gap-x-12 gap-y-10 py-10 @4xl:grid-cols-[1fr_2fr]">
          <div>
            {brand}
            {description && (
              <p className="mt-3 max-w-[36ch] text-sm leading-6 text-pretty text-muted-foreground">
                {description}
              </p>
            )}
            {social.length > 0 && (
              <ul className="mt-4 -ml-2.5 flex">
                {social.map((entry) => (
                  <li key={entry.href}>
                    <a
                      href={entry.href}
                      aria-label={entry.label}
                      className="grid size-10 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-5"
                    >
                      {entry.icon}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-8 gap-y-8 text-sm"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="font-medium">{column.title}</h3>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        {(legal || legalLinks.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t pt-6 text-sm text-muted-foreground">
            <p>{legal}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </footer>
  )
}
