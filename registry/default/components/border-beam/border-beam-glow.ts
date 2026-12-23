import {
  BORDER_BEAM_PALETTES,
  type BorderBeamColorVariant,
  type BorderBeamSize,
} from "@/components/forma-ui/border-beam-dither"

export interface GlowSizeConfig {
  borderRadius: number
  borderWidth: number
}

export interface GlowThemeCalibration {
  strokeOpacity: number
  innerOpacity: number
  bloomOpacity: number
  innerShadow: string
  saturation: number
  brightness?: number
  hairlineOpacity?: number
}

export interface GlowCssParams {
  id: string
  borderRadius: number
  borderWidth: number
  duration: number
  strokeOpacity: number
  innerOpacity: number
  bloomOpacity: number
  innerShadow: string
  size: BorderBeamSize
  colorVariant: BorderBeamColorVariant
  staticColors: boolean
  brightness: number
  saturation: number
  hueRange: number
  theme: "dark" | "light"
  hairlineOpacity?: number
  glowSize?: number
}

export interface PulseOscillator {
  prop: string
  a: number
  b: number
  period: number
  delay: number
  unit: "" | "px"
}

export interface PulseAnimationConfig {
  oscillators: PulseOscillator[]
  hue: {
    prop: string
    range: number
    period: number
    continuous: boolean
  } | null
}

export const BEAM_SIZE_DEFAULTS: Record<BorderBeamSize, GlowSizeConfig> = {
  sm: { borderRadius: 32, borderWidth: 1 },
  md: { borderRadius: 16, borderWidth: 1 },
  line: { borderRadius: 16, borderWidth: 1 },
  "pulse-outside": { borderRadius: 16, borderWidth: 1 },
  "pulse-inner": { borderRadius: 16, borderWidth: 1 },
}

export const BEAM_THEME_CALIBRATION: Record<
  BorderBeamSize,
  Record<"dark" | "light", GlowThemeCalibration>
> = {
  sm: {
    dark: {
      strokeOpacity: 0.46,
      innerOpacity: 0.24,
      bloomOpacity: 0.38,
      innerShadow: "rgba(255, 255, 255, 0.3)",
      saturation: 1.2,
    },
    light: {
      strokeOpacity: 0.12,
      innerOpacity: 0.3,
      bloomOpacity: 0.16,
      innerShadow: "rgba(0, 0, 0, 0.14)",
      saturation: 1.8,
    },
  },
  md: {
    dark: {
      strokeOpacity: 0.26,
      innerOpacity: 0.42,
      bloomOpacity: 0.24,
      innerShadow: "rgba(255, 255, 255, 0.27)",
      saturation: 1.2,
    },
    light: {
      strokeOpacity: 0.12,
      innerOpacity: 0.26,
      bloomOpacity: 0.34,
      innerShadow: "rgba(0, 0, 0, 0.14)",
      saturation: 1.5,
    },
  },
  line: {
    dark: {
      strokeOpacity: 1.14,
      innerOpacity: 0.7,
      bloomOpacity: 0.8,
      innerShadow: "rgba(255, 255, 255, 0.1)",
      saturation: 1.2,
    },
    light: {
      strokeOpacity: 0.16,
      innerOpacity: 0.32,
      bloomOpacity: 0.3,
      innerShadow: "rgba(0, 0, 0, 0.14)",
      saturation: 1.95,
    },
  },
  "pulse-outside": {
    dark: {
      strokeOpacity: 0.94,
      innerOpacity: 0.34,
      bloomOpacity: 0.3,
      innerShadow: "transparent",
      saturation: 1.2,
      brightness: 1.9,
      hairlineOpacity: 0,
    },
    light: {
      strokeOpacity: 1.96,
      innerOpacity: 1.04,
      bloomOpacity: 0.42,
      innerShadow: "transparent",
      saturation: 0.6,
      brightness: 1.7,
      hairlineOpacity: 0,
    },
  },
  "pulse-inner": {
    dark: {
      strokeOpacity: 1.54,
      innerOpacity: 0.44,
      bloomOpacity: 0.66,
      innerShadow: "transparent",
      saturation: 1.2,
      brightness: 0.75,
    },
    light: {
      strokeOpacity: 0.32,
      innerOpacity: 0.4,
      bloomOpacity: 0.8,
      innerShadow: "transparent",
      saturation: 0.75,
      brightness: 1.3,
    },
  },
}

const MD_RING_GEO: ReadonlyArray<{ pos: string; size: string }> = [
  { pos: "33% -7.4%", size: "70px 40px" },
  { pos: "12% -5%", size: "60px 35px" },
  { pos: "2.1% 68.3%", size: "40px 70px" },
  { pos: "2.1% 68.3%", size: "20px 35px" },
  { pos: "74.4% 100%", size: "180px 32px" },
  { pos: "55% 100%", size: "85px 26px" },
  { pos: "93.9% 0%", size: "74px 32px" },
  { pos: "100% 27.1%", size: "26px 42px" },
  { pos: "100% 27.1%", size: "52px 48px" },
]

const SM_RING_GEO: ReadonlyArray<{
  ci: number
  pos: string
  size: string
  innerAlpha: number
}> = [
  { ci: 2, pos: "2% 68%", size: "9px 18px", innerAlpha: 0.5 },
  { ci: 3, pos: "2% 68%", size: "4px 8px", innerAlpha: 0.45 },
  { ci: 6, pos: "72% -3%", size: "59px 9px", innerAlpha: 0.35 },
  { ci: 4, pos: "74% 100%", size: "42px 7px", innerAlpha: 0.35 },
  { ci: 7, pos: "100% 27%", size: "10px 17px", innerAlpha: 0.3 },
  { ci: 8, pos: "100% 27%", size: "10px 18px", innerAlpha: 0.4 },
  { ci: 1, pos: "100% 27%", size: "5px 10px", innerAlpha: 0.3 },
  { ci: 0, pos: "100% 27%", size: "11px 12px", innerAlpha: 0.3 },
]

const LINE_STROKE_GEO: ReadonlyArray<{
  ci: number
  sizeW: number
  sizeH: number
  offsetX: number
  offsetY: number
}> = [
  { ci: 0, sizeW: 36, sizeH: 36, offsetX: 0, offsetY: 2 },
  { ci: 5, sizeW: 30, sizeH: 32, offsetX: 39, offsetY: 0 },
  { ci: 2, sizeW: 33, sizeH: 28, offsetX: -36, offsetY: 2 },
  { ci: 8, sizeW: 29, sizeH: 34, offsetX: -54, offsetY: 0 },
  { ci: 6, sizeW: 27, sizeH: 30, offsetX: 51, offsetY: -1 },
  { ci: 4, sizeW: 36, sizeH: 24, offsetX: 21, offsetY: 1 },
  { ci: 1, sizeW: 30, sizeH: 22, offsetX: -21, offsetY: 0 },
  { ci: 7, sizeW: 25, sizeH: 28, offsetX: 66, offsetY: 1 },
  { ci: 3, sizeW: 23, sizeH: 30, offsetX: -66, offsetY: -1 },
]

const LINE_INNER_GEO: ReadonlyArray<{
  ci: number
  sizeW: number
  sizeH: number
  offsetX: number
  offsetY: number
  alpha: number
}> = [
  { ci: 0, sizeW: 33, sizeH: 30, offsetX: 0, offsetY: 0, alpha: 0.48 },
  { ci: 5, sizeW: 24, sizeH: 26, offsetX: 39, offsetY: -3, alpha: 0.42 },
  { ci: 2, sizeW: 27, sizeH: 24, offsetX: -36, offsetY: 0, alpha: 0.48 },
  { ci: 8, sizeW: 23, sizeH: 28, offsetX: -54, offsetY: -2, alpha: 0.42 },
  { ci: 6, sizeW: 24, sizeH: 24, offsetX: 51, offsetY: -1, alpha: 0.5 },
  { ci: 4, sizeW: 30, sizeH: 20, offsetX: 21, offsetY: 0, alpha: 0.45 },
  { ci: 1, sizeW: 25, sizeH: 18, offsetX: -21, offsetY: -2, alpha: 0.4 },
  { ci: 7, sizeW: 21, sizeH: 24, offsetX: 66, offsetY: 0, alpha: 0.45 },
  { ci: 3, sizeW: 18, sizeH: 26, offsetX: -66, offsetY: -1, alpha: 0.52 },
]

