"use client"

import * as React from "react"
import { cn } from "cn"

export type TextareaProps = React.ComponentProps<"textarea"> & {
  showCount?: boolean
}

export function Textarea({
  className,
  showCount = false,
  value,
  defaultValue,
  maxLength,
  onChange,
  ...props
}: TextareaProps) {
  const [typedLength, setTypedLength] = React.useState(String(defaultValue ?? "").length)
  const length = value === undefined ? typedLength : String(value).length

  return (
    <div data-slot="textarea" className="w-full">
      <textarea
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={(event) => {
          setTypedLength(event.target.value.length)
          onChange?.(event)
        }}
        className={cn(
          "block field-sizing-content max-h-80 min-h-24 w-full resize-y rounded-lg border border-input bg-card px-3 py-2.5 text-base leading-6 text-card-foreground outline-none transition-colors hover:border-foreground/35 placeholder:text-muted-foreground focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 sm:text-sm dark:aria-invalid:border-red-400",
          className
        )}
        {...props}
      />
      {showCount && (
        <p className="mt-1.5 text-right text-xs text-muted-foreground tabular-nums">
          {length}
          {maxLength !== undefined && ` / ${maxLength}`}
          <span className="sr-only"> characters</span>
        </p>
      )}
    </div>
  )
}
