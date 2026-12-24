"use client"

import * as React from "react"

import { VideoPlayer, type VideoPlayerVariant } from "./video-player"

const variants: { id: VideoPlayerVariant; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "glass", label: "Glass" },
  { id: "minimal", label: "Minimal" },
]

export default function VideoPlayerDemo() {
  const [variant, setVariant] = React.useState<VideoPlayerVariant>("default")

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div role="radiogroup" aria-label="Control style" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
        {variants.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={variant === id}
            onClick={() => setVariant(id)}
            className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              variant === id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <VideoPlayer
        title="Along the coastline"
        variant={variant}
        src="/videos/coastline.mp4"
        poster="/scenes/harbor.svg"
        captions={{ src: "/videos/coastline.vtt", label: "English", srcLang: "en" }}
        videoClassName="object-cover"
      />
    </div>
  )
}
