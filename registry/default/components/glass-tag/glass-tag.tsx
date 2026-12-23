"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, X } from "lucide-react"

const tones = {
  default: "bg-foreground/60",
  primary: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-600",
}

const tagClass =
  "glass glass-soft inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-sm text-foreground [&_svg]:size-3.5"

export type GlassTagProps = Omit<React.ComponentProps<"span">, "children"> & {
  children: string
  tone?: keyof typeof tones
  icon?: React.ReactNode
  onRemove?: () => void
}

export function GlassTag({ children, tone, icon, onRemove, className, ...props }: GlassTagProps) {
  return (
    <span data-slot="glass-tag" className={cn(tagClass, onRemove && "pr-1", className)} {...props}>
      {tone && <span aria-hidden className={cn("size-2 rounded-full", tones[tone])} />}
      {icon}
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${children}`}
          onClick={onRemove}
          className="glass-hover grid size-6 place-items-center rounded-full"
        >
          <X />
        </button>
      )}
    </span>
  )
}

export type GlassCheckableTagProps = Omit<React.ComponentProps<"button">, "onChange"> & {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function GlassCheckableTag({
  checked,
  onCheckedChange,
  children,
  className,
  onClick,
  ...props
}: GlassCheckableTagProps) {
  return (
    <button
      type="button"
      data-slot="glass-checkable-tag"
      aria-pressed={checked}
      onClick={(event) => {
        onClick?.(event)
        onCheckedChange(!checked)
      }}
      className={cn(
        tagClass,
        "font-medium disabled:opacity-50 aria-pressed:bg-primary aria-pressed:text-primary-foreground",
        className
      )}
      {...props}
    >
      {checked && <Check aria-hidden strokeWidth={3} />}
      {children}
    </button>
  )
}
