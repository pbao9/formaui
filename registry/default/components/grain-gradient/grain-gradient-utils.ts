export type GrainGradientPreset =
  | "moss"
  | "velvet"
  | "ceramic"
  | "fjord"
  | "dusk"
  | "parchment"

export type GrainGradientColors = readonly [string, string, string, string]
export type NormalizedRgb = readonly [number, number, number]

export interface GrainGradientPresetConfig {
  readonly id: GrainGradientPreset
  readonly mode: number
  readonly label: string
  readonly tagline: string
  readonly tone: "dark" | "light"
  readonly colors: GrainGradientColors
}

export const GRAIN_GRADIENT_PRESET_MAP: Readonly<
  Record<GrainGradientPreset, GrainGradientPresetConfig>
> = {
  moss: {
    id: "moss",
    mode: 0,
    label: "Moss",
    tagline:
      "Sculptural botanical emerald-jade optical lens halo with pale mist refractive rim on pine.",
    tone: "dark",
    colors: ["#07120E", "#144532", "#59A985", "#CBE8D5"],
  },
  velvet: {
    id: "velvet",
    mode: 1,
    label: "Velvet",
    tagline:
      "Fluted vertical silk-curtain folds catching specular lilac refraction over deep aubergine.",
    tone: "dark",
    colors: ["#0D0814", "#241748", "#6B4E9B", "#C9B2E6"],
  },
  ceramic: {
    id: "ceramic",
    mode: 2,
    label: "Ceramic",
    tagline:
      "Architectural off-center terracotta lens crescent arc with warm chalk specular crest.",
    tone: "dark",
    colors: ["#1E130F", "#8C4228", "#D98C6C", "#F2DDD0"],
  },
  fjord: {
    id: "fjord",
    mode: 3,
    label: "Fjord",
    tagline:
      "Curved diagonal Nordic glacial prism veil blending steel-blue, periwinkle, and crisp ice.",
    tone: "dark",
    colors: ["#08111A", "#1B3B5C", "#6F9CC4", "#D9E8F5"],
  },
  dusk: {
    id: "dusk",
    mode: 4,
    label: "Dusk",
    tagline:
      "Sweeping twilight caustic ribbon floating across deep navy, slate-violet, dusty rose, and peach.",
    tone: "dark",
    colors: ["#0B1021", "#3A3B6E", "#B56576", "#F2C6B6"],
  },
  parchment: {
    id: "parchment",
    mode: 5,
    label: "Parchment",
    tagline:
      "Light-mode studio sunlit glass-refraction wash across warm editorial linen, apricot, and sage.",
    tone: "light",
    colors: ["#F7F4EC", "#EDE1CF", "#E7B88A", "#C8D5C4"],
  },
}

export const GRAIN_GRADIENT_PRESETS: readonly GrainGradientPresetConfig[] = [
  GRAIN_GRADIENT_PRESET_MAP.moss,
  GRAIN_GRADIENT_PRESET_MAP.velvet,
  GRAIN_GRADIENT_PRESET_MAP.ceramic,
  GRAIN_GRADIENT_PRESET_MAP.fjord,
  GRAIN_GRADIENT_PRESET_MAP.dusk,
  GRAIN_GRADIENT_PRESET_MAP.parchment,
] as const

export function getGrainGradientPreset(
  preset?: GrainGradientPreset
): GrainGradientPresetConfig {
  if (!preset) return GRAIN_GRADIENT_PRESET_MAP.moss
  return GRAIN_GRADIENT_PRESET_MAP[preset] ?? GRAIN_GRADIENT_PRESET_MAP.moss
}

const DEFAULT_FALLBACK_RGB: NormalizedRgb = [0, 0, 0]

export function hexToRgbNormalized(
  hex: string,
  fallback: NormalizedRgb = DEFAULT_FALLBACK_RGB
): [number, number, number] {
  if (typeof hex !== "string") return [fallback[0], fallback[1], fallback[2]]
  const cleaned = hex.trim().replace(/^#/, "")
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) / 255
    const g = parseInt(cleaned[1] + cleaned[1], 16) / 255
    const b = parseInt(cleaned[2] + cleaned[2], 16) / 255
    return [r, g, b]
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16) / 255
    const g = parseInt(cleaned.slice(2, 4), 16) / 255
    const b = parseInt(cleaned.slice(4, 6), 16) / 255
    return [r, g, b]
  }
  return [fallback[0], fallback[1], fallback[2]]
}

export function resolveGrainPalette(
  preset: GrainGradientPreset,
  colors?: GrainGradientColors
): {
  hex: [string, string, string, string]
  rgb: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ]
} {
  const base = getGrainGradientPreset(preset).colors
  const h0 = colors?.[0] ?? base[0]
  const h1 = colors?.[1] ?? base[1]
  const h2 = colors?.[2] ?? base[2]
  const h3 = colors?.[3] ?? base[3]
  return {
    hex: [h0, h1, h2, h3],
    rgb: [
      hexToRgbNormalized(h0, hexToRgbNormalized(base[0])),
      hexToRgbNormalized(h1, hexToRgbNormalized(base[1])),
      hexToRgbNormalized(h2, hexToRgbNormalized(base[2])),
      hexToRgbNormalized(h3, hexToRgbNormalized(base[3])),
    ],
  }
}

function clampFinite(
  value: number | undefined,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback
  if (value < min) return min
  if (value > max) return max
  return value
}

export function clampGrain(grain?: number): number {
  return clampFinite(grain, 0, 1, 0.38)
}

export function clampSpeed(speed?: number): number {
  return clampFinite(speed, 0, 4, 1)
}

export function clampWarp(warp?: number): number {
  return clampFinite(warp, 0, 2.5, 1)
}

export function clampScale(scale?: number): number {
  return clampFinite(scale, 0.4, 3, 1)
}

export function clampLoopDuration(loopDuration?: number): number {
  if (typeof loopDuration !== "number" || !Number.isFinite(loopDuration)) return 12
  return Math.max(1, loopDuration)
}

export function normalizeAngle(degrees?: number): { degrees: number; radians: number } {
  const safe = typeof degrees === "number" && Number.isFinite(degrees) ? degrees : 0
  const wrapped = ((safe % 360) + 360) % 360
  return { degrees: wrapped, radians: (wrapped * Math.PI) / 180 }
}

export interface LoopPhaseState {
  wrappedSeconds: number
  progress: number
  phase: number
  cos: number
  sin: number
}

export function computeLoopPhase(
  elapsedSeconds: number,
  loopDuration: number
): LoopPhaseState {
  const safeDuration = clampLoopDuration(loopDuration)
  const safeElapsed = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0
  const wrappedSeconds = ((safeElapsed % safeDuration) + safeDuration) % safeDuration
  const progress = wrappedSeconds / safeDuration
  const phase = progress * Math.PI * 2
  return {
    wrappedSeconds,
    progress,
    phase,
    cos: Math.cos(phase),
    sin: Math.sin(phase),
  }
}

export function formatLoopTimecode(
  elapsedSeconds: number,
  loopDuration: number
): string {
  const { wrappedSeconds } = computeLoopPhase(elapsedSeconds, loopDuration)
  const totalCs = Math.floor(wrappedSeconds * 100)
  const cs = totalCs % 100
  const totalSec = Math.floor(totalCs / 100)
  const sec = totalSec % 60
  const min = Math.floor(totalSec / 60)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(min)}:${pad(sec)}.${pad(cs)}`
}
