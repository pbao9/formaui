"use client"

import * as React from "react"
import { cn } from "cn"

export type GooeyEffect = "morph" | "move" | "bend"

export interface GooeyProps extends React.HTMLAttributes<HTMLDivElement> {
  blur?: number
  contrast?: number
  waviness?: number
  children?: React.ReactNode
}

export function Gooey({
  blur = 10,
  contrast = 20,
  waviness = 0,
  className,
  style,
  children,
  ...rest
}: GooeyProps) {
  const filterId = `forma-gooey-${React.useId().replace(/:/g, "")}`
  const alphaBias = -Math.max(1, contrast * 0.45)

  return (
    <div
      className={cn("relative isolate", className)}
      style={style}
      {...rest}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute size-0 overflow-hidden"
      >
        <defs>
          <filter
            id={filterId}
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation={blur}
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${contrast} ${alphaBias}`}
              result="goo"
            />
            {waviness > 0 ? (
              <>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.025"
                  numOctaves={2}
                  result="noise"
                />
                <feDisplacementMap
                  in="goo"
                  in2="noise"
                  scale={waviness}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="wavy"
                />
                <feComposite in="SourceGraphic" in2="wavy" operator="atop" />
              </>
            ) : (
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            )}
          </filter>
        </defs>
      </svg>
      <div
        className="relative size-full"
        style={{ filter: `url(#${filterId})` }}
      >
        {children}
      </div>
    </div>
  )
}

export interface GooeyMorphItem {
  id: string
  label: string
  icon: React.ReactNode
  x: number
  y: number
  onClick?: () => void
}

export interface GooeyMorphProps {
  items: GooeyMorphItem[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  blur?: number
  contrast?: number
  spread?: number
  fill?: string
  ink?: string
  triggerIcon?: React.ReactNode
  className?: string
}

export function GooeyMorph({
  items,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  blur = 10,
  contrast = 20,
  spread = 1,
  fill = "#202020",
  ink = "#fbfbfb",
  triggerIcon,
  className,
}: GooeyMorphProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isOpen = controlledOpen ?? internalOpen

  const toggle = () => {
    const next = !isOpen
    setInternalOpen(next)
    onOpenChange?.(next)
  }

  return (
    <div
      className={cn(
        "relative flex h-44 w-64 items-end justify-center pb-5",
        className
      )}
    >
      <Gooey
        blur={blur}
        contrast={contrast}
        className="pointer-events-none absolute inset-0"
      >
        <div className="relative flex size-full items-end justify-center pb-5">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="absolute size-11 rounded-full transition-transform duration-500"
              style={{
                backgroundColor: fill,
                transform: isOpen
                  ? `translate(${item.x * spread}px, ${item.y * spread}px) scale(1)`
                  : "translate(0px, 0px) scale(0.75)",
                transitionTimingFunction: isOpen
                  ? "cubic-bezier(0.34, 1.56, 0.64, 1)"
                  : "cubic-bezier(0.22, 1, 0.36, 1)",
                transitionDelay: isOpen ? `${idx * 40}ms` : "0ms",
              }}
            />
          ))}
          <div
            className="relative size-12 rounded-full transition-transform duration-300"
            style={{
              backgroundColor: fill,
              transform: isOpen ? "scale(0.92)" : "scale(1)",
            }}
          />
        </div>
      </Gooey>

      {items.map((item, idx) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          title={item.label}
          tabIndex={isOpen ? 0 : -1}
          onClick={() => {
            item.onClick?.()
            toggle()
          }}
          className="absolute bottom-5 flex size-11 items-center justify-center rounded-full transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          style={{
            color: ink,
            opacity: isOpen ? 1 : 0,
            pointerEvents: isOpen ? "auto" : "none",
            transform: isOpen
              ? `translate(${item.x * spread}px, ${item.y * spread}px) scale(1)`
              : "translate(0px, 0px) scale(0.5)",
            transitionTimingFunction: isOpen
              ? "cubic-bezier(0.34, 1.56, 0.64, 1)"
              : "cubic-bezier(0.22, 1, 0.36, 1)",
            transitionDelay: isOpen ? `${idx * 40 + 60}ms` : "0ms",
          }}
        >
          {item.icon}
        </button>
      ))}

      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close actions" : "Open actions"}
        onClick={toggle}
        className="relative z-10 flex size-12 items-center justify-center rounded-full transition-transform duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{
          color: ink,
          transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
        }}
      >
        {triggerIcon ?? (
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <line x1="9" y1="3.5" x2="9" y2="14.5" />
            <line x1="3.5" y1="9" x2="14.5" y2="9" />
          </svg>
        )}
      </button>
    </div>
  )
}

