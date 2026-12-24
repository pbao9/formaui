"use client"

import * as React from "react"
import { cn } from "cn"
import { Star } from "lucide-react"

import { GitHubIcon } from "@/components/layout/github-icon"
import { site } from "@/lib/site"

const REFRESH_INTERVAL_MS = 60_000
const FOCUS_COOLDOWN_MS = 30_000

const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})

function getRepoSlug(url: string) {
  try {
    const { pathname } = new URL(url)
    const [owner, repo] = pathname.replace(/^\/+|\/+$/g, "").split("/")
    return owner && repo ? `${owner}/${repo}` : null
  } catch {
    return null
  }
}

function formatStars(count: number) {
  if (count < 1000) return String(count)
  return compactFormatter.format(count).toLowerCase()
}

function readCachedStars(storageKey: string): number | null {
  try {
    const cached = window.sessionStorage.getItem(storageKey)
    if (cached === null) return null
    const parsed = Number(cached)
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : null
  } catch {
    return null
  }
}

function writeCachedStars(storageKey: string, count: number) {
  try {
    window.sessionStorage.setItem(storageKey, String(count))
  } catch {}
}

export function GitHubStarsButton() {
  const repoSlug = React.useMemo(() => getRepoSlug(site.github), [])
  const storageKey = repoSlug ? `forma-ui:github-stars:${repoSlug}` : null
  const [liveStars, setLiveStars] = React.useState<number | null>(null)

  const cachedStars = React.useSyncExternalStore(
    () => () => {},
    () => (storageKey ? readCachedStars(storageKey) : null),
    () => null
  )

  const stars = liveStars ?? cachedStars

  React.useEffect(() => {
    if (!repoSlug || !storageKey) return

    let active = true
    let controller: AbortController | null = null
    let lastFetchedAt = 0

    const fetchStars = async () => {
      controller?.abort()
      const nextController = new AbortController()
      controller = nextController
      lastFetchedAt = Date.now()

      try {
        const response = await fetch(`https://api.github.com/repos/${repoSlug}`, {
          headers: { Accept: "application/vnd.github+json" },
          cache: "no-store",
          signal: nextController.signal,
        })
        if (!response.ok) return
        const data = (await response.json()) as { stargazers_count?: unknown }
        if (!active || typeof data.stargazers_count !== "number") return

        writeCachedStars(storageKey, data.stargazers_count)
        setLiveStars(data.stargazers_count)
      } catch {}
    }

    void fetchStars()

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchStars()
      }
    }, REFRESH_INTERVAL_MS)

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchedAt >= FOCUS_COOLDOWN_MS
      ) {
        void fetchStars()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      active = false
      controller?.abort()
      window.clearInterval(intervalId)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [repoSlug, storageKey])

  return (
    <a
      href={site.github}
      target="_blank"
      rel="noreferrer"
      aria-label={
        stars !== null ? `Forma UI on GitHub (${stars.toLocaleString()} stars)` : "Forma UI on GitHub"
      }
      title={stars !== null ? `${stars.toLocaleString()} stars on GitHub` : "Forma UI on GitHub"}
      className={cn(
        "glass-hover hidden h-10 items-center justify-center rounded-full text-sm font-medium sm:inline-flex",
        stars !== null ? "gap-1.5 px-3" : "w-10"
      )}
    >
      <GitHubIcon className="size-4.5 shrink-0" />
      {stars !== null && (
        <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-foreground/80">
          <Star className="size-3.5 fill-current" aria-hidden />
          {formatStars(stars)}
        </span>
      )}
    </a>
  )
}
