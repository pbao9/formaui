"use client"

import * as React from "react"
import { Pause, Play, SkipBack, SkipForward } from "lucide-react"

import {
  GlassCard,
  GlassCardContent,
  GlassCardDescription,
  GlassCardFooter,
  GlassCardHeader,
  GlassCardTitle,
} from "./glass-card"

const tracks = [
  { title: "Slow Tide", artist: "Hollow Coast", length: 214 },
  { title: "Paper Lanterns", artist: "Mai Tran Quartet", length: 187 },
  { title: "Last Ferry", artist: "Night Ferry", length: 252 },
]

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export default function GlassCardDemo() {
  const [index, setIndex] = React.useState(0)
  const [position, setPosition] = React.useState(64)
  const [playing, setPlaying] = React.useState(false)
  const track = tracks[index]

  React.useEffect(() => {
    if (!playing) return
    const timer = setInterval(
      () => setPosition((current) => Math.min(track.length, current + 1)),
      1000
    )
    return () => clearInterval(timer)
  }, [playing, track.length])

  const skip = (offset: number) => {
    setIndex((current) => (current + offset + tracks.length) % tracks.length)
    setPosition(0)
  }

  return (
    <GlassCard className="w-full max-w-sm">
      <GlassCardHeader>
        <GlassCardTitle>{track.title}</GlassCardTitle>
        <GlassCardDescription>{track.artist}</GlassCardDescription>
      </GlassCardHeader>
      <GlassCardContent>
        <input
          type="range"
          aria-label="Position"
          aria-valuetext={`${formatTime(position)} of ${formatTime(track.length)}`}
          min={0}
          max={track.length}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          className="h-1.5 w-full accent-foreground"
        />
        <div className="mt-1.5 flex justify-between text-xs tabular-nums">
          <span>{formatTime(position)}</span>
          <span>{formatTime(track.length)}</span>
        </div>
      </GlassCardContent>
      <GlassCardFooter className="justify-center pt-2 [&_button]:grid [&_button]:size-11 [&_button]:place-items-center [&_button]:rounded-full [&_svg]:size-5 [&_svg]:fill-current">
        <button
          type="button"
          className="glass-hover"
          aria-label="Previous track"
          onClick={() => skip(-1)}
        >
          <SkipBack />
        </button>
        <button
          type="button"
          className="glass-hover"
          aria-label={playing ? "Pause" : "Play"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button
          type="button"
          className="glass-hover"
          aria-label="Next track"
          onClick={() => skip(1)}
        >
          <SkipForward />
        </button>
      </GlassCardFooter>
    </GlassCard>
  )
}