const PULSE_INNER_MAP: ReadonlyArray<{ region: number; quad: string }> = [
  { region: 1, quad: "tl" },
  { region: 2, quad: "tl" },
  { region: 3, quad: "bl" },
  { region: 1, quad: "bl" },
  { region: 2, quad: "br" },
  { region: 3, quad: "br" },
  { region: 1, quad: "tr" },
  { region: 2, quad: "tr" },
  { region: 3, quad: "tr" },
]

const PULSE_INNER_SIZES: ReadonlyArray<readonly [number, number]> = [
  [65, 35],
  [55, 30],
  [35, 65],
  [15, 30],
  [173, 28],
  [80, 22],
  [69, 28],
  [22, 38],
  [47, 44],
]

interface PulseSpot {
  ci: number
  region: number
  quad: string
  w: number
  h: number
  x?: string
  y?: string
}

const PULSE_INNER_BLOOM_SPOTS: readonly PulseSpot[] = [
  { ci: 0, region: 1, quad: "tl", w: 84, h: 48 },
  { ci: 1, region: 2, quad: "tl", w: 72, h: 42 },
  { ci: 2, region: 3, quad: "bl", w: 48, h: 84 },
  { ci: 4, region: 2, quad: "br", w: 216, h: 38 },
  { ci: 5, region: 3, quad: "br", w: 102, h: 31 },
  { ci: 6, region: 1, quad: "tr", w: 89, h: 38 },
  { ci: 8, region: 3, quad: "tr", w: 62, h: 58 },
]

const PULSE_OUTSIDE_CORE_SPOTS: readonly PulseSpot[] = [
  { ci: 0, region: 1, quad: "tl", w: 80, h: 19, x: "27%", y: "0%" },
  { ci: 6, region: 2, quad: "tr", w: 74, h: 11, x: "73%", y: "-1%" },
  { ci: 7, region: 3, quad: "tr", w: 15, h: 44, x: "100%", y: "33%" },
  { ci: 8, region: 1, quad: "br", w: 19, h: 38, x: "101%", y: "72%" },
  { ci: 4, region: 2, quad: "br", w: 84, h: 13, x: "67%", y: "100%" },
  { ci: 1, region: 3, quad: "bl", w: 60, h: 21, x: "24%", y: "101%" },
  { ci: 2, region: 1, quad: "bl", w: 17, h: 40, x: "0%", y: "60%" },
  { ci: 3, region: 2, quad: "tl", w: 13, h: 32, x: "-1%", y: "28%" },
]

const PULSE_OUTSIDE_BLOOM_SPOTS: readonly PulseSpot[] = [
  { ci: 0, region: 1, quad: "tl", w: 110, h: 30, x: "27%", y: "3%" },
  { ci: 6, region: 2, quad: "tr", w: 100, h: 20, x: "73%", y: "1%" },
  { ci: 7, region: 3, quad: "tr", w: 26, h: 62, x: "100%", y: "33%" },
  { ci: 8, region: 1, quad: "br", w: 30, h: 56, x: "101%", y: "72%" },
  { ci: 4, region: 2, quad: "br", w: 120, h: 22, x: "67%", y: "99%" },
  { ci: 1, region: 3, quad: "bl", w: 88, h: 32, x: "24%", y: "99%" },
  { ci: 2, region: 1, quad: "bl", w: 28, h: 58, x: "0%", y: "60%" },
]

function rgbStr(tuple: readonly [number, number, number]): string {
  return `rgb(${tuple[0]}, ${tuple[1]}, ${tuple[2]})`
}

function rgbaStr(tuple: readonly [number, number, number], alpha: number): string {
  return `rgba(${tuple[0]}, ${tuple[1]}, ${tuple[2]}, ${alpha})`
}

function scaleBlur(base: number, factor = 1): number {
  return Math.max(0.5, Math.round(base * factor * 100) / 100)
}

function smBorderGradients(variant: BorderBeamColorVariant): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  return SM_RING_GEO.map(
    (g) => `radial-gradient(ellipse ${g.size} at ${g.pos}, ${rgbStr(pal[g.ci])}, transparent)`
  ).join(",\n    ")
}

function smInnerGradients(variant: BorderBeamColorVariant): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  const mul = variant === "mono" ? 0.5 : 1
  return SM_RING_GEO.map(
    (g) =>
      `radial-gradient(ellipse ${g.size} at ${g.pos}, ${rgbaStr(pal[g.ci], +(g.innerAlpha * mul).toFixed(3))}, transparent)`
  ).join(",\n    ")
}

function mdBorderGradients(variant: BorderBeamColorVariant): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  return MD_RING_GEO.map(
    (g, i) => `radial-gradient(ellipse ${g.size} at ${g.pos}, ${rgbStr(pal[i])}, transparent)`
  ).join(",\n    ")
}

function mdInnerGradients(variant: BorderBeamColorVariant): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  const alpha = variant === "mono" ? 0.225 : 0.45
  return MD_RING_GEO.map((g, i) => {
    const shrunk = g.size
      .split(" ")
      .map((s) => `${Math.round(parseInt(s, 10) * 0.9)}px`)
      .join(" ")
    return `radial-gradient(ellipse ${shrunk} at ${g.pos}, ${rgbaStr(pal[i], alpha)}, transparent)`
  }).join(",\n    ")
}

function lineStrokeGradients(variant: BorderBeamColorVariant, id: string): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  return LINE_STROKE_GEO.map((g) => {
    const ox =
      g.offsetX === 0
        ? ""
        : g.offsetX > 0
          ? ` + ${g.offsetX}px`
          : ` - ${Math.abs(g.offsetX)}px`
    const oy =
      g.offsetY === 0
        ? ""
        : g.offsetY > 0
          ? ` + ${g.offsetY}px`
          : ` - ${Math.abs(g.offsetY)}px`
    return `radial-gradient(ellipse calc(${g.sizeW}px * var(--beam-w-${id})) calc(${g.sizeH}px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%${ox}) calc(100%${oy}), ${rgbStr(pal[g.ci])}, transparent)`
  }).join(",\n       ")
}

function lineInnerGradients(variant: BorderBeamColorVariant, id: string): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  const mul = variant === "mono" ? 0.5 : 1
  return LINE_INNER_GEO.map((g) => {
    const ox =
      g.offsetX === 0
        ? ""
        : g.offsetX > 0
          ? ` + ${g.offsetX}px`
          : ` - ${Math.abs(g.offsetX)}px`
    const oy = g.offsetY === 0 ? "" : ` - ${Math.abs(g.offsetY)}px`
    return `radial-gradient(ellipse calc(${g.sizeW}px * var(--beam-w-${id})) calc(${g.sizeH}px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%${ox}) calc(100%${oy}), ${rgbaStr(pal[g.ci], +(g.alpha * mul).toFixed(3))}, transparent)`
  }).join(",\n    ")
}

