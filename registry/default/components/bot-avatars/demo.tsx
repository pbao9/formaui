"use client"

import * as React from "react"
import { cn } from "cn"

import {
  BotAvatar,
  type BotAvatarEyeStyle,
  type BotAvatarShading,
  type BotAvatarState,
  type BotAvatarType,
} from "./bot-avatars"

const TYPES: BotAvatarType[] = [
  "cube",
  "orb",
  "pill",
  "hex",
  "visor",
  "drop",
  "star",
  "flower",
  "ghost",
  "cloud",
  "blob",
  "spark",
]
const STATES: BotAvatarState[] = ["default", "working", "thinking", "happy", "sleeping"]
const EYE_STYLES: BotAvatarEyeStyle[] = ["oval", "slanted", "dot", "square"]
const SHADINGS: BotAvatarShading[] = ["plastic", "metallic", "flat"]

export default function BotAvatarsDemo() {
  const [type, setType] = React.useState<BotAvatarType>("cube")
  const [state, setState] = React.useState<BotAvatarState>("default")
  const [eyeStyle, setEyeStyle] = React.useState<BotAvatarEyeStyle>("slanted")
  const [shading, setShading] = React.useState<BotAvatarShading>("plastic")

  return (
    <div className="w-full max-w-3xl space-y-4">
      <div className="flex min-h-60 flex-col items-center justify-center gap-6 rounded-2xl border border-border/60 bg-zinc-950 p-6 text-zinc-100 sm:p-8">
        <div className="flex flex-col items-center gap-2">
          <BotAvatar
            type={type}
            state={state}
            eyeStyle={eyeStyle}
            shading={shading}
            size={96}
          />
          <span className="text-xs text-zinc-400">
            Move your pointer to guide the bot’s gaze
          </span>
        </div>

        <div className="grid w-full grid-cols-3 gap-2 sm:grid-cols-6">
          {TYPES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setType(item)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400",
                type === item
                  ? "border-zinc-500 bg-zinc-800/80"
                  : "border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-900"
              )}
            >
              <BotAvatar
                type={item}
                state={state}
                eyeStyle={eyeStyle}
                shading={shading}
                size={36}
              />
              <span className="text-[11px] capitalize text-zinc-400">{item}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">State</span>
          {STATES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setState(s)}
              className={cn(
                "rounded-md border px-2.5 py-1 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                state === s
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Eyes</span>
          {EYE_STYLES.map((eye) => (
            <button
              key={eye}
              type="button"
              onClick={() => setEyeStyle(eye)}
              className={cn(
                "rounded-md border px-2.5 py-1 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                eyeStyle === eye
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {eye}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-muted-foreground">Shading</span>
          {SHADINGS.map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => setShading(sh)}
              className={cn(
                "rounded-md border px-2.5 py-1 capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                shading === sh
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {sh}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