export interface GooeyMoveProps {
  blur?: number
  contrast?: number
  fill?: string
  stretch?: number
  trail?: number
  className?: string
}

export function GooeyMove({
  blur = 12,
  contrast = 22,
  fill = "#525252",
  stretch = 0.36,
  trail = 0.58,
  className,
}: GooeyMoveProps) {
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const mainRef = React.useRef<HTMLDivElement | null>(null)
  const tail1Ref = React.useRef<HTMLDivElement | null>(null)
  const tail2Ref = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    let vx = 0
    let vy = 0
    let t1x = 0
    let t1y = 0
    let t2x = 0
    let t2y = 0
    let hovering = false
    let raf = 0
    let last = performance.now()
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      targetX = Math.max(-rect.width * 0.36, Math.min(rect.width * 0.36, e.clientX - rect.left - rect.width / 2))
      targetY = Math.max(-rect.height * 0.32, Math.min(rect.height * 0.32, e.clientY - rect.top - rect.height / 2))
      hovering = true
    }
    const onLeave = () => {
      hovering = false
    }

    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerleave", onLeave)

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!hovering && !reduced) {
        const s = now / 1000
        targetX = Math.sin(s * 1.4) * 58
        targetY = Math.sin(s * 2.1) * 18
      }
      const ax = (targetX - x) * 140 - vx * 14
      const ay = (targetY - y) * 140 - vy * 14
      vx += ax * dt
      vy += ay * dt
      x += vx * dt
      y += vy * dt

      const k1 = 1 - Math.exp(-dt * (16 - trail * 9))
      const k2 = 1 - Math.exp(-dt * (10 - trail * 6))
      t1x += (x - t1x) * k1
      t1y += (y - t1y) * k1
      t2x += (t1x - t2x) * k2
      t2y += (t1y - t2y) * k2

      const speed = Math.hypot(vx, vy)
      const angle = Math.atan2(vy, vx)
      const sAmt = Math.min(0.45, (speed / 900) * stretch)
      const sx = 1 + sAmt
      const sy = 1 / Math.sqrt(sx)

      if (mainRef.current) {
        mainRef.current.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${angle.toFixed(3)}rad) scale(${sx.toFixed(3)},${sy.toFixed(3)})`
      }
      if (tail1Ref.current) {
        tail1Ref.current.style.transform = `translate3d(${t1x.toFixed(1)}px,${t1y.toFixed(1)}px,0) scale(${(0.76 * (0.6 + trail * 0.4)).toFixed(3)})`
      }
      if (tail2Ref.current) {
        tail2Ref.current.style.transform = `translate3d(${t2x.toFixed(1)}px,${t2y.toFixed(1)}px,0) scale(${(0.54 * (0.5 + trail * 0.5)).toFixed(3)})`
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerleave", onLeave)
    }
  }, [stretch, trail])

  return (
    <div
      ref={stageRef}
      className={cn(
        "relative flex h-44 w-full cursor-crosshair items-center justify-center overflow-hidden",
        className
      )}
    >
      <Gooey blur={blur} contrast={contrast} className="size-full">
        <div className="relative flex size-full items-center justify-center">
          <div
            className="absolute size-11 rounded-full"
            style={{ backgroundColor: fill, transform: "translate(-54px, 0)" }}
          />
          <div
            className="absolute size-11 rounded-full"
            style={{ backgroundColor: fill, transform: "translate(54px, 0)" }}
          />
          <div
            ref={tail2Ref}
            className="absolute size-12 rounded-full will-change-transform"
            style={{ backgroundColor: fill }}
          />
          <div
            ref={tail1Ref}
            className="absolute size-12 rounded-full will-change-transform"
            style={{ backgroundColor: fill }}
          />
          <div
            ref={mainRef}
            className="absolute size-14 rounded-full will-change-transform"
            style={{ backgroundColor: fill }}
          />
        </div>
      </Gooey>
    </div>
  )
}