function lineBloomGradients(
  variant: BorderBeamColorVariant,
  isDark: boolean,
  id: string
): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  const isMono = variant === "mono"
  const c0 = pal[0]
  const c1 = pal[3]
  const c2 = pal[4]
  const c3 = pal[6]
  const c4 = pal[2]
  const c5 = pal[8]
  const c6 = pal[1]

  const alphaMul = isMono ? 0.14 : 1
  const w0 = isMono ? "12px" : "0.8px"
  const w2 = isMono ? "14px" : "2px"
  const w4 = isMono ? "12px" : "1.2px"
  const w6 = isMono ? "10px" : isDark ? "0.6px" : "1px"
  const h0 = isMono ? "42px" : "92px"
  const h2 = isMono ? "38px" : "72px"
  const h4 = isMono ? "40px" : "85px"
  const h6 = isMono ? "32px" : "60px"

  const sp = (c: readonly [number, number, number], a1: number, a2: number) => [
    rgbaStr(c, +(a1 * alphaMul).toFixed(2)),
    rgbaStr(c, +(a2 * alphaMul).toFixed(2)),
  ]
  const [s0a, s0b] = sp(c0, 1, isDark ? 0.9 : 0.85)
  const [s1a, s1b] = sp(c1, 0.98, isDark ? 0.49 : 0.7)
  const [s2a, s2b] = sp(c2, 1, 1)
  const [s3a, s3b] = sp(c3, 0.59, 0.29)
  const [s4a, s4b] = sp(c4, 1, 1)
  const [s5a, s5b] = sp(c5, 0.91, 0.45)
  const [s6a, s6b] = sp(c6, 1, 1)

  const headTail = isDark
    ? `radial-gradient(ellipse calc(21px * var(--beam-spike-${id})) calc(15px * var(--beam-spike2-${id})) at calc(var(--beam-x-${id}) * 100%) calc(100% + 1px), rgba(255, 255, 255, ${isMono ? 0.5 : 1}) 0%, rgba(255, 255, 255, ${isMono ? 0.45 : 0.9}) 20%, rgba(255, 255, 255, ${isMono ? 0.25 : 0.5}) 50%, transparent 100%),
       radial-gradient(ellipse calc(42px * var(--beam-w-${id})) calc(40px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%, rgba(255, 255, 255, ${isMono ? 0.15 : 0.3}) 0%, rgba(255, 255, 255, ${isMono ? 0.06 : 0.12}) 25%, rgba(255, 255, 255, ${isMono ? 0.015 : 0.03}) 55%, transparent 80%)`
    : `radial-gradient(ellipse calc(50px * var(--beam-w-${id})) calc(32px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) calc(100%), rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.18) 30%, rgba(0, 0, 0, 0.03) 60%, transparent 85%)`

  return `radial-gradient(ellipse calc(${w0} * var(--beam-spike-${id}) * var(--beam-spike-mul, 1)) calc(${h0} * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 8% calc(100% - 2px), ${s0a}, ${s0b} 30%, transparent 88%),
       radial-gradient(ellipse calc(10px * var(--beam-spike2-${id}) * var(--beam-spike-mul, 1)) calc(35px * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 22% calc(100% - 4px), ${s1a}, ${s1b} 50%, transparent 95%),
       radial-gradient(ellipse calc(${w2} * (2 - var(--beam-spike-${id})) * var(--beam-spike-mul, 1)) calc(${h2} * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 36% calc(100% - 3px), ${s2a}, ${s2b} 40%, transparent 90%),
       radial-gradient(ellipse calc(14px * var(--beam-spike2-${id}) * var(--beam-spike-mul, 1)) calc(28px * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 50% calc(100% - 2px), ${s3a}, ${s3b} 55%, transparent 96%),
       radial-gradient(ellipse calc(${w4} * (2 - var(--beam-spike2-${id})) * var(--beam-spike-mul, 1)) calc(${h4} * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 64% calc(100% - 4px), ${s4a}, ${s4b} 35%, transparent 89%),
       radial-gradient(ellipse calc(7px * var(--beam-spike-${id}) * var(--beam-spike-mul, 1)) calc(45px * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 78% calc(100% - 2px), ${s5a}, ${s5b} 48%, transparent 94%),
       radial-gradient(ellipse calc(${w6} * (2 - var(--beam-spike-${id})) * var(--beam-spike-mul, 1)) calc(${h6} * var(--beam-h-${id}) * var(--beam-spike-mul, 1)) at 92% calc(100% - 3px), ${s6a}, ${s6b} 42%, transparent 91%),
       ${headTail}`
}

function pulseGradient(
  tuple: readonly [number, number, number],
  w: number,
  h: number,
  region: number,
  quad: string,
  x: string,
  y: string,
  id: string
): string {
  return `radial-gradient(ellipse calc(${w}px * var(--bw${region}-${id}) * var(--pulse-glow-sx, 1) * var(--pulse-glow-boost, 1)) calc(${h}px * var(--bh${region}-${id}) * var(--bgh-${id}) * var(--pulse-glow-sy, 1) * var(--pulse-glow-boost, 1)) at calc(${x} + var(--bx${region}-${id})) calc(${y} + var(--by${region}-${id})), rgba(${tuple[0]}, ${tuple[1]}, ${tuple[2]}, var(--bop-${quad}-${id})), transparent)`
}

function pulseInnerBorderGradients(
  variant: BorderBeamColorVariant,
  id: string
): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  return MD_RING_GEO.map((g, i) => {
    const { region, quad } = PULSE_INNER_MAP[i]
    const [x, y] = g.pos.split(" ")
    const [w, h] = g.size.split(" ").map(parseFloat)
    return pulseGradient(pal[i], w, h, region, quad, x, y, id)
  }).join(",\n    ")
}

function pulseInnerWashGradients(
  variant: BorderBeamColorVariant,
  id: string,
  isDark: boolean
): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  const base = MD_RING_GEO.map((g, i) => {
    const { region, quad } = PULSE_INNER_MAP[i]
    const [x, y] = g.pos.split(" ")
    const [w, h] = PULSE_INNER_SIZES[i]
    return pulseGradient(pal[i], w, h, region, quad, x, y, id)
  })
  const tint = isDark ? "255, 255, 255" : "0, 0, 0"
  const alpha = isDark ? 0.18 : 0.08
  const corners = [
    ["0%", "0%", "tl"],
    ["100%", "0%", "tr"],
    ["0%", "100%", "bl"],
    ["100%", "100%", "br"],
  ].map(
    ([x, y, quad]) =>
      `radial-gradient(ellipse 60px 60px at ${x} ${y}, rgba(${tint}, calc(${alpha} * var(--bop-${quad}-${id}))), transparent 70%)`
  )
  return [...base, ...corners].join(",\n    ")
}

function pulseSpotGradients(
  spots: readonly PulseSpot[],
  variant: BorderBeamColorVariant,
  id: string
): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  return spots
    .map((s) => {
      const [dx, dy] = MD_RING_GEO[s.ci].pos.split(" ")
      return pulseGradient(
        pal[s.ci],
        s.w,
        s.h,
        s.region,
        s.quad,
        s.x ?? dx,
        s.y ?? dy,
        id
      )
    })
    .join(",\n    ")
}

function pulseStaticBloomGradients(
  spots: readonly PulseSpot[],
  variant: BorderBeamColorVariant,
  alpha: number
): string {
  const pal = BORDER_BEAM_PALETTES[variant]
  const a = +alpha.toFixed(3)
  return spots
    .map((s) => {
      const [dx, dy] = MD_RING_GEO[s.ci].pos.split(" ")
      const c = pal[s.ci]
      return `radial-gradient(ellipse calc(${s.w}px * var(--pulse-glow-sx, 1) * var(--pulse-glow-boost, 1)) calc(${s.h}px * var(--pulse-glow-sy, 1) * var(--pulse-glow-boost, 1)) at ${s.x ?? dx} ${s.y ?? dy}, rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a}), transparent)`
    })
    .join(",\n    ")
}

function pauseRule(id: string): string {
  return `
[data-beam="${id}"][data-paused],
[data-beam="${id}"][data-paused]::after,
[data-beam="${id}"][data-paused]::before,
[data-beam="${id}"][data-paused] [data-beam-bloom] {
  animation-play-state: paused !important;
}`
}

