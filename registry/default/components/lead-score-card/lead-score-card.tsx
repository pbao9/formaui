"use client"

import * as React from "react"
import { cn } from "cn"
import { Flame, Mail, Phone, Sparkles, UserPlus } from "lucide-react"

export type LeadScoreSurfaceVariant = "solid" | "glass"

export type LeadSignal = {
  id: string
  label: string
  points: number
  category: "fit" | "intent" | "engagement"
}

export type LeadScoreCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  name: string
  role: string
  company: string
  email?: string
  score: number
  signals: LeadSignal[]
  variant?: LeadScoreSurfaceVariant
  onCall?: () => void
  onEmail?: () => void
  onConvert?: () => void
}

export function LeadScoreCard({
  name,
  role,
  company,
  email,
  score,
  signals,
  variant = "solid",
  onCall,
  onEmail,
  onConvert,
  className,
  ...props
}: LeadScoreCardProps) {
  const isGlass = variant === "glass"
  const clamped = Math.min(100, Math.max(0, score))
  const tier =
    clamped >= 75
      ? { label: "Hot Lead", tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300", stroke: "stroke-rose-500" }
      : clamped >= 45
        ? { label: "Warm Lead", tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300", stroke: "stroke-amber-500" }
        : { label: "Cold Lead", tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300", stroke: "stroke-sky-500" }

  const radius = 26
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div
      data-slot="lead-score-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold">{name}</h3>
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", tier.tone)}>
              <Flame className="size-3" aria-hidden />
              {tier.label}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {role} · {company}
          </p>
          {email && <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">{email}</p>}
        </div>

        <div className="relative grid size-16 shrink-0 place-items-center">
          <svg className="size-16 -rotate-90" viewBox="0 0 64 64" aria-hidden>
            <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="5" className="stroke-muted" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={cn("transition-all duration-500", tier.stroke)}
            />
          </svg>
          <span className="absolute text-sm font-bold tabular-nums">{clamped}</span>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <Sparkles className="size-3 text-primary" aria-hidden />
          Scoring signals
        </p>
        <div className="space-y-1.5">
          {signals.map((sig) => (
            <div
              key={sig.id}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2 text-xs",
                isGlass ? "glass glass-soft" : "bg-muted/50"
              )}
            >
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] font-medium capitalize text-muted-foreground">
                  {sig.category}
                </span>
                <span>{sig.label}</span>
              </div>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  sig.points >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-700 dark:text-red-300"
                )}
              >
                {sig.points >= 0 ? `+${sig.points}` : sig.points}
              </span>
            </div>
          ))}
        </div>
      </div>

      {(onCall || onEmail || onConvert) && (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
          {onCall && (
            <button
              type="button"
              onClick={onCall}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Phone className="size-3.5" aria-hidden />
              Call
            </button>
          )}
          {onEmail && (
            <button
              type="button"
              onClick={onEmail}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
              )}
            >
              <Mail className="size-3.5" aria-hidden />
              Email
            </button>
          )}
          {onConvert && (
            <button
              type="button"
              onClick={onConvert}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <UserPlus className="size-3.5" aria-hidden />
              Convert to deal
            </button>
          )}
        </div>
      )}
    </div>
  )
}
