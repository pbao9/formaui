"use client"

import * as React from "react"
import { cn } from "cn"
import { BookOpen, ChevronDown, ExternalLink, Globe } from "lucide-react"
import { Collapsible, Popover } from "radix-ui"

export type ChatSourcesVariant = "solid" | "glass"

export type ChatSourceItem = {
  id: string
  title: string
  url: string
  domain?: string
  excerpt?: string
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function domainOf(url: string, explicit?: string): string {
  if (explicit) return explicit
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export type ChatSourcesProps = Omit<React.ComponentProps<"div">, "children"> & {
  variant?: ChatSourcesVariant
  sources: ChatSourceItem[]
  label?: string
  defaultOpen?: boolean
}

export function ChatSources({
  variant = "solid",
  sources,
  label,
  defaultOpen = false,
  className,
  ...props
}: ChatSourcesProps) {
  const isGlass = variant === "glass"
  const heading = label ?? `${sources.length} ${sources.length === 1 ? "source" : "sources"}`

  return (
    <div data-slot="chat-sources" data-variant={variant} className={cn("w-full", className)} {...props}>
      <Collapsible.Root
        defaultOpen={defaultOpen}
        className={cn(
          "overflow-hidden rounded-2xl text-foreground",
          isGlass ? "glass glass-soft" : "border bg-card"
        )}
      >
        <Collapsible.Trigger
          className={cn(
            "group/trigger flex min-h-10 w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium",
            isGlass ? "glass-hover" : "hover:bg-muted/60",
            focusClass
          )}
        >
          <BookOpen className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{heading}</span>
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
          />
        </Collapsible.Trigger>

        <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
          <ul className={cn("divide-y border-t", isGlass && "divide-foreground/10 border-foreground/10")}>
            {sources.map((source, index) => {
              const host = domainOf(source.url, source.domain)
              return (
                <li key={source.id}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "flex items-start gap-3 px-3.5 py-2.5 text-xs transition-colors",
                      isGlass ? "glass-hover" : "hover:bg-muted/60",
                      focusClass
                    )}
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-foreground/8 font-mono text-[10px] font-semibold tabular-nums">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{source.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Globe className="size-3" aria-hidden />
                        <span className="truncate">{host}</span>
                      </span>
                      {source.excerpt && (
                        <span className="mt-1 line-clamp-2 block text-muted-foreground">
                          {source.excerpt}
                        </span>
                      )}
                    </span>
                    <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  </a>
                </li>
              )
            })}
          </ul>
        </Collapsible.Content>
      </Collapsible.Root>
    </div>
  )
}

export type ChatInlineCitationProps = {
  index: number
  source: ChatSourceItem
  variant?: ChatSourcesVariant
  className?: string
}

export function ChatInlineCitation({
  index,
  source,
  variant = "solid",
  className,
}: ChatInlineCitationProps) {
  const isGlass = variant === "glass"
  const host = domainOf(source.url, source.domain)

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Citation ${index}: ${source.title}`}
        className={cn(
          "mx-0.5 inline-flex h-5 cursor-pointer items-center rounded-full px-1.5 align-baseline font-mono text-[11px] font-medium tabular-nums",
          isGlass
            ? "glass glass-soft glass-hover text-foreground"
            : "border bg-muted text-foreground hover:bg-muted/70",
          focusClass,
          className
        )}
      >
        {index}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={8}
          className={cn(
            "z-50 w-72 rounded-2xl p-3 text-xs text-foreground",
            isGlass ? "glass glass-strong" : "border bg-popover text-popover-foreground shadow-lg"
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-medium">{source.title}</div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                <Globe className="size-3" aria-hidden />
                <span className="truncate">{host}</span>
              </div>
            </div>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${source.title}`}
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground",
                isGlass ? "glass-hover" : "hover:bg-muted",
                focusClass
              )}
            >
              <ExternalLink className="size-3.5" />
            </a>
          </div>
          {source.excerpt && (
            <p className="mt-2 line-clamp-3 leading-relaxed text-muted-foreground">{source.excerpt}</p>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
