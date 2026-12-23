"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/forma-ui/button"
import { Input } from "@/components/forma-ui/input"

export type FooterLink = {
  label: string
  href: string
}

export type SaasFooterProps = Omit<React.ComponentProps<"footer">, "children"> & {
  brand: React.ReactNode
  description?: React.ReactNode
  columns?: { title: string; links: FooterLink[] }[]
  legal?: React.ReactNode
  legalLinks?: FooterLink[]
  newsletter?: {
    title: string
    description?: string
    onSubscribe: (email: string) => Promise<void>
  }
  linkComponent?: React.ElementType
}

export function SaasFooter({
  brand,
  description,
  columns = [],
  legal,
  legalLinks = [],
  newsletter,
  linkComponent: Link = "a",
  className,
  ...props
}: SaasFooterProps) {
  const id = React.useId()

  return (
    <footer
      data-slot="saas-footer"
      className={cn("@container w-full border-t bg-card text-card-foreground", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-5 @2xl:px-8">
        <div className="flex flex-wrap items-start justify-between gap-x-16 gap-y-10 py-12">
          <div className="max-w-sm">
            <div className="text-xl font-semibold">{brand}</div>
            {description && (
              <p className="mt-3 leading-7 text-pretty text-muted-foreground">{description}</p>
            )}
          </div>
          {newsletter && <Newsletter {...newsletter} />}
        </div>
        {columns.length > 0 && (
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 border-t py-12 @2xl:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]"
          >
            {columns.map((column, index) => (
              <div key={column.title}>
                <h2 id={`${id}-${index}`} className="font-sans text-sm font-semibold">
                  {column.title}
                </h2>
                <ul aria-labelledby={`${id}-${index}`} className="mt-3">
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
        )}
        {(legal || legalLinks.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t py-6 text-sm text-muted-foreground">
            <p>{legal}</p>
            <ul className="flex flex-wrap gap-x-6">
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

const linkClass =
  "inline-block rounded-sm py-1.5 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"

function Newsletter({
  title,
  description,
  onSubscribe,
}: NonNullable<SaasFooterProps["newsletter"]>) {
  const id = React.useId()
  const field = React.useRef<HTMLInputElement>(null)
  const [status, setStatus] = React.useState<"idle" | "sending" | "done">("idle")
  const [error, setError] = React.useState("")

  const fail = (message: string) => {
    setStatus("idle")
    setError(message)
    field.current?.focus()
  }

  return (
    <form
      noValidate
      className="w-full max-w-md"
      onSubmit={async (event) => {
        event.preventDefault()
        if (!field.current || status === "sending") return
        if (!field.current.value || !field.current.validity.valid) {
          fail("Enter an email address, like name@example.com.")
          return
        }
        setError("")
        setStatus("sending")
        try {
          await onSubscribe(field.current.value)
          setStatus("done")
        } catch {
          fail("That didn’t go through. Try again in a moment.")
        }
      }}
    >
      <label htmlFor={id} className="font-semibold">
        {title}
      </label>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      {status === "done" ? (
        <p role="status" className="mt-3 font-medium">
          You’re subscribed. Check your inbox to confirm.
        </p>
      ) : (
        <>
          <div className="mt-3 flex gap-2">
            <Input
              ref={field}
              id={id}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@example.com"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={() => setError("")}
            />
            <Button type="submit" loading={status === "sending"}>
              Subscribe
            </Button>
          </div>
          {error && (
            <p id={`${id}-error`} className="mt-2 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          )}
        </>
      )}
    </form>
  )
}
