"use client"

import * as React from "react"
import { cn } from "cn"

import {
  BORDER_BEAM_PALETTES,
  DITHER_SIZE_PRESETS,
  createDitherEngine,
  normalizeMoodWeights,
  type BorderBeamColorVariant,
  type BorderBeamDitherShape,
  type BorderBeamDitherStyle,
  type BorderBeamLook,
  type BorderBeamMood,
  type BorderBeamMoodName,
  type BorderBeamSize,
  type BorderBeamTheme,
  type DitherController,
} from "@/components/forma-ui/border-beam-dither"
import {
  BEAM_SIZE_DEFAULTS,
  BEAM_THEME_CALIBRATION,
  createPulseAnimationConfig,
  generateBeamGlowCss,
  registerPulseAnimation,
} from "@/components/forma-ui/border-beam-glow"

export { BORDER_BEAM_PALETTES, DITHER_SIZE_PRESETS }
export type {
  BorderBeamColorVariant,
  BorderBeamDitherShape,
  BorderBeamDitherStyle,
  BorderBeamLook,
  BorderBeamMood,
  BorderBeamMoodName,
  BorderBeamSize,
  BorderBeamTheme,
}

export interface BorderBeamProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children?: React.ReactNode
  size?: BorderBeamSize
  look?: BorderBeamLook
  ditherStyle?: BorderBeamDitherStyle
  ditherShape?: BorderBeamDitherShape
  mood?: BorderBeamMood
  done?: boolean
  colorVariant?: BorderBeamColorVariant
  theme?: BorderBeamTheme
  staticColors?: boolean
  duration?: number
  active?: boolean
  borderRadius?: number
  brightness?: number
  saturation?: number
  hueRange?: number
  glowSize?: number
  strength?: number
  css?: string
  onActivate?: () => void
  onDeactivate?: () => void
}

function detectDocumentTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark"
  const root = document.documentElement
  if (root.classList.contains("dark") || root.dataset.theme === "dark") {
    return "dark"
  }
  if (root.classList.contains("light") || root.dataset.theme === "light") {
    return "light"
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

function useSystemTheme(): "dark" | "light" {
  const [theme, setTheme] = React.useState<"dark" | "light">(() =>
    detectDocumentTheme()
  )

  React.useEffect(() => {
    if (typeof window === "undefined") return
    const sync = () => setTheme(detectDocumentTheme())
    sync()
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", sync)
    const mo = new MutationObserver(sync)
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    })
    return () => {
      mq.removeEventListener("change", sync)
      mo.disconnect()
    }
  }, [])

  return theme
}