function pulsePropertyRules(id: string): string {
  const numProps = [
    "bw1",
    "bh1",
    "bw2",
    "bh2",
    "bw3",
    "bh3",
    "bgh",
    "bop-tl",
    "bop-tr",
    "bop-bl",
    "bop-br",
  ]
  const lenProps = ["bx1", "by1", "bx2", "by2", "bx3", "by3"]
  const nums = numProps
    .map(
      (p) => `@property --${p}-${id} {
  syntax: "<number>";
  initial-value: 1;
  inherits: true;
}`
    )
    .join("\n\n")
  const lens = lenProps
    .map(
      (p) => `@property --${p}-${id} {
  syntax: "<length>";
  initial-value: 0px;
  inherits: true;
}`
    )
    .join("\n\n")

  return `${nums}

${lens}

@property --beam-opacity-${id} {
  syntax: "<number>";
  initial-value: 0;
  inherits: true;
}

@property --beam-hue-${id} {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: true;
}`
}

function pulseTiming(
  size: "pulse-inner" | "pulse-outside",
  theme: "dark" | "light",
  duration: number
) {
  const isDark = theme === "dark"
  const t = duration / 2.3
  if (size === "pulse-inner") {
    return {
      sp: 0.28,
      dr: isDark ? 33 : 40,
      op: isDark ? 0.48 : 0.45,
      gh: isDark ? 0.34 : 0.22,
      bs: (isDark ? 1.9 : 2.6) * t,
      ss: (isDark ? 2.6 : 4.6) * t,
      ghs: (isDark ? 2.4 : 5.5) * t,
      huePeriod: 16,
    }
  }
  return {
    sp: isDark ? 0.28 : 0.36,
    dr: isDark ? 14 : 19,
    op: isDark ? 0.46 : 0,
    gh: isDark ? 0.16 : 0.58,
    bs: (isDark ? 2.3 : 3.7) * t,
    ss: (isDark ? 6.4 : 4.6) * t,
    ghs: (isDark ? 2.4 : 3.8) * t,
    huePeriod: 14,
  }
}

export function createPulseAnimationConfig(
  size: BorderBeamSize,
  theme: "dark" | "light",
  duration: number,
  staticColors: boolean,
  id: string
): PulseAnimationConfig | null {
  if (size !== "pulse-inner" && size !== "pulse-outside") return null
  const cfg = pulseTiming(size, theme, duration)
  const { sp, dr, op, gh, bs, ss, ghs, huePeriod } = cfg
  return {
    oscillators: [
      { prop: `--bw1-${id}`, a: 1 - sp, b: 1 + sp * 1.1, period: ss * 0.9, delay: 0, unit: "" },
      { prop: `--bh1-${id}`, a: 1 + sp * 0.9, b: 1 - sp * 0.85, period: ss * 1.26, delay: 0, unit: "" },
      { prop: `--bx1-${id}`, a: -dr, b: dr * 0.9, period: bs * 1.6, delay: 0, unit: "px" },
      { prop: `--by1-${id}`, a: dr * 0.55, b: -dr * 0.7, period: bs * 1.6, delay: 0, unit: "px" },
      { prop: `--bw2-${id}`, a: 1 + sp, b: 1 - sp * 0.85, period: ss * 1.1, delay: 0, unit: "" },
      { prop: `--bh2-${id}`, a: 1 - sp * 0.8, b: 1 + sp * 1.05, period: ss * 0.81, delay: 0, unit: "" },
      { prop: `--bx2-${id}`, a: dr * 0.8, b: -dr * 0.9, period: bs * 1.88, delay: 0, unit: "px" },
      { prop: `--by2-${id}`, a: -dr, b: dr * 0.65, period: bs * 1.88, delay: 0, unit: "px" },
      { prop: `--bw3-${id}`, a: 1 - sp * 0.6, b: 1 + sp * 1.15, period: ss * 0.98, delay: 0, unit: "" },
      { prop: `--bh3-${id}`, a: 1 + sp * 0.75, b: 1 - sp, period: ss * 1.4, delay: 0, unit: "" },
      { prop: `--bx3-${id}`, a: -dr * 0.6, b: dr, period: bs * 1.45, delay: 0, unit: "px" },
      { prop: `--by3-${id}`, a: -dr * 0.85, b: dr * 0.45, period: bs * 1.45, delay: 0, unit: "px" },
      { prop: `--bgh-${id}`, a: 1 - gh, b: 1 + gh, period: ghs, delay: 0, unit: "" },
      { prop: `--bop-tl-${id}`, a: 1 - op, b: 1, period: bs, delay: 0, unit: "" },
      { prop: `--bop-tr-${id}`, a: 1 - op, b: 1, period: bs * 1.32, delay: bs * 0.28, unit: "" },
      { prop: `--bop-bl-${id}`, a: 1 - op, b: 1, period: bs * 0.84, delay: bs * 0.55, unit: "" },
      { prop: `--bop-br-${id}`, a: 1 - op, b: 1, period: bs * 1.58, delay: bs * 0.83, unit: "" },
    ],
    hue: staticColors
      ? null
      : {
          prop: `--beam-hue-${id}`,
          range: 360,
          period: huePeriod,
          continuous: true,
        },
  }
}

