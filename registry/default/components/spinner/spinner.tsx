import * as React from "react"
import { cn } from "cn"
import { LoaderCircle } from "lucide-react"

const sizes = {
  sm: "size-4",
  default: "size-6",
  lg: "size-10",
}

export type SpinnerProps = React.ComponentProps<"span"> & {
  size?: keyof typeof sizes
  label?: string
}

export function Spinner({ size = "default", label = "Loading", className, ...props }: SpinnerProps) {
  return (
    <span data-slot="spinner" role="status" className={cn("inline-flex", className)} {...props}>
      <LoaderCircle
        aria-hidden
        className={cn("animate-spin motion-reduce:animate-none", sizes[size])}
      />
      <span className="sr-only">{label}</span>
    </span>
  )
}
