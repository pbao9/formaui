"use client"

import * as React from "react"
import { cn } from "cn"
import { ImageOff } from "lucide-react"

export type ImageProps = Omit<React.ComponentProps<"img">, "src" | "alt"> & {
  src: string
  alt: string
  ratio?: number
  fit?: "cover" | "contain"
  caption?: React.ReactNode
  fallbackSrc?: string
}

export function Image({
  src,
  alt,
  ratio = 4 / 3,
  fit = "cover",
  caption,
  fallbackSrc,
  className,
  onLoad,
  onError,
  ...props
}: ImageProps) {
  const [result, setResult] = React.useState({ src: "", status: "loading" })
  const [broken, setBroken] = React.useState("")
  const source = broken === src && fallbackSrc ? fallbackSrc : src
  const status = result.src === source ? result.status : "loading"

  const settle = React.useCallback(
    (next: "loaded" | "failed") => {
      if (next === "failed") setBroken(src)
      setResult((current) =>
        current.src === source && current.status === next
          ? current
          : { src: source, status: next }
      )
    },
    [src, source]
  )

  const checkCached = React.useCallback(
    (node: HTMLImageElement | null) => {
      if (!node?.complete) return
      if (node.naturalWidth > 0) settle("loaded")
      else node.decode().then(() => settle("loaded"), () => settle("failed"))
    },
    [settle]
  )

  return (
    <figure data-slot="image" className={cn("w-full", className)}>
      <div
        className="relative overflow-hidden rounded-2xl bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-foreground/10 after:ring-inset"
        style={{ aspectRatio: ratio }}
      >
        {status === "failed" ? (
          <span
            role="img"
            aria-label={alt}
            className="absolute inset-0 grid place-items-center text-muted-foreground"
          >
            <ImageOff aria-hidden className="size-6" />
          </span>
        ) : (
          <img
            key={source}
            ref={checkCached}
            src={source}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={(event) => {
              settle("loaded")
              onLoad?.(event)
            }}
            onError={(event) => {
              settle("failed")
              onError?.(event)
            }}
            className={cn(
              "size-full",
              fit === "cover" ? "object-cover" : "object-contain",
              status === "loading" && "opacity-0"
            )}
            {...props}
          />
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>
      )}
    </figure>
  )
}