function buildRotateCss(params: GlowCssParams, isSmall: boolean): string {
  const {
    id,
    borderRadius,
    borderWidth,
    duration,
    strokeOpacity,
    innerOpacity,
    bloomOpacity,
    innerShadow,
    colorVariant,
    staticColors,
    brightness,
    saturation,
    hueRange,
    theme,
    glowSize = 1,
  } = params
  const innerRadius = Math.max(0, borderRadius - borderWidth)
  const monoMul = colorVariant === "mono" ? 0.5 : 1
  const sOp = strokeOpacity * monoMul
  const iOp = innerOpacity * monoMul
  const bOp = bloomOpacity * monoMul
  const hueAnim = staticColors
    ? ""
    : `animation: beam-hue-shift-${id} 12s ease-in-out infinite;`
  const hueKeyframes = staticColors
    ? ""
    : `
@keyframes beam-hue-shift-${id} {
  0% { filter: hue-rotate(calc(var(--beam-hue-base, 0deg) - ${hueRange}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
  50% { filter: hue-rotate(calc(var(--beam-hue-base, 0deg) + ${hueRange}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
  100% { filter: hue-rotate(calc(var(--beam-hue-base, 0deg) - ${hueRange}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
}`

  const isDark = theme === "dark"
  const hotConic = isDark
    ? `conic-gradient(
        from var(--beam-angle-${id}),
        transparent 0%, transparent 54%,
        rgba(255, 255, 255, 0.1) 57%,
        rgba(255, 255, 255, 0.3) 60%,
        rgba(255, 255, 255, 0.6) 63%,
        rgba(255, 255, 255, 0.75) 66%,
        rgba(255, 255, 255, 0.6) 69%,
        rgba(255, 255, 255, 0.3) 72%,
        rgba(255, 255, 255, 0.1) 75%,
        transparent 78%, transparent 100%
      )`
    : `conic-gradient(
        from var(--beam-angle-${id}),
        transparent 0%, transparent 54%,
        rgba(0, 0, 0, 0.08) 57%,
        rgba(0, 0, 0, 0.2) 60%,
        rgba(0, 0, 0, 0.4) 63%,
        rgba(0, 0, 0, 0.55) 66%,
        rgba(0, 0, 0, 0.4) 69%,
        rgba(0, 0, 0, 0.2) 72%,
        rgba(0, 0, 0, 0.08) 75%,
        transparent 78%, transparent 100%
      )`

  const borderBg = isSmall
    ? smBorderGradients(colorVariant)
    : mdBorderGradients(colorVariant)
  const innerBg = isSmall
    ? smInnerGradients(colorVariant)
    : mdInnerGradients(colorVariant)

  const bloomConic = isDark
    ? `conic-gradient(
        from var(--beam-angle-${id}),
        transparent 0%, transparent 58%,
        rgba(255, 255, 255, 0.03) 62%,
        rgba(255, 255, 255, 0.08) 65%,
        rgba(255, 255, 255, 0.2) 67%,
        rgba(255, 255, 255, 0.45) 69%,
        rgba(255, 255, 255, 0.85) 70%,
        rgba(255, 255, 255, 0.85) 70.5%,
        rgba(255, 255, 255, 0.45) 71.5%,
        rgba(255, 255, 255, 0.2) 73%,
        rgba(255, 255, 255, 0.08) 75%,
        rgba(255, 255, 255, 0.03) 78%,
        transparent 82%
      )`
    : `conic-gradient(
        from var(--beam-angle-${id}),
        transparent 0%, transparent 58%,
        rgba(0, 0, 0, 0.02) 62%,
        rgba(0, 0, 0, 0.08) 65%,
        rgba(0, 0, 0, 0.2) 67%,
        rgba(0, 0, 0, 0.4) 69%,
        rgba(0, 0, 0, 0.6) 70%,
        rgba(0, 0, 0, 0.6) 70.5%,
        rgba(0, 0, 0, 0.4) 71.5%,
        rgba(0, 0, 0, 0.2) 73%,
        rgba(0, 0, 0, 0.08) 75%,
        rgba(0, 0, 0, 0.02) 78%,
        transparent 82%
      )`

  const innerMask = isSmall
    ? `-webkit-mask-image: conic-gradient(
    from var(--beam-angle-${id}),
    transparent 0%, transparent 22%,
    rgba(255, 255, 255, 0.12) 28%, rgba(255, 255, 255, 0.4) 36%,
    white 46%, white 82%,
    rgba(255, 255, 255, 0.4) 88%, rgba(255, 255, 255, 0.12) 94%,
    transparent 97%, transparent 100%
  );
  -webkit-mask-composite: source-over;
  mask-image: conic-gradient(
    from var(--beam-angle-${id}),
    transparent 0%, transparent 22%,
    rgba(255, 255, 255, 0.12) 28%, rgba(255, 255, 255, 0.4) 36%,
    white 46%, white 82%,
    rgba(255, 255, 255, 0.4) 88%, rgba(255, 255, 255, 0.12) 94%,
    transparent 97%, transparent 100%
  );
  mask-composite: add;`
    : `-webkit-mask-image:
    conic-gradient(
      from var(--beam-angle-${id}),
      transparent 0%, transparent 30%,
      rgba(255, 255, 255, 0.1) 36%, rgba(255, 255, 255, 0.35) 44%,
      white 52%, white 80%,
      rgba(255, 255, 255, 0.35) 86%, rgba(255, 255, 255, 0.1) 92%,
      transparent 95%, transparent 100%
    ),
    linear-gradient(white, transparent 28px, transparent calc(100% - 28px), white),
    linear-gradient(to right, white, transparent 28px, transparent calc(100% - 28px), white);
  -webkit-mask-composite: source-in, source-over;
  mask-image:
    conic-gradient(
      from var(--beam-angle-${id}),
      transparent 0%, transparent 30%,
      rgba(255, 255, 255, 0.1) 36%, rgba(255, 255, 255, 0.35) 44%,
      white 52%, white 80%,
      rgba(255, 255, 255, 0.35) 86%, rgba(255, 255, 255, 0.1) 92%,
      transparent 95%, transparent 100%
    ),
    linear-gradient(white, transparent 28px, transparent calc(100% - 28px), white),
    linear-gradient(to right, white, transparent 28px, transparent calc(100% - 28px), white);
  mask-composite: intersect, add;`

  return `
@property --beam-angle-${id} {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: true;
}

@property --beam-opacity-${id} {
  syntax: "<number>";
  initial-value: 0;
  inherits: true;
}

[data-beam="${id}"] {
  position: relative;
  border-radius: ${borderRadius}px;
  overflow: hidden;
}

[data-beam="${id}"][data-active] {
  animation:
    beam-spin-${id} ${duration}s linear infinite,
    beam-fade-in-${id} 0.6s ease forwards;
}

[data-beam="${id}"][data-fading] {
  animation:
    beam-spin-${id} ${duration}s linear infinite,
    beam-fade-out-${id} 0.5s ease forwards;
}

[data-beam="${id}"][data-active]::after,
[data-beam="${id}"][data-fading]::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${innerRadius}px;
  padding: ${borderWidth}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${hotConic},${borderBg};
  -webkit-mask:
    conic-gradient(
      from var(--beam-angle-${id}),
      transparent 0%, transparent 30%,
      rgba(255, 255, 255, 0.1) 36%, rgba(255, 255, 255, 0.35) 44%,
      white 52%, white 80%,
      rgba(255, 255, 255, 0.35) 86%, rgba(255, 255, 255, 0.1) 92%,
      transparent 95%, transparent 100%
    ),
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: source-in, xor;
  mask:
    conic-gradient(
      from var(--beam-angle-${id}),
      transparent 0%, transparent 30%,
      rgba(255, 255, 255, 0.1) 36%, rgba(255, 255, 255, 0.35) 44%,
      white 52%, white 80%,
      rgba(255, 255, 255, 0.35) 86%, rgba(255, 255, 255, 0.1) 92%,
      transparent 95%, transparent 100%
    ),
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask-composite: intersect, exclude;
  pointer-events: none;
  z-index: 2;
  opacity: calc(var(--beam-opacity-${id}) * ${sOp.toFixed(2)} * var(--beam-stroke-opacity, 1) * var(--beam-strength, 1));
  ${hueAnim}
}

[data-beam="${id}"][data-active]::before,
[data-beam="${id}"][data-fading]::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${borderRadius}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${innerBg};
  box-shadow: inset 0 0 ${isSmall ? 5 : 9}px 1px ${innerShadow};
  ${innerMask}
  pointer-events: none;
  z-index: 1;
  opacity: calc(var(--beam-opacity-${id}) * ${iOp.toFixed(2)} * var(--beam-inner-opacity, 1) * var(--beam-strength, 1));
  ${hueAnim}
}

[data-beam="${id}"] [data-beam-bloom] {
  display: none;
  position: absolute;
  inset: 0;
  border-radius: ${innerRadius}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${bloomConic};
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  padding: ${borderWidth}px;
  filter: blur(${scaleBlur(8, glowSize)}px) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)});
  pointer-events: none;
  z-index: 3;
  opacity: 0;
}

[data-beam="${id}"][data-active] [data-beam-bloom],
[data-beam="${id}"][data-fading] [data-beam-bloom] {
  display: block;
  opacity: calc(var(--beam-opacity-${id}) * ${bOp.toFixed(2)} * var(--beam-bloom-opacity, 1) * var(--beam-strength, 1));
}

@keyframes beam-spin-${id} {
  to { --beam-angle-${id}: 360deg; }
}

@keyframes beam-fade-in-${id} {
  to { --beam-opacity-${id}: 1; }
}

@keyframes beam-fade-out-${id} {
  from { --beam-opacity-${id}: 1; }
  to { --beam-opacity-${id}: 0; }
}
${hueKeyframes}
${pauseRule(id)}
`
}

