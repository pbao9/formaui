"use client"

import * as React from "react"
import { cn } from "cn"

import { sprites, type Sprite, type SpriteName } from "@/components/forma-ui/overlay-sprites"

export type OverlayItem = SpriteName | "fireworks"

const sparks = ["#f87171", "#facc15", "#4ade80", "#60a5fa", "#e879f9", "#fb923c"]

const between = (min: number, max: number) => min + Math.random() * (max - min)

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

export type OverlayLayoutProps = React.ComponentProps<"canvas"> & {
  items: OverlayItem[]
  density?: number
  fallTime?: number
  duration?: number
}

export function OverlayLayout({
  items,
  density = 1,
  fallTime = 14,
  duration = 0,
  className,
  ...props
}: OverlayLayoutProps) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  const selection = items.join(" ")

  React.useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const chosen = selection.split(" ") as OverlayItem[]
    const names = chosen.filter((item): item is SpriteName => item in sprites)
    const fireworks = chosen.includes("fireworks")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let width = 0
    let height = 0
    let frame = 0
    let previous = 0
    let untilBurst = 0
    let elapsed = 0
    let flakes: ReturnType<typeof spawn>[] = []
    let embers: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = []

    const images = new Map<SpriteName, HTMLCanvasElement[]>()

    function render(sprite: Sprite) {
      const pixels = Math.ceil(sprite.size[1] * (window.devicePixelRatio || 1))
      return Array.from({ length: sprite.variants }, (_, variant) => {
        const image = document.createElement("canvas")
        image.width = image.height = pixels
        const brush = image.getContext("2d")!
        brush.scale(pixels / 104, pixels / 104)
        brush.translate(52, 52)
        sprite.draw(brush, variant)
        return image
      })
    }

    function spawn(name: SpriteName) {
      const sprite: Sprite = sprites[name]
      const depth = Math.random()
      const [min, max] = sprite.size
      return {
        sprite,
        image: pick(images.get(name)!),
        x: between(0, width),
        y: between(-max, height),
        size: min + (max - min) * depth,
        alpha: 0.65 + 0.35 * depth,
        speed: (sprite.speed / 52) * (0.75 + 0.5 * depth),
        angle: sprite.spin ? between(0, Math.PI * 2) : 0,
        spin: between(-1, 1) * (sprite.spin ?? 0),
        phase: between(0, Math.PI * 2),
      }
    }

    const over = () => duration > 0 && elapsed >= duration

    function fall(seconds: number) {
      for (const flake of flakes) {
        const { sprite, size } = flake
        flake.y += flake.speed * (height / fallTime) * seconds
        flake.phase += seconds
        flake.angle += flake.spin * seconds
        if (flake.y > height + size) {
          if (over()) continue
          flake.y = -size
          flake.x = between(0, width)
        }
        ctx!.save()
        ctx!.globalAlpha = flake.alpha
        ctx!.translate(flake.x + Math.sin(flake.phase) * sprite.sway, flake.y)
        ctx!.rotate(flake.angle + Math.sin(flake.phase * 1.8) * (sprite.swing ?? 0))
        if (sprite.flip) ctx!.scale(0.3 + 0.7 * Math.abs(Math.cos(flake.phase * 1.6)), 1)
        ctx!.drawImage(flake.image, -size / 2, -size / 2, size, size)
        ctx!.restore()
      }
    }

    function burst() {
      const x = between(width * 0.15, width * 0.85)
      const y = between(height * 0.15, height * 0.55)
      const color = pick(sparks)
      const reach = Math.min(width, height) * between(0.25, 0.5)
      const count = Math.round(44 * density)
      for (let index = 0; index < count; index++) {
        const angle = (index / count) * Math.PI * 2
        const force = reach * between(0.55, 1)
        embers.push({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force, life: 1, color })
      }
    }

    function explode(seconds: number) {
      untilBurst -= seconds
      if (untilBurst <= 0 && !over()) {
        burst()
        untilBurst = between(0.4, 1.1)
      }
      embers = embers.filter((ember) => ember.life > 0)
      ctx!.lineWidth = 2
      ctx!.lineCap = "round"
      for (const ember of embers) {
        ember.vx *= 1 - seconds * 1.4
        ember.vy = ember.vy * (1 - seconds * 1.4) + 60 * seconds
        ember.x += ember.vx * seconds
        ember.y += ember.vy * seconds
        ember.life -= seconds * 0.8
        ctx!.globalAlpha = Math.max(ember.life, 0)
        ctx!.strokeStyle = ember.color
        ctx!.beginPath()
        ctx!.moveTo(ember.x, ember.y)
        ctx!.lineTo(ember.x - ember.vx * 0.06, ember.y - ember.vy * 0.06)
        ctx!.stroke()
      }
      ctx!.globalAlpha = 1
    }

    function paint(seconds: number) {
      elapsed += seconds
      ctx!.clearRect(0, 0, width, height)
      fall(seconds)
      if (fireworks && !reduced) explode(seconds)
    }

    function loop(time: number) {
      paint(previous ? Math.min((time - previous) / 1000, 0.05) : 0)
      previous = time
      const falling = flakes.some((flake) => flake.y <= height + flake.size)
      if (over() && !falling && !embers.length) return
      frame = requestAnimationFrame(loop)
    }

    const resize = new ResizeObserver(() => {
      const ratio = window.devicePixelRatio || 1
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      for (const name of names) images.set(name, render(sprites[name]))
      const count = names.length ? Math.max(names.length, Math.round((Math.min(width, 1600) / 32) * density)) : 0
      flakes = Array.from({ length: count }, (_, index) => spawn(names[index % names.length]))
      cancelAnimationFrame(frame)
      previous = 0
      if (reduced) paint(0)
      else frame = requestAnimationFrame(loop)
    })
    resize.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      ctx.clearRect(0, 0, width, height)
    }
  }, [selection, density, fallTime, duration])

  return (
    <canvas
      ref={ref}
      data-slot="overlay-layout"
      aria-hidden="true"
      className={cn("pointer-events-none fixed inset-0 z-50 size-full", className)}
      {...props}
    />
  )
}
