"use client"

import * as React from "react"
import { ArrowUpRight, CalendarDays, Star, TrendingUp } from "lucide-react"

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  type HoverCardFinish,
} from "./hover-card"

const link = "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
const bars = [38, 52, 44, 61, 58, 76, 92]

export default function HoverCardDemo() {
  const [finish, setFinish] = React.useState<HoverCardFinish>("solid")

  return (
    <div className="relative isolate w-full max-w-xl overflow-hidden rounded-3xl p-6 sm:p-10">
      {finish === "glass" && (
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-100 via-sky-50 to-emerald-100 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950"
        />
      )}
      <div role="radiogroup" aria-label="Finish" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
        {(["solid", "glass"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="radio"
            aria-checked={finish === item}
            onClick={() => setFinish(item)}
            className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              finish === item ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item === "solid" ? "Solid" : "Glass"}
          </button>
        ))}
      </div>

      <p className="mt-6 text-lg leading-9 text-foreground/80">
        <HoverCard>
          <HoverCardTrigger href="#profile" className={link}>
            Sara Lind
          </HoverCardTrigger>
          <HoverCardContent finish={finish}>
            <div className="flex items-center gap-3">
              <div aria-hidden className="bg-[url(/avatars/saralind.svg)] bg-cover bg-center size-12 rounded-full" />
              <div>
                <p className="font-semibold">Sara Lind</p>
                <p className="text-foreground/70">Travel editor</p>
              </div>
            </div>
            <p className="mt-3 leading-6">Writes about slow routes, small harbors and night trains.</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-foreground/70">
              <CalendarDays aria-hidden className="size-3.5" /> Joined March 2024
            </p>
          </HoverCardContent>
        </HoverCard>{" "}
        published{" "}
        <HoverCard>
          <HoverCardTrigger href="#story" className={link}>
            Three days in the dunes
          </HoverCardTrigger>
          <HoverCardContent finish={finish} className="w-80 p-2">
            <div aria-hidden className="bg-[url(/scenes/dunes.svg)] bg-cover bg-center aspect-video w-full rounded-2xl" />
            <div className="p-2">
              <p className="flex items-center justify-between gap-2 font-semibold">
                Three days in the dunes <ArrowUpRight aria-hidden className="size-4 shrink-0" />
              </p>
              <p className="mt-1 leading-6 text-foreground/70">Where to sleep, what to carry and when to turn back.</p>
            </div>
          </HoverCardContent>
        </HoverCard>
        . Readers keep asking about the{" "}
        <HoverCard>
          <HoverCardTrigger href="#product" className={link}>
            Ridge tent
          </HoverCardTrigger>
          <HoverCardContent finish={finish} className="flex w-80 gap-4 p-3">
            <div aria-hidden className="bg-[url(/scenes/peaks.svg)] bg-cover bg-center size-24 shrink-0 rounded-2xl" />
            <div className="min-w-0 py-1">
              <p className="font-semibold">Ridge tent</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-foreground/70">
                <Star aria-hidden className="size-3.5 fill-amber-400 text-amber-400" /> 4.8 from 212 reviews
              </p>
              <p className="mt-3 text-lg font-semibold tabular-nums">$289</p>
            </div>
          </HoverCardContent>
        </HoverCard>
        , and{" "}
        <HoverCard>
          <HoverCardTrigger href="#stats" className={link}>
            weekly reads
          </HoverCardTrigger>
          <HoverCardContent finish={finish} className="w-64">
            <p className="text-foreground/70">Reads this week</p>
            <p className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tabular-nums">18,420</span>
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <TrendingUp aria-hidden className="size-3.5" /> 21%
              </span>
            </p>
            <div aria-hidden className="mt-4 flex h-14 items-end gap-1.5">
              {bars.map((height) => (
                <span key={height} style={{ height: `${height}%` }} className="flex-1 rounded-md bg-primary/70 last:bg-primary" />
              ))}
            </div>
          </HoverCardContent>
        </HoverCard>{" "}
        are up again.
      </p>
    </div>
  )
}