function buildPulseInnerCss(params: GlowCssParams): string {
  const {
    id,
    borderRadius,
    borderWidth,
    duration,
    strokeOpacity,
    innerOpacity,
    bloomOpacity,
    colorVariant,
    staticColors,
    brightness,
    saturation,
    theme,
    glowSize = 1,
  } = params
  const isDark = theme === "dark"
  const mul = colorVariant === "mono" ? 0.5 : 1
  const sOp = (strokeOpacity * mul).toFixed(2)
  const iOp = (innerOpacity * mul).toFixed(2)
  const bOp = (bloomOpacity * mul).toFixed(2)
  const { op } = pulseTiming("pulse-inner", theme, duration)
  const blur = scaleBlur(8, glowSize)
  const br = brightness.toFixed(2)
  const sat = saturation.toFixed(2)
  const filterRule = staticColors
    ? `filter: brightness(${br}) saturate(${sat});`
    : `filter: hue-rotate(calc(var(--beam-hue-base, 0deg) + var(--beam-hue-${id}))) brightness(${br}) saturate(${sat});`
  const bloomFilterRule = staticColors
    ? `filter: blur(${blur}px) brightness(${br}) saturate(${sat});`
    : `filter: blur(${blur}px) hue-rotate(calc(var(--beam-hue-base, 0deg) + var(--beam-hue-${id}))) brightness(${br}) saturate(${sat});`

  const borderBg = pulseInnerBorderGradients(colorVariant, id)
  const innerBg = pulseInnerWashGradients(colorVariant, id, isDark)
  const bloomBg = pulseStaticBloomGradients(
    PULSE_INNER_BLOOM_SPOTS,
    colorVariant,
    1 - op * 0.5
  )

  return `
${pulsePropertyRules(id)}

[data-beam="${id}"] {
  position: relative;
  border-radius: ${borderRadius}px;
  overflow: hidden;
  isolation: isolate;
}

[data-beam="${id}"][data-active] {
  animation: beam-fade-in-${id} 0.6s ease forwards;
}

[data-beam="${id}"][data-fading] {
  animation: beam-fade-out-${id} 0.5s ease forwards;
}

[data-beam="${id}"][data-active]::after,
[data-beam="${id}"][data-fading]::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${borderRadius}px;
  padding: ${borderWidth}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${borderBg};
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  pointer-events: none;
  z-index: 2;
  will-change: opacity, filter;
  opacity: calc(var(--beam-opacity-${id}) * ${sOp} * var(--beam-stroke-opacity, 1) * var(--beam-strength, 1));
  ${filterRule}
}

[data-beam="${id}"][data-active]::before,
[data-beam="${id}"][data-fading]::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${borderRadius}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${innerBg};
  -webkit-mask-image:
    linear-gradient(white, transparent 28px, transparent calc(100% - 28px), white),
    linear-gradient(to right, white, transparent 28px, transparent calc(100% - 28px), white);
  -webkit-mask-composite: source-over;
  mask-image:
    linear-gradient(white, transparent 28px, transparent calc(100% - 28px), white),
    linear-gradient(to right, white, transparent 28px, transparent calc(100% - 28px), white);
  mask-composite: add;
  pointer-events: none;
  z-index: 1;
  will-change: opacity, filter;
  opacity: calc(var(--beam-opacity-${id}) * ${iOp} * var(--beam-inner-opacity, 1) * var(--beam-strength, 1));
  ${filterRule}
}

[data-beam="${id}"] [data-beam-bloom] {
  display: none;
  position: absolute;
  inset: 0;
  border-radius: ${borderRadius}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${bloomBg};
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  padding: ${borderWidth}px;
  pointer-events: none;
  z-index: 3;
  will-change: opacity;
  opacity: 0;
}

[data-beam="${id}"][data-active] [data-beam-bloom],
[data-beam="${id}"][data-fading] [data-beam-bloom] {
  display: block;
  opacity: calc(var(--beam-opacity-${id}) * ${bOp} * var(--beam-bloom-opacity, 1) * var(--beam-strength, 1));
  ${bloomFilterRule}
}

@keyframes beam-fade-in-${id} { to { --beam-opacity-${id}: 1; } }
@keyframes beam-fade-out-${id} { from { --beam-opacity-${id}: 1; } to { --beam-opacity-${id}: 0; } }
${pauseRule(id)}

@media (prefers-reduced-motion: reduce) {
  [data-beam="${id}"][data-active],
  [data-beam="${id}"][data-fading],
  [data-beam="${id}"][data-active]::after,
  [data-beam="${id}"][data-fading]::after,
  [data-beam="${id}"][data-active]::before,
  [data-beam="${id}"][data-fading]::before,
  [data-beam="${id}"][data-active] [data-beam-bloom],
  [data-beam="${id}"][data-fading] [data-beam-bloom] {
    animation: none !important;
  }
}
`
}

function buildPulseOutsideCss(params: GlowCssParams): string {
  const {
    id,
    borderRadius,
    duration,
    strokeOpacity,
    innerOpacity,
    bloomOpacity,
    colorVariant,
    staticColors,
    brightness,
    saturation,
    theme,
    hairlineOpacity = 0,
    glowSize = 1,
  } = params
  const isDark = theme === "dark"
  const mul = colorVariant === "mono" ? 0.5 : 1
  const sOp = (strokeOpacity * mul).toFixed(2)
  const iOp = (innerOpacity * mul).toFixed(2)
  const bOp = (bloomOpacity * mul).toFixed(2)
  const hairRgb = isDark ? "70, 70, 70" : "0, 0, 0"
  const hairBg = `linear-gradient(rgba(${hairRgb}, ${hairlineOpacity.toFixed(2)}), rgba(${hairRgb}, ${hairlineOpacity.toFixed(2)}))`
  const { op } = pulseTiming("pulse-outside", theme, duration)
  const coreBlur = scaleBlur(isDark ? 3 : 6, glowSize)
  const bloomBlur = scaleBlur(isDark ? 22.5 : 15, glowSize)
  const br = brightness.toFixed(2)
  const sat = saturation.toFixed(2)

  const strokeFilter = staticColors
    ? `filter: brightness(${br}) saturate(${sat});`
    : `filter: hue-rotate(calc(var(--beam-hue-base, 0deg) + var(--beam-hue-${id}))) brightness(${br}) saturate(${sat});`
  const glowColorFilter = `brightness(var(--beam-glow-brightness, ${br})) saturate(var(--beam-glow-saturate, ${sat}))`
  const coreFilter = staticColors
    ? `filter: blur(var(--beam-core-blur, ${coreBlur}px)) ${glowColorFilter};`
    : `filter: blur(var(--beam-core-blur, ${coreBlur}px)) hue-rotate(calc(var(--beam-hue-base, 0deg) + var(--beam-hue-${id}))) ${glowColorFilter};`
  const bloomFilter = staticColors
    ? `filter: blur(var(--beam-bloom-blur, ${bloomBlur}px)) ${glowColorFilter};`
    : `filter: blur(var(--beam-bloom-blur, ${bloomBlur}px)) hue-rotate(calc(var(--beam-hue-base, 0deg) + var(--beam-hue-${id}))) ${glowColorFilter};`

  const coreBg = pulseSpotGradients(PULSE_OUTSIDE_CORE_SPOTS, colorVariant, id)
  const bloomBg = pulseStaticBloomGradients(
    PULSE_OUTSIDE_BLOOM_SPOTS,
    colorVariant,
    1 - op * 0.5
  )
  const strokeBg = hairlineOpacity > 0 ? `${coreBg},\n    ${hairBg}` : coreBg

  return `
${pulsePropertyRules(id)}

[data-beam="${id}"] {
  position: relative;
  border-radius: ${borderRadius}px;
  overflow: visible;
  isolation: isolate;
}

[data-beam="${id}"][data-active] {
  animation: beam-fade-in-${id} 0.6s ease forwards;
}

[data-beam="${id}"][data-fading] {
  animation: beam-fade-out-${id} 0.5s ease forwards;
}

[data-beam="${id}"][data-active]::after,
[data-beam="${id}"][data-fading]::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${borderRadius}px;
  padding: 1px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${strokeBg};
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  pointer-events: none;
  z-index: 2;
  will-change: opacity, filter;
  opacity: calc(var(--beam-opacity-${id}) * ${sOp} * var(--beam-stroke-opacity, 1) * var(--beam-strength, 1));
  ${strokeFilter}
}

[data-beam="${id}"][data-active]::before,
[data-beam="${id}"][data-fading]::before {
  content: "";
  position: absolute;
  inset: -10px;
  z-index: -1;
  border-radius: ${borderRadius + 10}px;
  background: ${coreBg};
  transform: scale(0.95, 0.9);
  pointer-events: none;
  will-change: opacity, filter;
  opacity: calc(var(--beam-opacity-${id}) * ${iOp} * var(--beam-inner-opacity, 1) * var(--beam-strength, 1));
  ${coreFilter}
}

[data-beam="${id}"] [data-beam-bloom] {
  display: none;
  position: absolute;
  inset: -30px;
  z-index: -1;
  border-radius: ${borderRadius + 30}px;
  background: ${bloomBg};
  transform: scale(0.95, 0.9);
  pointer-events: none;
  will-change: transform;
  opacity: 0;
}

[data-beam="${id}"][data-active] [data-beam-bloom],
[data-beam="${id}"][data-fading] [data-beam-bloom] {
  display: block;
  opacity: calc(var(--beam-opacity-${id}) * ${bOp} * var(--beam-bloom-opacity, 1) * var(--beam-strength, 1));
  ${bloomFilter}
}

@keyframes beam-fade-in-${id} { to { --beam-opacity-${id}: 1; } }
@keyframes beam-fade-out-${id} { from { --beam-opacity-${id}: 1; } to { --beam-opacity-${id}: 0; } }
${pauseRule(id)}

@media (prefers-reduced-motion: reduce) {
  [data-beam="${id}"][data-active],
  [data-beam="${id}"][data-fading],
  [data-beam="${id}"][data-active]::after,
  [data-beam="${id}"][data-fading]::after,
  [data-beam="${id}"][data-active]::before,
  [data-beam="${id}"][data-fading]::before,
  [data-beam="${id}"][data-active] [data-beam-bloom],
  [data-beam="${id}"][data-fading] [data-beam-bloom] {
    animation: none !important;
  }
}
`
}