export const BorderBeam = React.forwardRef<HTMLDivElement, BorderBeamProps>(
  function BorderBeam(
    {
      children,
      size = "md",
      look = "glow",
      ditherStyle,
      ditherShape,
      mood,
      done = false,
      colorVariant = "colorful",
      theme = "auto",
      staticColors = false,
      duration,
      active = true,
      borderRadius,
      brightness,
      saturation,
      hueRange = 30,
      glowSize = 1,
      strength = 1,
      className,
      style,
      css,
      onActivate,
      onDeactivate,
      onAnimationEnd,
      ...rest
    },
    forwardedRef
  ) {
    const beamId = React.useId().replace(/:/g, "-")
    const systemTheme = useSystemTheme()
    const hostRef = React.useRef<HTMLDivElement | null>(null)
    const ditherRef = React.useRef<DitherController | null>(null)

    const shouldShow = active && (look === "dither" || !done)
    const isDither = look === "dither"
    const [prevShouldShow, setPrevShouldShow] = React.useState(shouldShow)
    const [mounted, setMounted] = React.useState(shouldShow)
    const [fading, setFading] = React.useState(false)
    const [inView, setInView] = React.useState(true)
    const [detectedRadius, setDetectedRadius] = React.useState<number | null>(
      null
    )
    const [pulseScale, setPulseScale] = React.useState({ x: 1, y: 1 })

    if (shouldShow !== prevShouldShow) {
      setPrevShouldShow(shouldShow)
      if (shouldShow) {
        setMounted(true)
        setFading(false)
      } else if (mounted) {
        if (isDither) {
          setMounted(false)
          setFading(false)
        } else {
          setFading(true)
        }
      }
    }

    React.useEffect(() => {
      if (borderRadius != null) return
      const el = hostRef.current
      if (!el) return
      const measure = () => {
        const child = el.firstElementChild
        if (!child) return
        const r = parseFloat(getComputedStyle(child).borderTopLeftRadius)
        if (!Number.isNaN(r) && r > 0) setDetectedRadius(r)
      }
      measure()
      const mo = new MutationObserver(measure)
      mo.observe(el, { childList: true, subtree: false })
      return () => mo.disconnect()
    }, [borderRadius, children])

    React.useEffect(() => {
      const el = hostRef.current
      if (!el || typeof IntersectionObserver === "undefined") return
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) setInView(entry.isIntersecting)
        },
        { rootMargin: "256px" }
      )
      io.observe(el)
      return () => io.disconnect()
    }, [])

    React.useEffect(() => {
      if (size !== "pulse-outside") return
      const el = hostRef.current
      if (!el) return
      const clampScale = (v: number) => Math.max(0.35, Math.min(4, v))
      const updateScale = () => {
        const child = el.firstElementChild
        if (!child) return
        const rect = child.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const sx = +clampScale(rect.width / 350).toFixed(3)
        const sy = +clampScale(rect.height / 140).toFixed(3)
        setPulseScale((prev) =>
          prev.x === sx && prev.y === sy ? prev : { x: sx, y: sy }
        )
      }
      updateScale()
      if (typeof ResizeObserver === "undefined") return
      const child = el.firstElementChild
      if (!child) return
      const ro = new ResizeObserver(updateScale)
      ro.observe(child)
      return () => ro.disconnect()
    }, [size, children])

    const handleAnimationEnd = React.useCallback(
      (e: React.AnimationEvent<HTMLDivElement>) => {
        if (e.animationName.includes("fade-out")) {
          setMounted(false)
          setFading(false)
          onDeactivate?.()
        } else if (e.animationName.includes("fade-in")) {
          onActivate?.()
        }
        onAnimationEnd?.(e)
      },
      [onActivate, onDeactivate, onAnimationEnd]
    )

    const resolvedTheme: "dark" | "light" =
      theme === "auto" ? systemTheme : theme
    const calibration = BEAM_THEME_CALIBRATION[size][resolvedTheme]
    const sizeDefaults = BEAM_SIZE_DEFAULTS[size]
    const isPulse = size === "pulse-inner" || size === "pulse-outside"
    const effectiveRadius =
      borderRadius ?? detectedRadius ?? sizeDefaults.borderRadius
    const effectiveDuration =
      duration ?? (size === "line" ? 3.1 : isPulse ? 2.3 : 1.96)
    const effectiveSaturation = saturation ?? calibration.saturation
    const effectiveBrightness = brightness ?? calibration.brightness ?? 1.3
    const effectiveHueRange =
      size === "line" ? Math.min(hueRange, 13) : hueRange
    const effectiveStatic = colorVariant === "mono" ? true : staticColors

    const stylesheet = React.useMemo(() => {
      if (isDither) {
        return `[data-beam="${beamId}"] {
  position: relative;
  border-radius: ${effectiveRadius}px;
  isolation: isolate;
  overflow: ${size === "pulse-outside" ? "visible" : "hidden"};
}`
      }
      return generateBeamGlowCss({
        id: beamId,
        borderRadius: effectiveRadius,
        borderWidth: sizeDefaults.borderWidth,
        duration: effectiveDuration,
        strokeOpacity: calibration.strokeOpacity,
        innerOpacity: calibration.innerOpacity,
        bloomOpacity: calibration.bloomOpacity,
        innerShadow: calibration.innerShadow,
        size,
        colorVariant,
        staticColors: effectiveStatic,
        brightness: effectiveBrightness,
        saturation: effectiveSaturation,
        hueRange: effectiveHueRange,
        theme: resolvedTheme,
        hairlineOpacity: calibration.hairlineOpacity,
        glowSize,
      })
    }, [
      isDither,
      beamId,
      effectiveRadius,
      sizeDefaults.borderWidth,
      effectiveDuration,
      calibration.strokeOpacity,
      calibration.innerOpacity,
      calibration.bloomOpacity,
      calibration.innerShadow,
      calibration.hairlineOpacity,
      size,
      colorVariant,
      effectiveStatic,
      effectiveBrightness,
      effectiveSaturation,
      effectiveHueRange,
      glowSize,
      resolvedTheme,
    ])

    const pulseConfig = React.useMemo(
      () =>
        isPulse && !isDither
          ? createPulseAnimationConfig(
              size,
              resolvedTheme,
              effectiveDuration,
              effectiveStatic,
              beamId
            )
          : null,
      [isPulse, isDither, size, resolvedTheme, effectiveDuration, effectiveStatic, beamId]
    )

    const ditherConfig = React.useMemo(
      () => ({
        size,
        theme: resolvedTheme,
        colorVariant,
        strength,
        duration,
        done,
        ditherStyle,
        ditherShape,
        brightness,
        saturation,
        hueRange: duration !== undefined ? hueRange : undefined,
      }),
      [
        size,
        resolvedTheme,
        colorVariant,
        strength,
        duration,
        done,
        ditherStyle,
        ditherShape,
        brightness,
        saturation,
        hueRange,
      ]
    )

    const ditherConfigRef = React.useRef(ditherConfig)
    const moodWeights = React.useMemo(() => normalizeMoodWeights(mood), [mood])
    const moodWeightsRef = React.useRef(moodWeights)

    const ditherActive = isDither && mounted && !fading

    React.useEffect(() => {
      ditherConfigRef.current = ditherConfig
      ditherRef.current?.update(ditherConfig)
    }, [ditherConfig])

    React.useEffect(() => {
      moodWeightsRef.current = moodWeights
      ditherRef.current?.setMood(moodWeights)
    }, [moodWeights])

    React.useEffect(() => {
      if (!ditherActive) return
      const el = hostRef.current
      if (!el) return
      ditherRef.current = createDitherEngine(
        el,
        ditherConfigRef.current,
        moodWeightsRef.current
      )
      const timer = window.setTimeout(() => onActivate?.(), 600)
      return () => {
        window.clearTimeout(timer)
        ditherRef.current?.destroy()
        ditherRef.current = null
        onDeactivate?.()
      }
    }, [ditherActive, onActivate, onDeactivate])

    React.useEffect(() => {
      if (!pulseConfig || !(mounted || fading) || !inView) return
      const el = hostRef.current
      if (!el) return
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return
      }
      return registerPulseAnimation(el, pulseConfig)
    }, [pulseConfig, mounted, fading, inView])

    const setRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        hostRef.current = node
        if (typeof forwardedRef === "function") forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef]
    )

    const mergedStyle = {
      ...style,
      "--beam-strength": Math.max(0, Math.min(1, strength)),
      ...(size === "pulse-outside"
        ? {
            "--pulse-glow-sx": pulseScale.x,
            "--pulse-glow-sy": pulseScale.y,
          }
        : {}),
    } as React.CSSProperties

    return (
      <>
        <style>{css ? `${stylesheet}\n${css.split("{id}").join(beamId)}` : stylesheet}</style>
        <div
          {...rest}
          ref={setRef}
          data-beam={beamId}
          data-look={isDither ? "dither" : undefined}
          data-active={mounted && !fading ? "" : undefined}
          data-fading={fading ? "" : undefined}
          data-paused={mounted && !fading && !inView ? "" : undefined}
          className={cn(className)}
          style={mergedStyle}
          onAnimationEnd={handleAnimationEnd}
        >
          {children}
          {!isDither && <div data-beam-bloom="" />}
        </div>
      </>
    )
  }
)
