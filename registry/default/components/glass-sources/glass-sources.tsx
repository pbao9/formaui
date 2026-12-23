"use client"

import * as React from "react"
import { cn } from "cn"
import { BookOpen, ChevronDown, ExternalLink, Globe } from "lucide-react"
import { Collapsible, Popover } from "radix-ui"

export type GlassSourceItem = {
  id: string
  title: string
  url: string
  domain?: string
  excerpt?: string
}

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function domainFromUrl(url: string, explicit?: string): string {
  if (explicit) return explicit
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export type GlassSourcesProps = Omit<React.ComponentProps<"div">, "children"> & {
  sources: GlassSourceItem[]
  label?: string
  defaultOpen?: boolean
}

export function GlassSources({
  sources,
  label,
  defaultOpen = false,
  className,
  ...props
}: GlassSourcesProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const heading = label ?? `${sources.length} ${sources.length === 1 ? "source" : "sources"}`

  return (
    <div data-slot="glass-sources" className={cn("w-full", className)} {...props}>
      <Collapsible.Root
        open={open}
        onOpenChange={setOpen}
        className="glass glass-soft overflow-hidden rounded-2xl text-foreground"
      >
        <Collapsible.Trigger
          className={cn(
            "group/trigger glass-hover flex min-h-10 w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-foreground/85",
            focusClass
          )}
        >
          <BookOpen className="size-3.5 shrink-0 text-foreground/70" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{heading}</span>
          <div className="hidden items-center -space-x-1 sm:flex" aria-hidden>
            {sources.slice(0, 3).map((source) => (
              <span
                key={source.id}
                className="grid size-5 place-items-center rounded-full bg-foreground/10 text-[10px] font-semibold uppercase ring-1 ring-background/60"
              >
                {domainFromUrl(source.url, source.domain).slice(0, 1)}
              </span>
            ))}
          </div>
          <ChevronDown
            aria-hidden
            className="size-3.5 shrink-0 text-foreground/60 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
          />
        </Collapsible.Trigger>

        <Collapsible.Content className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
          <ul className="divide-y divide-foreground/10 border-t border-foreground/10">
            {sources.map((source, index) => {
              const host = domainFromUrl(source.url, source.domain)
              return (
                <li key={source.id}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "glass-hover flex items-start gap-3 px-3.5 py-2.5 text-xs transition-colors",
                      focusClass
                    )}
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-foreground/10 font-mono text-[10px] font-semibold tabular-nums">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">
                        {source.title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-[11px] text-foreground/60">
                        <Globe className="size-3" aria-hidden />
                        <span className="truncate">{host}</span>
                      </span>
                      {source.excerpt && (
                        <span className="mt-1 line-clamp-2 block text-foreground/75">
                          {source.excerpt}
                        </span>
                      )}
                    </span>
                    <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-foreground/50" aria-hidden />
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

export type GlassInlineCitationProps = {
  index: number
  source: GlassSourceItem
  className?: string
}

export function GlassInlineCitation({ index, source, className }: GlassInlineCitationProps) {
  const host = domainFromUrl(source.url, source.domain)

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Citation ${index}: ${source.title}`}
        className={cn(
          "glass glass-soft glass-hover mx-0.5 inline-flex h-5 cursor-pointer items-center gap-1 rounded-full px-1.5 align-baseline font-mono text-[11px] font-medium text-foreground/85 tabular-nums",
          focusClass,
          className
        )}
      >
        <span>{index}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          sideOffset={8}
          className="glass glass-strong z-50 w-72 rounded-2xl p-3 text-xs text-foreground"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">{source.title}</div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-foreground/60">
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
                "glass-hover grid size-7 shrink-0 place-items-center rounded-full text-foreground/70 hover:text-foreground",
                focusClass
              )}
            >
              <ExternalLink className="size-3.5" />
            </a>
          </div>
          {source.excerpt && (
            <p className="mt-2 line-clamp-3 leading-relaxed text-foreground/80">{source.excerpt}</p>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