function buildLineCss(params: GlowCssParams): string {
  const {
    id,
    borderRadius,
    borderWidth,
    duration,
    strokeOpacity,
    innerOpacity,
    bloomOpacity,
    innerShadow,
    colorVariant,
    staticColors,
    brightness,
    saturation,
    hueRange,
    theme,
    glowSize = 1,
  } = params
  const innerRadius = Math.max(0, borderRadius - borderWidth)
  const isDark = theme === "dark"
  const hueAnim = staticColors
    ? ""
    : `animation: beam-hue-shift-${id} 12s ease-in-out infinite;`
  const bloomHueAnim = staticColors
    ? ""
    : `animation: beam-hue-shift-bloom-${id} 8s ease-in-out infinite;`
  const hueKeyframes = staticColors
    ? ""
    : `
@keyframes beam-hue-shift-${id} {
  0% { filter: hue-rotate(calc(var(--beam-hue-base, 0deg) - ${hueRange}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
  50% { filter: hue-rotate(calc(var(--beam-hue-base, 0deg) + ${hueRange}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
  100% { filter: hue-rotate(calc(var(--beam-hue-base, 0deg) - ${hueRange}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
}

@keyframes beam-hue-shift-bloom-${id} {
  0% { filter: blur(${scaleBlur(8, glowSize)}px) hue-rotate(calc(var(--beam-hue-base, 0deg) - ${hueRange + 10}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
  50% { filter: blur(${scaleBlur(8, glowSize)}px) hue-rotate(calc(var(--beam-hue-base, 0deg) + ${hueRange + 10}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
  100% { filter: blur(${scaleBlur(8, glowSize)}px) hue-rotate(calc(var(--beam-hue-base, 0deg) - ${hueRange + 10}deg)) brightness(${brightness.toFixed(2)}) saturate(${saturation.toFixed(2)}); }
}`

  const headHot = isDark
    ? `radial-gradient(
        ellipse calc(24px * var(--beam-w-${id})) calc(28px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) calc(100% + 2px),
        rgba(255, 255, 255, 0.38) 0%,
        rgba(255, 255, 255, 0.12) 30%,
        transparent 65%
      )`
    : `radial-gradient(
        ellipse calc(35px * var(--beam-w-${id})) calc(28px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) calc(100% + 2px),
        rgba(0, 0, 0, 0.6) 0%,
        rgba(0, 0, 0, 0.25) 35%,
        transparent 70%
      )`

  const strokeBg = lineStrokeGradients(colorVariant, id)
  const innerBg = lineInnerGradients(colorVariant, id)
  const bloomBg = lineBloomGradients(colorVariant, isDark, id)
  const monoBlur = colorVariant === "mono" ? "filter: blur(6px);" : ""

  return `
@property --beam-x-${id} { syntax: "<number>"; initial-value: 0; inherits: true; }
@property --beam-w-${id} { syntax: "<number>"; initial-value: 1; inherits: true; }
@property --beam-h-${id} { syntax: "<number>"; initial-value: 1; inherits: true; }
@property --beam-spike-${id} { syntax: "<number>"; initial-value: 1; inherits: true; }
@property --beam-spike2-${id} { syntax: "<number>"; initial-value: 1; inherits: true; }
@property --beam-edge-${id} { syntax: "<number>"; initial-value: 1; inherits: true; }
@property --beam-opacity-${id} { syntax: "<number>"; initial-value: 0; inherits: true; }

[data-beam="${id}"] {
  position: relative;
  border-radius: ${borderRadius}px;
  overflow: hidden;
}

[data-beam="${id}"][data-active] {
  animation:
    beam-travel-${id} ${duration}s linear infinite,
    beam-edge-fade-${id} ${duration}s linear infinite,
    beam-breathe-${id} ${(duration * 1.3).toFixed(1)}s ease-in-out infinite,
    beam-spike-${id} ${(duration * 1.33).toFixed(1)}s ease-in-out infinite,
    beam-spike2-${id} ${(duration * 1.7).toFixed(1)}s ease-in-out infinite,
    beam-fade-in-${id} 0.6s ease forwards;
}

[data-beam="${id}"][data-fading] {
  animation:
    beam-travel-${id} ${duration}s linear infinite,
    beam-edge-fade-${id} ${duration}s linear infinite,
    beam-breathe-${id} ${(duration * 1.3).toFixed(1)}s ease-in-out infinite,
    beam-spike-${id} ${(duration * 1.33).toFixed(1)}s ease-in-out infinite,
    beam-spike2-${id} ${(duration * 1.7).toFixed(1)}s ease-in-out infinite,
    beam-fade-out-${id} 0.5s ease forwards;
}

[data-beam="${id}"][data-active]::after,
[data-beam="${id}"][data-fading]::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${innerRadius}px;
  padding: ${borderWidth}px;
  clip-path: inset(0 round ${borderRadius}px);
  background: ${headHot}, ${strokeBg};
  -webkit-mask:
    radial-gradient(
      ellipse calc(78px * var(--beam-w-${id})) calc(60px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%,
      white 0%, rgba(255, 255, 255, 0.5) 45%, transparent 100%
    ),
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: source-in, xor;
  mask:
    radial-gradient(
      ellipse calc(78px * var(--beam-w-${id})) calc(60px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%,
      white 0%, rgba(255, 255, 255, 0.5) 45%, transparent 100%
    ),
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask-composite: intersect, exclude;
  pointer-events: none;
  z-index: 2;
  opacity: calc(var(--beam-opacity-${id}) * var(--beam-edge-${id}) * ${strokeOpacity.toFixed(2)} * var(--beam-stroke-opacity, 1) * var(--beam-strength, 1));
  ${hueAnim}
}

[data-beam="${id}"][data-active]::before,
[data-beam="${id}"][data-fading]::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: ${borderRadius}px;
  background: ${innerBg};
  box-shadow: inset 0 0 9px 1px ${innerShadow};
  -webkit-mask-image:
    radial-gradient(
      ellipse calc(78px * var(--beam-w-${id})) calc(60px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%,
      white 0%, rgba(255, 255, 255, 0.5) 45%, transparent 100%
    ),
    linear-gradient(white, transparent 28px, transparent calc(100% - 28px), white),
    linear-gradient(to right, white, transparent 28px, transparent calc(100% - 28px), white);
  -webkit-mask-composite: source-in, source-over;
  mask-image:
    radial-gradient(
      ellipse calc(78px * var(--beam-w-${id})) calc(60px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%,
      white 0%, rgba(255, 255, 255, 0.5) 45%, transparent 100%
    ),
    linear-gradient(white, transparent 28px, transparent calc(100% - 28px), white),
    linear-gradient(to right, white, transparent 28px, transparent calc(100% - 28px), white);
  mask-composite: intersect, add;
  pointer-events: none;
  z-index: 1;
  opacity: calc(var(--beam-opacity-${id}) * var(--beam-edge-${id}) * ${innerOpacity.toFixed(2)} * var(--beam-inner-opacity, 1) * var(--beam-strength, 1));
  clip-path: inset(0 round ${borderRadius}px);
  ${hueAnim}
}

[data-beam="${id}"] [data-beam-bloom] {
  display: none;
  position: absolute;
  inset: 0;
  border-radius: ${innerRadius}px;
  clip-path: inset(0 round ${borderRadius}px);
  padding: 0;
  -webkit-mask: radial-gradient(
    ellipse calc(84px * var(--beam-w-${id})) calc(110px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%,
    white 0%, rgba(255, 255, 255, 0.5) 35%, transparent 100%
  );
  -webkit-mask-composite: source-over;
  mask: radial-gradient(
    ellipse calc(84px * var(--beam-w-${id})) calc(110px * var(--beam-h-${id})) at calc(var(--beam-x-${id}) * 100%) 100%,
    white 0%, rgba(255, 255, 255, 0.5) 35%, transparent 100%
  );
  mask-composite: add;
  background: ${bloomBg};
  ${monoBlur}
  pointer-events: none;
  z-index: 3;
  opacity: 0;
}

[data-beam="${id}"][data-active] [data-beam-bloom],
[data-beam="${id}"][data-fading] [data-beam-bloom] {
  display: block;
  opacity: calc(var(--beam-opacity-${id}) * var(--beam-edge-${id}) * ${bloomOpacity.toFixed(2)} * var(--beam-bloom-opacity, 1) * var(--beam-strength, 1));
  ${bloomHueAnim}
}

@keyframes beam-travel-${id} {
  0%   { --beam-x-${id}: 0.06;  --beam-w-${id}: 0.5; }
  10%  { --beam-x-${id}: 0.15;  --beam-w-${id}: 0.8; }
  20%  { --beam-x-${id}: 0.25;  --beam-w-${id}: 1.1; }
  30%  { --beam-x-${id}: 0.35;  --beam-w-${id}: 1.3; }
  40%  { --beam-x-${id}: 0.44;  --beam-w-${id}: 1.45; }
  50%  { --beam-x-${id}: 0.5;   --beam-w-${id}: 1.5; }
  60%  { --beam-x-${id}: 0.56;  --beam-w-${id}: 1.45; }
  70%  { --beam-x-${id}: 0.65;  --beam-w-${id}: 1.3; }
  80%  { --beam-x-${id}: 0.75;  --beam-w-${id}: 1.1; }
  90%  { --beam-x-${id}: 0.85;  --beam-w-${id}: 0.8; }
  100% { --beam-x-${id}: 0.94;  --beam-w-${id}: 0.5; }
}

@keyframes beam-edge-fade-${id} {
  0%    { --beam-edge-${id}: 0; }
  12.5% { --beam-edge-${id}: 0; }
  32.5% { --beam-edge-${id}: 1; }
  67.5% { --beam-edge-${id}: 1; }
  87.5% { --beam-edge-${id}: 0; }
  100%  { --beam-edge-${id}: 0; }
}

@keyframes beam-breathe-${id} {
  0%, 100% { --beam-h-${id}: 0.8; }
  25%      { --beam-h-${id}: 1.25; }
  55%      { --beam-h-${id}: 0.85; }
  80%      { --beam-h-${id}: 1.3; }
}

@keyframes beam-spike-${id} {
  0%   { --beam-spike-${id}: 0.8; }
  25%  { --beam-spike-${id}: 1.3; }
  50%  { --beam-spike-${id}: 0.9; }
  75%  { --beam-spike-${id}: 1.4; }
  100% { --beam-spike-${id}: 0.8; }
}

@keyframes beam-spike2-${id} {
  0%   { --beam-spike2-${id}: 1.2; }
  25%  { --beam-spike2-${id}: 0.7; }
  50%  { --beam-spike2-${id}: 1.4; }
  75%  { --beam-spike2-${id}: 0.8; }
  100% { --beam-spike2-${id}: 1.2; }
}

@keyframes beam-fade-in-${id} {
  to { --beam-opacity-${id}: 1; }
}

@keyframes beam-fade-out-${id} {
  from { --beam-opacity-${id}: 1; }
  to { --beam-opacity-${id}: 0; }
}
${hueKeyframes}
${pauseRule(id)}
`
}

