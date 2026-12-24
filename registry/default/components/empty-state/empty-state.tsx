"use client"

import * as React from "react"
import { cn } from "cn"

export type EmptyStateVariant = "solid" | "glass"
export type EmptyStateSize = "compact" | "default"

export type EmptyStateAction = {
  label: string
  onClick?: () => void
  href?: string
  icon?: React.ReactNode
  disabled?: boolean
}

export type EmptyStateProps = React.ComponentProps<"div"> & {
  icon?: React.ReactNode
  illustration?: React.ReactNode
  title: string
  description?: string
  primaryAction?: EmptyStateAction
  secondaryAction?: EmptyStateAction
  size?: EmptyStateSize
  variant?: EmptyStateVariant
}

function ActionControl({
  action,
  tone,
}: {
  action: EmptyStateAction
  tone: "primary" | "secondary"
}) {
  const classes = cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
    tone === "primary"
      ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
      : "border border-input bg-background/70 text-foreground hover:bg-accent hover:text-accent-foreground"
  )

  if (action.href) {
    return (
      <a href={action.href} className={classes}>
        {action.icon}
        <span>{action.label}</span>
      </a>
    )
  }

  return (
    <button
      type="button"
      disabled={action.disabled}
      onClick={action.onClick}
      className={classes}
    >
      {action.icon}
      <span>{action.label}</span>
    </button>
  )
}

export function EmptyState({
  icon,
  illustration,
  title,
  description,
  primaryAction,
  secondaryAction,
  size = "default",
  variant = "solid",
  children,
  className,
  ...props
}: EmptyStateProps) {
  const isGlass = variant === "glass"
  const isCompact = size === "compact"

  return (
    <div
      data-slot="empty-state"
      data-variant={variant}
      data-size={size}
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-2xl text-center text-foreground",
        isCompact ? "px-5 py-7" : "px-6 py-12",
        isGlass ? "glass" : "border border-dashed border-border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      {illustration && (
        <div className={isCompact ? "mb-3 [&_svg]:h-24" : "mb-5"}>{illustration}</div>
      )}

      {icon && !illustration && (
        <div
          aria-hidden
          className={cn(
            "mb-4 grid place-items-center rounded-2xl text-muted-foreground",
            isCompact ? "size-10 [&_svg]:size-5" : "size-12 [&_svg]:size-6",
            isGlass ? "glass glass-soft text-foreground" : "bg-muted"
          )}
        >
          {icon}
        </div>
      )}

      <h3 className={cn("font-semibold tracking-tight", isCompact ? "text-sm" : "text-base")}>
        {title}
      </h3>

      {description && (
        <p
          className={cn(
            "mt-1.5 max-w-sm text-muted-foreground",
            isCompact ? "text-xs" : "text-sm"
          )}
        >
          {description}
        </p>
      )}

      {(primaryAction || secondaryAction) && (
        <div className={cn("flex flex-wrap items-center justify-center gap-2", isCompact ? "mt-4" : "mt-6")}>
          {primaryAction && <ActionControl action={primaryAction} tone="primary" />}
          {secondaryAction && <ActionControl action={secondaryAction} tone="secondary" />}
        </div>
      )}

      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
