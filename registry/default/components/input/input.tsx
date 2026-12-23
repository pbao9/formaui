"use client"

import * as React from "react"
import { cn } from "cn"
import { Eye, EyeOff } from "lucide-react"

export type InputProps = React.ComponentProps<"input"> & {
  leading?: React.ReactNode
  trailing?: React.ReactNode
  inputClassName?: string
}

export function Input({
  className,
  inputClassName,
  leading,
  trailing,
  type = "text",
  ...props
}: InputProps) {
  const [revealed, setRevealed] = React.useState(false)
  const isPassword = type === "password"

  return (
    <div
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-card px-3 text-card-foreground transition-colors hover:border-foreground/35 focus-within:border-ring has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:border-red-600 dark:has-[input[aria-invalid=true]]:border-red-400 [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
    >
      {leading && (
        <span className="flex shrink-0 items-center text-sm text-muted-foreground">{leading}</span>
      )}
      <input
        type={isPassword && revealed ? "text" : type}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm [&::-webkit-search-cancel-button]:hidden",
          inputClassName
        )}
        {...props}
      />
      {trailing && (
        <span className="flex shrink-0 items-center text-sm text-muted-foreground">{trailing}</span>
      )}
      {isPassword && (
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={revealed}
          disabled={props.disabled}
          onClick={() => setRevealed(!revealed)}
          className="-mr-1.5 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {revealed ? <EyeOff /> : <Eye />}
        </button>
      )}
    </div>
  )
}