export function generateBeamGlowCss(params: GlowCssParams): string {
  switch (params.size) {
    case "line":
      return buildLineCss(params)
    case "sm":
      return buildRotateCss(params, true)
    case "pulse-inner":
      return buildPulseInnerCss(params)
    case "pulse-outside":
      return buildPulseOutsideCss(params)
    default:
      return buildRotateCss(params, false)
  }
}

interface PulseDriverEntry {
  el: HTMLElement
  config: PulseAnimationConfig
}

const pulseDrivers = new Set<PulseDriverEntry>()
let pulseRafId: number | null = null
let pulseLastTime = 0
const PULSE_FRAME_INTERVAL = 1000 / 30 - 2
const TAU = Math.PI * 2

function cosineWave(phase: number): number {
  return (1 - Math.cos(TAU * phase)) / 2
}

function tickPulseDrivers(now: number) {
  pulseRafId = requestAnimationFrame(tickPulseDrivers)
  if (now - pulseLastTime < PULSE_FRAME_INTERVAL) return
  pulseLastTime = now
  const t = now / 1000
  pulseDrivers.forEach(({ el, config }) => {
    for (const osc of config.oscillators) {
      const p = (t - osc.delay) / osc.period
      const v = osc.a + (osc.b - osc.a) * cosineWave(p)
      el.style.setProperty(
        osc.prop,
        osc.unit === "px" ? `${v.toFixed(2)}px` : v.toFixed(4)
      )
    }
    if (config.hue) {
      const { prop, range, period, continuous } = config.hue
      const deg = continuous
        ? ((t / period) % 1) * range
        : -range + 2 * range * cosineWave(t / period)
      el.style.setProperty(prop, `${deg.toFixed(2)}deg`)
    }
  })
}

export function registerPulseAnimation(
  el: HTMLElement,
  config: PulseAnimationConfig
): () => void {
  const entry: PulseDriverEntry = { el, config }
  pulseDrivers.add(entry)
  if (pulseRafId === null) {
    pulseLastTime = 0
    pulseRafId = requestAnimationFrame(tickPulseDrivers)
  }
  return () => {
    pulseDrivers.delete(entry)
    if (pulseDrivers.size === 0 && pulseRafId !== null) {
      cancelAnimationFrame(pulseRafId)
      pulseRafId = null
    }
  }
}
