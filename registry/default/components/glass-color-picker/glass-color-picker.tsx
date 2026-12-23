"use client"

import * as React from "react"
import { cn } from "cn"
import { Popover, Slider } from "radix-ui"

type Hsv = { h: number; s: number; v: number }

const clamp = (value: number) => Math.min(1, Math.max(0, value))

function parseHex(text: string) {
  const digits = text.trim().replace(/^#/, "").toLowerCase()
  if (!/^([\da-f]{3}|[\da-f]{6})$/.test(digits)) return null
  return `#${digits.length === 3 ? digits.replace(/./g, "$&$&") : digits}`
}

function hexToHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
  const v = Math.max(r, g, b)
  const range = v - Math.min(r, g, b)
  if (!range) return { h: 0, s: 0, v }
  const sector =
    v === r ? ((g - b) / range + 6) % 6 : v === g ? (b - r) / range + 2 : (r - g) / range + 4
  return { h: sector * 60, s: range / v, v }
}

function hsvToHex({ h, s, v }: Hsv) {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6
    const level = v - v * s * clamp(Math.min(k, 4 - k))
    return Math.round(level * 255)
      .toString(16)
      .padStart(2, "0")
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}

export type GlassColorPickerProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  presets?: string[]
  label?: string
  disabled?: boolean
  className?: string
}

export function GlassColorPicker({
  value,
  defaultValue = "#3462e0",
  onValueChange,
  presets = [],
  label = "Color",
  disabled,
  className,
}: GlassColorPickerProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const current = parseHex(value ?? internalValue) ?? "#000000"
  const [picked, setPicked] = React.useState(() => hexToHsv(current))
  const [draft, setDraft] = React.useState<string | null>(null)
  const hsv = hsvToHex(picked) === current ? picked : hexToHsv(current)

  const change = (next: Hsv) => {
    const hex = hsvToHex(next)
    setPicked(next)
    setDraft(null)
    if (hex === current) return
    setInternalValue(hex)
    onValueChange?.(hex)
  }

  const pickAt = (event: React.PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    change({
      h: hsv.h,
      s: clamp((event.clientX - bounds.left) / bounds.width),
      v: 1 - clamp((event.clientY - bounds.top) / bounds.height),
    })
  }

  return (
    <Popover.Root>
      <Popover.Trigger
        data-slot="glass-color-picker"
        aria-label={`${label}, ${current}`}
        disabled={disabled}
        className={cn(
          "glass glass-soft inline-flex h-11 items-center gap-2.5 rounded-xl pr-4 pl-2 text-sm text-foreground disabled:opacity-50",
          className
        )}
      >
        <span
          className="size-7 rounded-lg ring-1 ring-foreground/20 ring-inset"
          style={{ backgroundColor: current }}
        />
        <span className="font-mono uppercase">{current}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={8}
          collisionPadding={12}
          aria-label={label}
          className="glass glass-strong z-50 w-64 origin-(--radix-popover-content-transform-origin) space-y-3 rounded-3xl p-3 text-foreground outline-none data-[state=open]:animate-in data-[state=open]:duration-150 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="Saturation and brightness"
            aria-valuenow={Math.round(hsv.s * 100)}
            aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              pickAt(event)
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) pickAt(event)
            }}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 0.1 : 0.01
              const offset = {
                ArrowLeft: [-step, 0],
                ArrowRight: [step, 0],
                ArrowUp: [0, step],
                ArrowDown: [0, -step],
              }[event.key]
              if (!offset) return
              event.preventDefault()
              change({ h: hsv.h, s: clamp(hsv.s + offset[0]), v: clamp(hsv.v + offset[1]) })
            }}
            className="relative h-36 cursor-crosshair touch-none rounded-2xl"
            style={{
              background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
            }}
          >
            <span
              className="pointer-events-none absolute size-5 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
                backgroundColor: current,
              }}
            />
          </div>
          <Slider.Root
            min={0}
            max={359}
            value={[Math.min(359, Math.round(hsv.h))]}
            onValueChange={([h]) => change({ ...hsv, h })}
            className="relative flex h-5 touch-none items-center"
          >
            <Slider.Track className="h-3 grow rounded-full bg-[linear-gradient(to_right,red,yellow,lime,cyan,blue,magenta,red)]" />
            <Slider.Thumb
              aria-label="Hue"
              className="block size-5 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]"
              style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
            />
          </Slider.Root>
          <input
            aria-label="Hex value"
            spellCheck={false}
            value={draft ?? current}
            onChange={(event) => {
              const hex = parseHex(event.target.value)
              if (hex && event.target.value.replace("#", "").length === 6) change(hexToHsv(hex))
              else setDraft(event.target.value)
            }}
            onBlur={() => {
              const hex = draft && parseHex(draft)
              if (hex) change(hexToHsv(hex))
              setDraft(null)
            }}
            className="h-9 w-full rounded-xl bg-foreground/8 px-3 font-mono text-base uppercase sm:text-sm"
          />
          {presets.length > 0 && (
            <div role="group" aria-label="Presets" className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  aria-label={preset}
                  aria-pressed={parseHex(preset) === current}
                  onClick={() => change(hexToHsv(parseHex(preset) ?? "#000000"))}
                  className="size-7 rounded-lg ring-1 ring-foreground/20 ring-inset aria-pressed:ring-2 aria-pressed:ring-foreground"
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
