export type BorderBeamSize = "sm" | "md" | "line" | "pulse-inner" | "pulse-outside"
export type BorderBeamLook = "glow" | "dither"
export type BorderBeamColorVariant =
  | "colorful"
  | "ocean"
  | "sunset"
  | "forest"
  | "candy"
  | "ice"
  | "gold"
  | "mono"
export type BorderBeamTheme = "dark" | "light" | "auto"
export type BorderBeamMoodName = "calm" | "confused" | "frustrated"
export type BorderBeamMood =
  | BorderBeamMoodName
  | { mood: BorderBeamMoodName; reaction?: number }
export type BorderBeamDitherStyle = "dither" | "halftone" | "mosaic"
export type BorderBeamDitherShape = "square" | "round"

export interface DitherPresetValues {
  strength?: number
  opacity?: number
  offset?: number
  gap?: number
  magnet?: number
  magnetReach?: number
  type?: "rotate" | "line" | "pulse"
  region?: "inner" | "outer"
  palette?: BorderBeamColorVariant
  theme?: "dark" | "light"
  pixelSize?: number
  style?: BorderBeamDitherStyle
  shape?: BorderBeamDitherShape
  fill?: number
  density?: number
  levels?: number
  whiten?: number
  duration?: number
  speed?: number
  depth?: number
  stroke?: number
  wash?: number
  edgeWidth?: number
  falloff?: number
  head?: number
  lean?: number
  direction?: "cw" | "ccw"
  beams?: number
  arc?: number
  headSize?: number
  glowHeight?: number
  rayHeight?: number
  spread?: number
  blobSoftness?: number
  swing?: number
  wander?: number
  bloom?: number
  hide?: number
  unequal?: number
  track?: number
  ghost?: "off" | "near" | "all"
  ghostAlpha?: number
  ghostSize?: number
  halo?: number
  haloBlur?: number
  haloSaturate?: number
  dust?: number
  dustDrift?: number
  dustAmount?: number
  dustScatter?: number
  dustRadial?: number
  quake?: number
  quakePixels?: number
  quakeShake?: number
  quakeEvery?: number
  quakeSpeed?: number
  quakeWidth?: number
  doneFade?: number
  dustSize?: number
  hueRange?: number
  brightness?: number
  saturation?: number
  pad?: number
  depthMax?: number
  edgeWidthMax?: number
  trackMax?: number
}

export interface DitherSizePreset {
  calm: DitherPresetValues
  moods: {
    confused: DitherPresetValues
    frustrated: DitherPresetValues
  }
}

export interface DitherConfigInput {
  size: BorderBeamSize
  theme: "dark" | "light"
  colorVariant: BorderBeamColorVariant
  strength: number
  duration?: number
  done: boolean
  ditherStyle?: BorderBeamDitherStyle
  ditherShape?: BorderBeamDitherShape
  brightness?: number
  saturation?: number
  hueRange?: number
}

export interface MoodWeights {
  confused: number
  frustrated: number
}

export interface DitherController {
  update: (next: DitherConfigInput) => void
  setMood: (next: MoodWeights) => void
  destroy: () => void
}

type RgbTuple = readonly [number, number, number]

const MAX_DPR = 2
const BASE_CELL = 3.2
const DUST_MIN_LUM = 0.3
const HALO_DIVISOR = 4
const TAU = Math.PI * 2
const PULSE_HUE_AMP = 22
const MAGNET_RADIUS = 140
const MAGNET_MAX_CAUGHT = 16
const MAGNET_PULL = 0.95
const MAGNET_STIFFNESS = 170
const MAGNET_DAMPING = 13
const ROTATE_EDGE_BOOST = 1.7
const MOSAIC_MIN_LUM = 0.05
const MOSAIC_GLYPH_COUNT = 7
const MOOD_SMOOTH_TAU = 0.4

const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
)

const RING_BLOBS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0.33, -0.074, 70, 40],
  [0.12, -0.05, 60, 35],
  [0.021, 0.683, 40, 70],
  [0.021, 0.683, 20, 35],
  [0.744, 1, 180, 32],
  [0.55, 1, 85, 26],
  [0.939, 0, 74, 32],
  [1, 0.271, 26, 42],
  [1, 0.271, 52, 48],
]

export const BORDER_BEAM_PALETTES: Record<BorderBeamColorVariant, readonly RgbTuple[]> = {
  colorful: [
    [255, 50, 100],
    [40, 140, 255],
    [50, 200, 80],
    [30, 185, 170],
    [100, 70, 255],
    [40, 140, 255],
    [255, 120, 40],
    [240, 50, 180],
    [180, 40, 240],
  ],
  ocean: [
    [100, 80, 220],
    [60, 120, 255],
    [80, 100, 200],
    [50, 140, 220],
    [120, 80, 255],
    [70, 130, 255],
    [140, 100, 240],
    [90, 110, 230],
    [130, 70, 255],
  ],
  sunset: [
    [255, 80, 50],
    [255, 160, 40],
    [255, 120, 60],
    [255, 200, 50],
    [255, 100, 80],
    [255, 180, 60],
    [255, 60, 60],
    [255, 140, 50],
    [255, 90, 70],
  ],
  forest: [
    [46, 160, 90],
    [30, 190, 120],
    [70, 180, 70],
    [20, 150, 130],
    [90, 200, 80],
    [40, 170, 110],
    [120, 210, 70],
    [35, 145, 100],
    [60, 195, 140],
  ],
  candy: [
    [240, 70, 170],
    [255, 90, 140],
    [215, 60, 200],
    [255, 110, 180],
    [200, 80, 240],
    [250, 60, 150],
    [230, 120, 220],
    [245, 85, 165],
    [210, 70, 230],
  ],
  ice: [
    [90, 200, 240],
    [60, 175, 230],
    [130, 220, 250],
    [70, 190, 215],
    [110, 210, 255],
    [50, 165, 220],
    [150, 230, 250],
    [85, 195, 235],
    [65, 180, 245],
  ],
  gold: [
    [240, 190, 60],
    [255, 210, 90],
    [225, 165, 40],
    [250, 200, 70],
    [255, 225, 120],
    [230, 175, 50],
    [245, 205, 85],
    [215, 155, 35],
    [255, 215, 100],
  ],
  mono: [
    [180, 180, 180],
    [140, 140, 140],
    [160, 160, 160],
    [130, 130, 130],
    [170, 170, 170],
    [150, 150, 150],
    [190, 190, 190],
    [145, 145, 145],
    [165, 165, 165],
  ],
}

const INNER_PULSE_REGIONS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [2, 0],
  [3, 2],
  [1, 2],
  [2, 3],
  [3, 3],
  [1, 1],
  [2, 1],
  [3, 1],
]

const INNER_PULSE_RADII: ReadonlyArray<readonly [number, number]> = [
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

const OUTER_PULSE_CORE: ReadonlyArray<
  readonly [number, number, number, number, number, number, number]
> = [
  [0, 1, 0, 80, 19, 0.27, 0],
  [6, 2, 1, 74, 11, 0.73, -0.01],
  [7, 3, 1, 15, 44, 1, 0.33],
  [8, 1, 3, 19, 38, 1.01, 0.72],
  [4, 2, 3, 84, 13, 0.67, 1],
  [1, 3, 2, 60, 21, 0.24, 1.01],
  [2, 1, 2, 17, 40, 0, 0.6],
  [3, 2, 0, 13, 32, -0.01, 0.28],
]

const OUTER_PULSE_BLOOM: ReadonlyArray<
  readonly [number, number, number, number, number, number, number]
> = [
  [0, 1, 0, 110, 30, 0.27, 0.03],
  [6, 2, 1, 100, 20, 0.73, 0.01],
  [7, 3, 1, 26, 62, 1, 0.33],
  [8, 1, 3, 30, 56, 1.01, 0.72],
  [4, 2, 3, 120, 22, 0.67, 0.99],
  [1, 3, 2, 88, 32, 0.24, 0.99],
  [2, 1, 2, 28, 58, 0, 0.6],
]

const ROTATE_WINDOW: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.3, 0],
  [0.36, 0.1],
  [0.44, 0.35],
  [0.52, 1],
  [0.8, 1],
  [0.86, 0.35],
  [0.92, 0.1],
  [0.95, 0],
  [1, 0],
]

const ROTATE_HEAD: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.54, 0],
  [0.57, 0.1],
  [0.6, 0.3],
  [0.63, 0.6],
  [0.66, 0.75],
  [0.69, 0.6],
  [0.72, 0.3],
  [0.75, 0.1],
  [0.78, 0],
  [1, 0],
]

const LINE_BLOBS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [0, 36, 36, 0, 2],
  [5, 30, 32, 39, 0],
  [2, 33, 28, -36, 2],
  [8, 29, 34, -54, 0],
  [6, 27, 30, 51, -1],
  [4, 36, 24, 21, 1],
  [1, 30, 22, -21, 0],
  [7, 25, 28, 66, 1],
  [3, 23, 30, -66, -1],
]

const LINE_SPIKES: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [0.08, 0.8, 92, 0, 1],
  [0.22, 10, 35, 3, 2],
  [0.36, 2, 72, 4, -1],
  [0.5, 14, 28, 6, 2],
  [0.64, 1.2, 85, 2, -2],
  [0.78, 7, 45, 8, 1],
  [0.92, 0.6, 60, 1, -1],
]

const LINE_X_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.06],
  [0.1, 0.15],
  [0.2, 0.25],
  [0.3, 0.35],
  [0.4, 0.44],
  [0.5, 0.5],
  [0.6, 0.56],
  [0.7, 0.65],
  [0.8, 0.75],
  [0.9, 0.85],
  [1, 0.94],
]

const LINE_W_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.5],
  [0.1, 0.8],
  [0.2, 1.1],
  [0.3, 1.3],
  [0.4, 1.45],
  [0.5, 1.5],
  [0.6, 1.45],
  [0.7, 1.3],
  [0.8, 1.1],
  [0.9, 0.8],
  [1, 0.5],
]

const LINE_EDGE_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.125, 0],
  [0.325, 1],
  [0.675, 1],
  [0.875, 0],
  [1, 0],
]

const LINE_H_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.8],
  [0.25, 1.25],
  [0.55, 0.85],
  [0.8, 1.3],
  [1, 0.8],
]

const LINE_SPIKE1_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 0.8],
  [0.25, 1.3],
  [0.5, 0.9],
  [0.75, 1.4],
  [1, 0.8],
]

const LINE_SPIKE2_CURVE: ReadonlyArray<readonly [number, number]> = [
  [0, 1.2],
  [0.25, 0.7],
  [0.5, 1.4],
  [0.75, 0.8],
  [1, 1.2],
]

const FALLOFF_CORE: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0.45, 0.5],
  [1, 0],
]

const FALLOFF_WIDE: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0.35, 0.5],
  [1, 0],
]

const FALLOFF_HEAD: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0.2, 0.9],
  [0.5, 0.5],
  [1, 0],
]

const FALLOFF_GLOW: ReadonlyArray<readonly [number, number]> = [
  [0, 0.3],
  [0.25, 0.12],
  [0.55, 0.03],
  [0.8, 0],
]

const FALLOFF_SPARK: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0.3, 0.32],
  [0.65, 0],
]

const MOSAIC_SIZES = [0.28, 0.42, 0.56, 0.7, 0.84, 0.98]
const MOSAIC_EVENODD = [false, false, false, true, true, false, true]

const PULSE_OUTSIDE_CALM: DitherPresetValues = {
  strength: 1.6,
  offset: 3,
  gap: 4,
  type: "pulse",
  region: "outer",
  pixelSize: 1.22,
  fill: 0.4,
  whiten: 0.45,
  duration: 2.6,
  speed: 0.9,
  depth: 18,
  stroke: 1.05,
  wash: 1.35,
  edgeWidth: 0.75,
  falloff: 3.4,
  head: 1.05,
  headSize: 1.6,
  spread: 2,
  blobSoftness: 1.05,
  swing: 1.2,
  wander: 1.3,
  hide: 0.2,
  unequal: 1,
  ghostSize: 0.23,
  halo: 0.95,
  dust: 4,
  dustDrift: 22,
  dustAmount: 4,
  dustScatter: 1.4,
  dustRadial: 1,
  quake: 2.2,
  quakeEvery: 3.4,
  quakeSpeed: 38,
  quakeWidth: 9,
  hueRange: 4,
  brightness: 1.65,
  saturation: 1.1,
  pad: 33,
}

const PULSE_OUTSIDE_MOODS: DitherSizePreset["moods"] = {
  confused: {
    strength: 0.7,
    opacity: 0.73,
    magnet: 0.42,
    density: 0.7,
    speed: 0.63,
    head: 0.84,
    swing: 0.84,
    wander: 0.91,
    unequal: 0.85,
    halo: 0.807,
    dust: 3.2,
    dustAmount: 2.4,
    quake: 1.1,
  },
  frustrated: {
    strength: 1.12,
    opacity: 0.7,
    magnet: 0,
    density: 1.1,
    whiten: 0.18,
    speed: 0.405,
    head: 0.525,
    swing: 0.48,
    wander: 0.52,
    unequal: 0.6,
    halo: 0.57,
    dust: 2.4,
    dustDrift: 11,
    dustAmount: 1.4,
    brightness: 1.32,
    saturation: 0.6,
    quake: 0.6,
  },
}

export const DITHER_SIZE_PRESETS: Record<BorderBeamSize, DitherSizePreset> = {
  sm: {
    calm: {
      strength: 1.9,
      magnet: 0,
      type: "rotate",
      region: "inner",
      pixelSize: 1,
      fill: 0.53,
      duration: 1.4,
      speed: 0.55,
      depth: 16,
      stroke: 1.15,
      wash: 0.65,
      edgeWidth: 1.15,
      head: 0.55,
      lean: 0.59,
      arc: 0.46,
      unequal: 0.35,
      track: 2,
      halo: 1,
      dust: 0.6,
      doneFade: 0.35,
      brightness: 1.35,
      saturation: 1.95,
    },
    moods: {
      confused: {
        strength: 0.85,
        density: 0.7,
        speed: 0.385,
        head: 0.44,
        swing: 0.7,
        wander: 0.7,
        unequal: 0.561,
        halo: 0.85,
        dust: 0.88,
        dustAmount: 0.6,
      },
      frustrated: {
        strength: 0.7,
        density: 0.45,
        whiten: 0.4,
        head: 0.275,
        swing: 0.4,
        wander: 0.4,
        unequal: 0.396,
        halo: 0.6,
        dust: 0.66,
        dustAmount: 0.35,
        brightness: 1.08,
        saturation: 0.3,
      },
    },
  },
  md: {
    calm: {
      magnet: 0.6,
      type: "rotate",
      region: "inner",
      pixelSize: 0.7,
      whiten: 1.3,
      duration: 2.8,
      depth: 71,
      stroke: 1.15,
      wash: 0.35,
      edgeWidth: 1.8,
      lean: 0.51,
      arc: 0.58,
      unequal: 1,
      track: 1,
      ghost: "all",
      ghostAlpha: 0,
      halo: 0.8,
      dust: 1.45,
      doneFade: 0.35,
      brightness: 1.45,
    },
    moods: {
      confused: {},
      frustrated: {
        strength: 0.65,
        opacity: 0.9,
        speed: 0.8,
        levels: 5,
        edgeWidth: 0.4,
        saturation: 0.65,
      },
    },
  },
  line: {
    calm: {
      strength: 1.5,
      opacity: 0.86,
      magnetReach: 1.25,
      type: "line",
      region: "inner",
      pixelSize: 0.9,
      fill: 0.53,
      duration: 3.1,
      depth: 69,
      stroke: 0.9,
      wash: 0.65,
      edgeWidth: 1.3,
      arc: 0.46,
      headSize: 0.65,
      glowHeight: 0.3,
      rayHeight: 0.6,
      bloom: 1.05,
      halo: 1,
      dust: 0.85,
      dustSize: 0.7,
      brightness: 1.35,
    },
    moods: {
      confused: {
        strength: 1.275,
        magnet: 0.42,
        density: 0.7,
        speed: 0.7,
        head: 0.72,
        rayHeight: 0.51,
        bloom: 0.84,
        halo: 0.85,
        dust: 0.68,
        dustAmount: 0.6,
      },
      frustrated: {
        strength: 1.05,
        magnet: 0,
        density: 0.45,
        whiten: 0.4,
        speed: 0.45,
        head: 0.45,
        glowHeight: 0.255,
        rayHeight: 0.42,
        bloom: 0.525,
        halo: 0.6,
        dust: 0.51,
        dustAmount: 0.35,
        brightness: 1.08,
        saturation: 0.66,
      },
    },
  },
  "pulse-outside": {
    calm: PULSE_OUTSIDE_CALM,
    moods: PULSE_OUTSIDE_MOODS,
  },
  "pulse-inner": {
    calm: {
      ...PULSE_OUTSIDE_CALM,
      region: "inner",
      offset: 0,
      gap: 0,
      strength: 1,
      pixelSize: 1,
      fill: 0.5,
      depth: 20,
      falloff: 2.6,
      stroke: 0.9,
      wash: 0.8,
      dust: 2,
      dustDrift: -10,
      dustAmount: 2,
      dustRadial: 0,
      quake: 0,
    },
    moods: {
      confused: {
        ...PULSE_OUTSIDE_MOODS.confused,
        strength: 0.9,
        dust: 1.6,
        dustAmount: 1.2,
        quake: 0,
      },
      frustrated: {
        ...PULSE_OUTSIDE_MOODS.frustrated,
        strength: 0.8,
        density: 0.8,
        dust: 1.2,
        dustDrift: -6,
        dustAmount: 0.7,
        quake: 0,
      },
    },
  },
}

interface ResolvedDitherOptions {
  strength: number
  opacity: number
  offset: number
  gap: number
  magnet: number
  magnetReach: number
  type: "rotate" | "line" | "pulse"
  region: "inner" | "outer"
  palette: BorderBeamColorVariant
  theme: "dark" | "light"
  pixelSize: number
  style: BorderBeamDitherStyle
  shape: BorderBeamDitherShape
  fill: number
  density: number
  levels: number
  whiten: number
  duration: number
  speed: number
  depth: number
  stroke: number
  wash: number
  edgeWidth: number
  falloff: number
  head: number
  lean: number
  direction: "cw" | "ccw"
  beams: number
  arc: number
  headSize: number
  glowHeight: number
  rayHeight: number
  spread: number
  blobSoftness: number
  swing: number
  wander: number
  bloom: number
  hide: number
  unequal: number
  track: number
  ghost: "off" | "near" | "all"
  ghostAlpha: number
  ghostSize: number
  halo: number
  haloBlur: number
  haloSaturate: number
  dust: number
  dustDrift: number
  dustAmount: number
  dustScatter: number
  dustRadial: number
  quake: number
  quakePixels: number
  quakeShake: number
  quakeEvery: number
  quakeSpeed: number
  quakeWidth: number
  doneFade: number
  dustSize: number
  hueRange: number
  brightness: number
  saturation: number
  pad: number
  depthMax?: number
  edgeWidthMax?: number
  trackMax?: number
}

const DEFAULT_DITHER_OPTIONS: ResolvedDitherOptions = {
  strength: 1,
  opacity: 1,
  offset: 0,
  gap: 0,
  magnet: 0.7,
  magnetReach: 1,
  type: "rotate",
  region: "inner",
  palette: "colorful",
  theme: "dark",
  pixelSize: 0.8,
  style: "dither",
  shape: "square",
  fill: 0.77,
  density: 1,
  levels: 6,
  whiten: 1,
  duration: 1.96,
  speed: 1,
  depth: 28,
  stroke: 0.85,
  wash: 0.7,
  edgeWidth: 1.25,
  falloff: 1,
  head: 0.9,
  lean: 0,
  direction: "cw",
  beams: 1,
  arc: 1,
  headSize: 1,
  glowHeight: 1,
  rayHeight: 1,
  spread: 1.5,
  blobSoftness: 1,
  swing: 1,
  wander: 1,
  bloom: 1,
  hide: 1,
  unequal: 0,
  track: 0,
  ghost: "near",
  ghostAlpha: 0.16,
  ghostSize: 0.42,
  halo: 0.6,
  haloBlur: 1,
  haloSaturate: 1.3,
  dust: 0,
  dustDrift: 0,
  dustAmount: 1,
  dustScatter: 0.6,
  dustRadial: 0,
  quake: 0,
  quakePixels: 0,
  quakeShake: 0,
  quakeEvery: 3.2,
  quakeSpeed: 40,
  quakeWidth: 10,
  doneFade: 0.5,
  dustSize: 0.8,
  hueRange: 30,
  brightness: 1.3,
  saturation: 1.2,
  pad: 44,
}

const LAYOUT_KEYS: ReadonlyArray<keyof ResolvedDitherOptions> = [
  "region",
  "pad",
  "offset",
  "gap",
  "pixelSize",
  "palette",
  "lean",
  "theme",
  "depthMax",
  "edgeWidthMax",
  "trackMax",
]

const BOUNDS_KEYS: ReadonlyArray<"depth" | "edgeWidth" | "track"> = [
  "depth",
  "edgeWidth",
  "track",
]

const HALO_KEYS: ReadonlyArray<keyof ResolvedDitherOptions> = [
  "haloBlur",
  "haloSaturate",
]

function hash2d(x: number, y: number): number {
  let h = Math.imul(x, 668265261) ^ Math.imul(y, 374761393)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h ^= h >>> 13
  return (h >>> 0) / 4294967296
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function sampleCurve(
  curve: ReadonlyArray<readonly [number, number]>,
  x: number
): number {
  for (let i = 1; i < curve.length; i++) {
    if (x <= curve[i][0]) {
      const [x0, y0] = curve[i - 1]
      const [x1, y1] = curve[i]
      return y0 + ((y1 - y0) * (x - x0)) / Math.max(1e-6, x1 - x0)
    }
  }
  return 0
}

function sampleFalloff(
  curve: ReadonlyArray<readonly [number, number]>,
  x: number
): number {
  return x >= curve[curve.length - 1][0] ? 0 : sampleCurve(curve, x)
}

function skewWindow(lean: number): ReadonlyArray<readonly [number, number]> {
  if (lean <= 0) return ROTATE_WINDOW
  return ROTATE_WINDOW.map(([x, y]) => {
    if (x > 0 && x < 0.6) return [x + (0.6 - x) * 0.72 * lean, y] as const
    if (x > 0.8 && x < 1) return [0.8 + (x - 0.8) * (1 - 0.45 * lean), y] as const
    return [x, y] as const
  })
}

function hueMatrix(deg: number): number[] {
  const rad = (deg * Math.PI) / 180
  const c = Math.cos(rad)
  const s = Math.sin(rad)
  return [
    0.213 + c * 0.787 - s * 0.213,
    0.715 - c * 0.715 - s * 0.715,
    0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143,
    0.715 + c * 0.285 + s * 0.14,
    0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787,
    0.715 - c * 0.715 + s * 0.715,
    0.072 + c * 0.928 + s * 0.072,
  ]
}

function satMatrix(sat: number): number[] {
  return [
    0.213 + 0.787 * sat,
    0.715 - 0.715 * sat,
    0.072 - 0.072 * sat,
    0.213 - 0.213 * sat,
    0.715 + 0.285 * sat,
    0.072 - 0.072 * sat,
    0.213 - 0.213 * sat,
    0.715 - 0.715 * sat,
    0.072 + 0.928 * sat,
  ]
}

function mulMat3(a: number[], b: number[]): number[] {
  const out = new Array<number>(9)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r * 3 + c] =
        a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]
    }
  }
  return out
}

function drawMosaicGlyph(
  path: Path2D,
  kind: number,
  cx: number,
  cy: number,
  size: number
) {
  const half = size / 2
  switch (kind) {
    case 0:
      path.moveTo(cx + half, cy)
      path.arc(cx, cy, half, 0, TAU)
      break
    case 1:
      path.rect(cx - half, cy - half, size, size)
      break
    case 2: {
      const arm = size * 0.34
      path.rect(cx - half, cy - arm / 2, size, arm)
      path.rect(cx - arm / 2, cy - half, arm, (size - arm) / 2)
      path.rect(cx - arm / 2, cy + arm / 2, arm, (size - arm) / 2)
      break
    }
    case 3:
      path.moveTo(cx + half, cy)
      path.arc(cx, cy, half, 0, TAU)
      path.moveTo(cx + half * 0.62, cy)
      path.arc(cx, cy, half * 0.62, 0, TAU)
      path.moveTo(cx + half * 0.3, cy)
      path.arc(cx, cy, half * 0.3, 0, TAU)
      break
    case 4:
      path.rect(cx - half, cy - half, size, size)
      path.moveTo(cx, cy - half * 0.82)
      path.lineTo(cx + half * 0.82, cy)
      path.lineTo(cx, cy + half * 0.82)
      path.lineTo(cx - half * 0.82, cy)
      path.closePath()
      path.moveTo(cx, cy - half * 0.42)
      path.lineTo(cx + half * 0.42, cy)
      path.lineTo(cx, cy + half * 0.42)
      path.lineTo(cx - half * 0.42, cy)
      path.closePath()
      break
    case 5: {
      const bar = size / 5
      for (let i = 0; i < 3; i++) {
        path.rect(cx - half, cy - half + i * 2 * bar, size, bar)
      }
      break
    }
    default: {
      path.rect(cx - half, cy - half, size, size)
      const m = half * 0.6
      path.rect(cx - m, cy - m, m * 2, m * 2)
      const s = half * 0.28
      path.rect(cx - s, cy - s, s * 2, s * 2)
    }
  }
}

function pickGlyphKind(weights: Float32Array, gx: number, gy: number): number {
  let total = 0
  for (let i = 0; i < weights.length; i++) total += weights[i] * weights[i]
  if (!(total > 1e-9)) return 0
  let pick = hash2d(gx + 41, gy + 7) * total
  for (let i = 0; i < weights.length; i++) {
    pick -= weights[i] * weights[i]
    if (pick <= 0) return i % MOSAIC_GLYPH_COUNT
  }
  return (weights.length - 1) % MOSAIC_GLYPH_COUNT
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

interface HostElementWithDither extends HTMLElement {
  __beamDither?: DitherCanvasEngine
}

const activeEngines = new Set<DitherCanvasEngine>()
let rafId = 0
let lastTimestamp = 0

function tickEngines(now: number) {
  if (!activeEngines.size) {
    rafId = 0
    return
  }
  rafId = requestAnimationFrame(tickEngines)
  const dt = lastTimestamp ? Math.min(0.05, (now - lastTimestamp) / 1000) : 0
  lastTimestamp = now
  activeEngines.forEach((engine) => {
    if (!engine.visible) return
    if (engine.paused) {
      if (engine.dirty) {
        engine.dirty = false
        engine.frame(0)
      }
    } else {
      engine.frame(dt)
    }
  })
}

function ensureRafLoop() {
  if (!rafId) {
    lastTimestamp = 0
    rafId = requestAnimationFrame(tickEngines)
  }
}

const visibilityObserver =
  typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const engine = (entry.target as HostElementWithDither).__beamDither
            if (engine) engine.visible = entry.isIntersecting
          }
        },
        { rootMargin: "120px" }
      )
    : null

interface MagnetFrameState {
  px: number
  py: number
  steps: number
  h: number
  live: boolean
}

class DitherCanvasEngine {
  host: HostElementWithDither
  o: ResolvedDitherOptions
  visible = true
  t = Math.random() * 20
  fadeIn = 0
  done = false
  lightK = 1
  paused = false
  dirty = true
  layer: HTMLDivElement
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D | null
  haloCanvas: HTMLCanvasElement
  haloCtx: CanvasRenderingContext2D | null
  pointer: { x: number; y: number } | null = null
  caught = new Map<number, number>()
  cPull = new Float32Array(MAGNET_MAX_CAUGHT)
  cBx = new Float32Array(MAGNET_MAX_CAUGHT)
  cBy = new Float32Array(MAGNET_MAX_CAUGHT)
  mMoving = false
  onPointer: (ev: Event) => void
  ro: ResizeObserver
  opacityNow?: number
  lb?: { depth: number; edgeWidth: number; track: number }
  dpr = 1
  w = 0
  h = 0
  R = 0
  pad = 0
  lw = 0
  lh = 0
  cell = BASE_CELL
  cols = 0
  rows = 0
  x0 = 0
  y0 = 0
  off = 0
  vw = 0
  vh = 0
  sd = new Float32Array(0)
  ed = new Float32Array(0)
  nx = new Float32Array(0)
  ny = new Float32Array(0)
  ang = new Float32Array(0)
  base = new Float32Array(0)
  has = new Float32Array(0)
  hasIn = new Float32Array(0)
  hasE = new Float32Array(0)
  bump = new Float32Array(0)
  bumpB = new Float32Array(0)
  dIn = new Float32Array(0)
  gk = new Uint8Array(0)
  idx = new Int32Array(0)
  dust = new Float32Array(0)
  dustC = new Int32Array(0)
  mx = new Float32Array(0)
  my = new Float32Array(0)
  mvx = new Float32Array(0)
  mvy = new Float32Array(0)
  dustAny = false
  litM = new Int32Array(0)
  litX = new Float32Array(0)
  litY = new Float32Array(0)
  litN = 0
  window: ReadonlyArray<readonly [number, number]> = ROTATE_WINDOW
  mox = 0
  moy = 0
  cox = 0
  coy = 0
  qx = 0
  qy = 0
  qEnv = 0

  constructor(host: HTMLElement, options: Partial<ResolvedDitherOptions>) {
    this.host = host as HostElementWithDither
    this.o = { ...DEFAULT_DITHER_OPTIONS, ...options }
    if (getComputedStyle(host).position === "static") {
      host.style.position = "relative"
    }
    const layer = document.createElement("div")
    layer.setAttribute("data-beam-dither", "")
    layer.style.cssText = "position:absolute;pointer-events:none;"

    const haloCanvas = document.createElement("canvas")
    haloCanvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;"

    const mainCanvas = document.createElement("canvas")
    mainCanvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;"

    layer.append(haloCanvas, mainCanvas)
    host.append(layer)

    this.layer = layer
    this.canvas = mainCanvas
    this.ctx = mainCanvas.getContext("2d")
    this.haloCanvas = haloCanvas
    this.haloCtx = haloCanvas.getContext("2d")

    this.onPointer = (ev: Event) => {
      if (
        !(this.o.magnet > 0) ||
        ev.type === "pointerleave" ||
        ev.type === "blur"
      ) {
        this.pointer = null
        return
      }
      const pe = ev as PointerEvent
      const rect = this.layer.getBoundingClientRect()
      const px = pe.clientX - rect.left
      const py = pe.clientY - rect.top
      this.pointer =
        px >= 0 && py >= 0 && px <= rect.width && py <= rect.height
          ? { x: px, y: py }
          : null
    }

    window.addEventListener("pointermove", this.onPointer, { passive: true })
    window.addEventListener("pointerdown", this.onPointer, { passive: true })
    window.addEventListener("blur", this.onPointer)
    document.documentElement.addEventListener("pointerleave", this.onPointer, {
      passive: true,
    })

    this.ro = new ResizeObserver(() => this.layout())
    this.ro.observe(host)
    this.host.__beamDither = this
    visibilityObserver?.observe(host)
    this.layout()
  }

  set(patch: Partial<ResolvedDitherOptions>) {
    const prev = this.o
    this.o = { ...this.o, ...patch }
    this.dirty = true
    const next = this.o
    const bounds = this.lb
    const needsLayout =
      BOUNDS_KEYS.some(
        (key) =>
          prev[key] !== next[key] &&
          (!bounds ||
            next[key] > bounds[key] ||
            next[`${key}Max`] == null)
      ) || LAYOUT_KEYS.some((key) => prev[key] !== next[key])

    if (needsLayout) {
      this.layout()
    } else if (HALO_KEYS.some((key) => prev[key] !== next[key])) {
      this.styleHalo()
    }
  }

  styleHalo() {
    const o = this.o
    const blur = 7 * Math.sqrt(o.pixelSize) * o.haloBlur
    this.haloCanvas.style.filter = `blur(${blur.toFixed(1)}px) saturate(${o.haloSaturate})`
    this.haloCanvas.style.mixBlendMode =
      o.theme === "dark" ? "plus-lighter" : "normal"
  }

  destroy() {
    activeEngines.delete(this)
    if (!activeEngines.size && rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    window.removeEventListener("pointermove", this.onPointer)
    window.removeEventListener("pointerdown", this.onPointer)
    window.removeEventListener("blur", this.onPointer)
    document.documentElement.removeEventListener("pointerleave", this.onPointer)
    this.ro.disconnect()
    visibilityObserver?.unobserve(this.host)
    this.layer.remove()
    delete this.host.__beamDither
  }

  complete() {
    this.done = true
  }

  resume() {
    this.done = false
  }

  layout() {
    this.dirty = true
    const o = this.o
    const prevCols = this.cols
    const prevRows = this.rows
    const w = this.host.offsetWidth
    const h = this.host.offsetHeight
    if (!w || !h) return

    const cs = getComputedStyle(this.host)
    const radius = Math.min(
      parseFloat(cs.borderTopLeftRadius) || 0,
      w / 2,
      h / 2
    )
    const isOuter = o.region === "outer"
    const pad = isOuter ? o.pad + Math.max(0, o.offset || 0) : 0
    const lw = w + pad * 2
    const lh = h + pad * 2
    const bt = parseFloat(cs.borderTopWidth) || 0
    const br = parseFloat(cs.borderRightWidth) || 0
    const bb = parseFloat(cs.borderBottomWidth) || 0
    const bl = parseFloat(cs.borderLeftWidth) || 0

    Object.assign(this.layer.style, {
      zIndex: isOuter ? "-1" : "3",
      inset: `${-pad - bt}px ${-pad - br}px ${-pad - bb}px ${-pad - bl}px`,
      borderRadius: isOuter ? "0" : `${radius}px`,
      overflow: isOuter ? "visible" : "hidden",
    })

    const gap = Math.max(0, o.gap || 0)
    let maskValue = ""
    if (isOuter) {
      const innerR = Math.max(0, radius - 1 + gap)
      const x1 = pad - gap
      const y1 = pad - gap
      const x2 = pad + w + gap
      const y2 = pad + h + gap
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${lw}" height="${lh}"><path fill-rule="evenodd" d="M0 0H${lw}V${lh}H0Z M${x1 + innerR} ${y1}H${x2 - innerR}A${innerR} ${innerR} 0 0 1 ${x2} ${y1 + innerR}V${y2 - innerR}A${innerR} ${innerR} 0 0 1 ${x2 - innerR} ${y2}H${x1 + innerR}A${innerR} ${innerR} 0 0 1 ${x1} ${y2 - innerR}V${y1 + innerR}A${innerR} ${innerR} 0 0 1 ${x1 + innerR} ${y1}Z"/></svg>`
      maskValue = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0 / 100% 100% no-repeat`
    }

    this.haloCanvas.style.mask = maskValue
    this.haloCanvas.style.webkitMask = maskValue
    this.canvas.style.mask = maskValue
    this.canvas.style.webkitMask = maskValue
    this.styleHalo()

    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1)
    this.canvas.width = Math.round(lw * dpr)
    this.canvas.height = Math.round(lh * dpr)
    this.dpr = dpr

    this.haloCanvas.width = Math.max(1, Math.ceil(lw / HALO_DIVISOR))
    this.haloCanvas.height = Math.max(1, Math.ceil(lh / HALO_DIVISOR))

    const cell = BASE_CELL * o.pixelSize
    const cols = Math.ceil(lw / cell)
    const rows = Math.ceil(lh / cell)
    const x0 = (lw - cols * cell) / 2
    const y0 = (lh - rows * cell) / 2

    this.w = w
    this.h = h
    this.R = radius
    this.pad = pad
    this.lw = lw
    this.lh = lh
    this.cell = cell
    this.cols = cols
    this.rows = rows
    this.x0 = x0
    this.y0 = y0

    const maxEdgeWidth = Math.max(o.edgeWidth, o.edgeWidthMax ?? 0)
    const maxTrack = Math.max(o.track, o.trackMax ?? 0)
    const maxDepth = Math.max(o.depth, o.depthMax ?? 0)
    this.lb = { depth: maxDepth, edgeWidth: maxEdgeWidth, track: maxTrack }

    const trackReach =
      maxTrack > 0 ? Math.max(maxTrack, maxEdgeWidth + 0.75) * cell : 0
    const rotateReach =
      o.type === "rotate"
        ? cell *
          Math.max(0.2, maxEdgeWidth, trackReach ? maxTrack - 0.75 : 0) *
          ROTATE_EDGE_BOOST
        : 0
    const maxBand = Math.max(maxDepth, maxEdgeWidth * cell, trackReach, rotateReach) + cell * 2

    const activeIndices: number[] = []
    const hw = w / 2
    const hh = h / 2
    const off = Math.max(-(Math.min(w, h) / 2 - 1), o.offset || 0)
    const vw = w + off * 2
    const vh = h + off * 2
    const vR = Math.max(0, Math.min(radius + off, vw / 2, vh / 2))
    const vbx = vw / 2 - vR
    const vby = vh / 2 - vR
    const bx = hw - radius
    const by = hh - radius
    const gapEdge = gap + cell * 0.55

    this.off = off
    this.vw = vw
    this.vh = vh

    const totalCells = cols * rows
    this.sd = new Float32Array(totalCells)
    this.ed = new Float32Array(totalCells)
    this.nx = new Float32Array(totalCells)
    this.ny = new Float32Array(totalCells)
    this.ang = new Float32Array(totalCells)
    this.base = new Float32Array(totalCells * 3)
    this.has = new Float32Array(totalCells)
    this.hasIn = new Float32Array(totalCells)
    this.hasE = new Float32Array(totalCells)
    this.bump = new Float32Array(totalCells)
    this.bumpB = new Float32Array(totalCells)
    this.dIn = new Float32Array(totalCells)
    this.gk = new Uint8Array(totalCells)

    const blobWeights = new Float32Array(RING_BLOBS.length)
    const sx = Math.max(0.35, Math.min(4, vw / 350))
    const sy = Math.max(0.35, Math.min(4, vh / 140))
    let maxVert = 1
    let maxHoriz = 1
    for (const [, byNorm, rx, ry] of RING_BLOBS) {
      if (byNorm <= 0.05 || byNorm >= 0.95) {
        maxVert = Math.max(maxVert, ry * sy)
      } else {
        maxHoriz = Math.max(maxHoriz, rx * sx)
      }
    }

    const palette = BORDER_BEAM_PALETTES[o.palette] || BORDER_BEAM_PALETTES.colorful

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const idx = row * cols + col
        const px = x0 + (col + 0.5) * cell - pad
        const py = y0 + (row + 0.5) * cell - pad
        const dx = px - hw
        const dy = py - hh

        const qvx = Math.abs(dx) - vbx
        const qvy = Math.abs(dy) - vby
        const ovx = Math.max(qvx, 0)
        const ovy = Math.max(qvy, 0)
        const ovLen = Math.hypot(ovx, ovy)
        const sdVal = ovLen + Math.min(Math.max(qvx, qvy), 0) - vR
        this.sd[idx] = sdVal

        const qx = Math.abs(dx) - bx
        const qy = Math.abs(dy) - by
        const hostSd =
          Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
          Math.min(Math.max(qx, qy), 0) -
          radius

        this.ed[idx] = isOuter
          ? Math.max(0, hostSd - gapEdge)
          : gap > 0
            ? Math.max(0, -hostSd - gapEdge)
            : Math.abs(hostSd)

        if (ovLen > 0) {
          this.nx[idx] = (ovx / ovLen) * Math.sign(dx)
          this.ny[idx] = (ovy / ovLen) * Math.sign(dy)
        } else if (qvx > qvy) {
          this.nx[idx] = Math.sign(dx)
        } else {
          this.ny[idx] = Math.sign(dy)
        }

        this.ang[idx] = (Math.atan2(dx, -dy) / TAU + 1) % 1

        const depthIn = isOuter ? sdVal : -sdVal
        const inBand = isOuter
          ? sdVal < maxBand && hostSd > gapEdge && hostSd < pad - cell
          : -sdVal < maxBand && (gap > 0 ? hostSd < -gapEdge : hostSd < cell * 0.4)
        if (!inBand) continue

        activeIndices.push(idx)
        this.dIn[idx] = depthIn

        let rSum = 0
        let gSum = 0
        let bSum = 0
        let wSum = 0
        let invHas = 1
        let invHasIn = 1
        let invHasE = 1
        let maxBump = 0
        let maxBumpB = 0

        const edgeX = px + off - this.nx[idx] * hostSd
        const edgeY = py + off - this.ny[idx] * hostSd

        for (let bi = 0; bi < RING_BLOBS.length; bi++) {
          const [bxNorm, byNorm, rx, ry] = RING_BLOBS[bi]
          const ldx = px + off - bxNorm * vw
          const ldy = py + off - byNorm * vh
          const nx2 = ldx / (rx * sx * 1.4)
          const ny2 = ldy / (ry * sy * 1.4)
          const weight = Math.exp(-2.2 * (nx2 * nx2 + ny2 * ny2))
          blobWeights[bi] = weight
          rSum += palette[bi][0] * weight
          gSum += palette[bi][1] * weight
          bSum += palette[bi][2] * weight
          wSum += weight

          invHas *= 1 - clamp01(1 - Math.hypot(ldx / rx, ldy / ry))
          invHasIn *= 1 - clamp01(1 - Math.hypot(ldx / (rx * 0.9), ldy / (ry * 0.9)))

          const edx = (edgeX - bxNorm * vw) / (rx * sx)
          const edy = (edgeY - byNorm * vh) / (ry * sy)
          invHasE *= 1 - clamp01(1 - Math.hypot(edx, edy))

          const isHorizontal = byNorm <= 0.05 || byNorm >= 0.95
          const eWeight = Math.exp(-3.2 * (edx * edx + edy * edy))
          const bumpVal =
            eWeight * (isHorizontal ? (ry * sy) / maxVert : (rx * sx) / maxHoriz)
          if (bumpVal > maxBump) maxBump = bumpVal
          if (eWeight > maxBumpB) maxBumpB = eWeight
        }

        wSum = Math.max(1e-6, wSum)
        this.base[idx * 3] = rSum / wSum / 255
        this.base[idx * 3 + 1] = gSum / wSum / 255
        this.base[idx * 3 + 2] = bSum / wSum / 255
        this.has[idx] = 1 - invHas
        this.hasIn[idx] = 1 - invHasIn
        this.hasE[idx] = 1 - invHasE
        this.bump[idx] = maxBump
        this.bumpB[idx] = maxBumpB
        this.gk[idx] = pickGlyphKind(blobWeights, col, row)
      }
    }

    this.idx = Int32Array.from(activeIndices)
    if (
      this.dust.length !== totalCells ||
      prevCols !== cols ||
      prevRows !== rows
    ) {
      this.dust = new Float32Array(totalCells)
      this.dustC = new Int32Array(totalCells)
      this.mx = new Float32Array(totalCells)
      this.my = new Float32Array(totalCells)
      this.mvx = new Float32Array(totalCells)
      this.mvy = new Float32Array(totalCells)
      this.dustAny = false
    }
    this.litM = new Int32Array(totalCells)
    this.litX = new Float32Array(totalCells)
    this.litY = new Float32Array(totalCells)
    this.litN = 0
    this.mMoving = false
    this.window = skewWindow(o.lean)
    this.frame(0)
  }

  frame(dt: number) {
    const o = this.o
    const ctx = this.ctx
    const idxArr = this.idx
    if (!ctx || !idxArr.length) return

    const reducedMotion = prefersReducedMotion()
    this.t += (reducedMotion ? 0 : dt) * o.speed
    this.fadeIn = Math.min(1, this.fadeIn + (dt > 0 ? dt / 0.6 : 0.05))

    const fadeTau = Math.max(0.01, (o.doneFade ?? 0.5) / 3.3)
    const targetLight = this.done ? 0 : 1
    this.lightK +=
      (targetLight - this.lightK) *
      (1 - Math.exp(-dt / (this.done ? fadeTau : 0.22)))
    if (Math.abs(this.lightK - targetLight) < 0.002) this.lightK = targetLight

    if (this.opacityNow !== o.opacity) {
      this.opacityNow = o.opacity
      this.canvas.style.opacity = String(clamp01(o.opacity))
    }

    const t = this.t
    const isDark = o.theme === "dark"
    const isOuter = o.region === "outer"
    const isPulse = o.type === "pulse"
    const isLine = o.type === "line"

    let hueDeg = 0
    if (o.hueRange) {
      const range = isLine ? Math.min(o.hueRange, 13) : o.hueRange
      hueDeg = isPulse
        ? PULSE_HUE_AMP * Math.sin((TAU * t) / o.hueRange)
        : -range + 2 * range * ((1 - Math.cos((TAU * t) / 12)) / 2)
    }

    const colorMat = mulMat3(
      satMatrix(o.saturation * (isDark ? 1 : 1.15)),
      hueMatrix(hueDeg)
    ).map((v) => v * o.brightness * (isDark ? 1 : 0.82))

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, this.lw, this.lh)

    if (this.dustAny && dt > 0) {
      const decay = o.dust > 0 ? Math.exp(-(dt * o.speed) / o.dust) : 0
      let anyLeft = false
      for (let i = 0; i < this.dust.length; i++) {
        if (this.dust[i] <= 0) continue
        this.dust[i] *= decay
        if (this.dust[i] < 0.02) this.dust[i] = 0
        else anyLeft = true
      }
      this.dustAny = anyLeft
    }

    const phase = (t / o.duration) % 1
    let lineX = 0
    let lineW = 1
    let lineGlowH = 1
    let lineRayH = 1
    let lineEdge = 0
    let lineSpike1 = 1
    let lineSpike2 = 1

    if (isLine) {
      const normX = sampleCurve(LINE_X_CURVE, phase)
      lineX = (o.direction === "ccw" ? 1 - normX : normX) * this.vw
      lineW = sampleCurve(LINE_W_CURVE, phase) * Math.max(0.1, o.arc)
      lineEdge = sampleCurve(LINE_EDGE_CURVE, phase)
      const hMod = sampleCurve(
        LINE_H_CURVE,
        ((t / (o.duration * 1.3)) % 1 + 1) % 1
      )
      lineGlowH = hMod * Math.max(0.1, o.glowHeight)
      lineRayH = hMod * Math.max(0.1, o.rayHeight)
      lineSpike1 = sampleCurve(
        LINE_SPIKE1_CURVE,
        ((t / (o.duration * 1.33)) % 1 + 1) % 1
      )
      lineSpike2 = sampleCurve(
        LINE_SPIKE2_CURVE,
        ((t / (o.duration * 1.7)) % 1 + 1) % 1
      )
    }

    const pulseState = isPulse ? this.breath(t) : null
    const palette = BORDER_BEAM_PALETTES[o.palette] || BORDER_BEAM_PALETTES.colorful
    const envFade =
      this.fadeIn * this.fadeIn * (3 - 2 * this.fadeIn) * this.lightK

    const cell = this.cell
    const cols = this.cols
    const dotSize = Math.max(1, cell * o.fill)
    const ghostDotSize = dotSize * o.ghostSize
    const dustDotSize = Math.max(0.8, dotSize * o.dustSize)
    const isRound = o.shape === "round"
    const levels = Math.max(2, Math.round(o.levels))
    const maxLevel = levels - 1
    const edgeBand =
      cell * Math.max(0.2, o.edgeWidth, o.track > 0 ? o.track - 0.75 : 0)
    const trackLimit =
      o.track > 0 ? Math.max(o.track, o.edgeWidth + 0.75) * cell : 0
    const rotateLimit =
      o.type === "rotate"
        ? cell *
          Math.max(0.2, o.edgeWidth, trackLimit ? o.track - 0.75 : 0) *
          ROTATE_EDGE_BOOST
        : 0
    const hardLimit = trackLimit ? Math.max(trackLimit, rotateLimit) : Infinity

    const falloff = Math.max(0.1, o.falloff)
    const beamCount = Math.max(1, Math.round(o.beams))
    const dirSign = o.direction === "ccw" ? -1 : 1
    const arcScale = Math.max(0.1, o.arc)
    const headScale = Math.max(0.1, o.headSize)
    const blobDecay = 2.3 / Math.max(0.2, o.blobSoftness)
    const blobCutoff = 1.6 * Math.sqrt(Math.max(0.2, o.blobSoftness))
    const blobCutoffSq = blobCutoff * blobCutoff
    const hasPulseHead = isPulse && o.head > 0
    const pulseHeadA = ((t / (o.duration * 3.1)) % 1 + 1) % 1
    const pulseHeadB = ((0.42 - t / (o.duration * 4.7)) % 1 + 1) % 1
    const pulseHeadSigma = 0.075 * headScale
    const pulseHeadInvVar = 1 / (2 * pulseHeadSigma * pulseHeadSigma)
    const pulseHeadAmpA = 0.8 + 0.2 * Math.sin(t * 1.3)
    const pulseHeadAmpB = 0.5 + 0.2 * Math.sin(t * 0.9 + 2)

    const litPaths = new Map<number, Path2D>()
    const ghostPaths = new Map<number, Path2D>()
    const isHalftone = o.style === "halftone"
    const isMosaic = o.style === "mosaic"
    const glyphAcc = new Float32Array(9)
    const levelCube = levels * levels * levels
    const rgb: [number, number, number] = [0, 0, 0]

    const unequal = clamp01(o.unequal)
    const unequalCut = unequal * 0.8 * (isPulse ? 0.6 + 0.4 * clamp01(o.hide) : 1)
    const dustAmt = Math.max(0.2, o.dustAmount)
    const dustThresh = Math.max(0.08, DUST_MIN_LUM / dustAmt)
    const dustBoost = 0.75 + 0.25 * dustAmt

    const magnet = this.magnetBegin(dt, cell, this.x0, this.y0, cols, isOuter)
    const quakeAmp = reducedMotion ? 0 : Math.max(0, o.quake || 0)
    let quakePos = 0
    let quakeDecay = 0
    let quakeW = 1
    let shakeX = 0
    let shakeY = 0
    const centerX = this.pad + this.w / 2
    const centerY = this.pad + this.h / 2

    if (quakeAmp > 0) {
      const period = Math.max(0.5, o.quakeEvery)
      const qTime = ((t % period) + period) % period
      quakeW = Math.max(2, o.quakeWidth)
      quakePos = (isOuter ? -quakeW : -o.depth - quakeW) + Math.max(5, o.quakeSpeed) * qTime
      quakeDecay = Math.exp(-qTime / (period * 0.55))
      const shake = Math.max(0, o.quakeShake || 0) * Math.exp(-qTime / 0.22)
      shakeX = shake * Math.sin(qTime * 71)
      shakeY = shake * Math.sin(qTime * 53 + 1.3)
    }

    let anyMagnetMoving = false
    this.litN = 0

    for (let i = 0; i < idxArr.length; i++) {
      const cellIdx = idxArr[i]
      if (this.dIn[cellIdx] > hardLimit) continue

      const pastTrack = trackLimit > 0 && this.dIn[cellIdx] > trackLimit
      if (isMosaic) glyphAcc.fill(0)

      const col = cellIdx % cols
      const row = (cellIdx / cols) | 0
      const cx = this.x0 + (col + 0.5) * cell
      const cy = this.y0 + (row + 0.5) * cell
      let drawX = cx
      let drawY = cy

      this.cox = 0
      this.coy = 0
      if (magnet.live && this.magnetCell(magnet, cellIdx, col, row)) {
        drawX += this.mox
        drawY += this.moy
        this.cox = this.mox
        this.coy = this.moy
        anyMagnetMoving = true
      }

      const sdVal = this.sd[cellIdx]
      const depthVal = isOuter ? sdVal : -sdVal
      let quakeBoost = 0
      this.qx = 0
      this.qy = 0
      this.qEnv = 0

      if (quakeAmp > 0) {
        const qNorm = (sdVal - quakePos) / quakeW
        quakeBoost = Math.abs(qNorm) < 3 ? Math.exp(-qNorm * qNorm) * quakeDecay : 0
        let rx = cx - centerX
        let ry = cy - centerY
        const rLen = Math.hypot(rx, ry) || 1
        rx /= rLen
        ry /= rLen
        const qDisp = quakeAmp * quakeBoost * Math.sin(qNorm * 2.4)
        this.qx = rx * qDisp + shakeX
        this.qy = ry * qDisp + shakeY
        this.qEnv = quakeBoost
        const qPix = clamp01(o.quakePixels || 0)
        drawX += rx * qDisp * qPix + shakeX
        drawY += ry * qDisp * qPix + shakeY
        quakeBoost *= qPix
      }

      let unequalMod = 1
      let localDepth = o.depth
      if (unequal > 0) {
        const aRad = this.ang[cellIdx] * TAU
        unequalMod =
          0.5 + 0.5 * Math.sin(aRad * 3 + t * 0.9) * Math.sin(aRad * 2 - t * 0.55 + 1.7)
        localDepth = o.depth * (1 - 0.5 * unequal + unequal * unequalMod)
      }

      const edgeK = clamp01(1 - this.ed[cellIdx] / edgeBand)
      const depthNorm = clamp01(1 - depthVal / localDepth)
      const depthPow = falloff === 1 ? depthNorm : Math.pow(depthNorm, falloff)
      const washProfile = depthPow * depthPow * (isOuter ? 1 : depthPow * 0.6 + 0.4)

      let lum = 0
      let headLum = 0
      let dustGate = 1

      if (isLine) {
        const lx = cx - this.pad + this.off
        const ly = cy - this.pad + this.off
        const dlx = lx - lineX
        const dly = ly - this.vh
        const coreMask = sampleFalloff(
          FALLOFF_CORE,
          Math.hypot(dlx / (78 * lineW), dly / (60 * lineGlowH))
        )
        const wideMask = sampleFalloff(
          FALLOFF_WIDE,
          Math.hypot(dlx / (84 * lineW), dly / (110 * lineGlowH))
        )
        const rayMask = sampleFalloff(
          FALLOFF_WIDE,
          Math.hypot(dlx / (84 * lineW), dly / (110 * lineRayH))
        )
        if (
          coreMask <= 0.001 &&
          wideMask <= 0.001 &&
          rayMask <= 0.001 &&
          o.ghost !== "all"
        ) {
          this.dustOnly(cellIdx, col, row, cx, cy, dustDotSize, o.dustDrift)
          continue
        }

        let invBlob = 1
        let cr = 0
        let cg = 0
        let cb = 0
        let cw = 0
        for (let bi = 0; bi < LINE_BLOBS.length; bi++) {
          const [ci, bw, bh, ox, oy] = LINE_BLOBS[bi]
          const dist = Math.hypot((dlx - ox) / (bw * lineW), (dly - oy) / (bh * lineGlowH))
          if (dist >= 1) continue
          const w = 1 - dist
          invBlob *= 1 - w
          if (isMosaic) glyphAcc[ci] += w
          cr += palette[ci][0] * w
          cg += palette[ci][1] * w
          cb += palette[ci][2] * w
          cw += w
        }
        const blobSum = 1 - invBlob

        let spikeSum = 0
        if (rayMask > 0.001) {
          for (let si = 0; si < LINE_SPIKES.length; si++) {
            const [sxNorm, swBase, shBase, ci, mode] = LINE_SPIKES[si]
            const sMod =
              mode === 1
                ? lineSpike1
                : mode === 2
                  ? lineSpike2
                  : mode === -1
                    ? 2 - lineSpike1
                    : 2 - lineSpike2
            const sw = Math.max(cell * 0.6, swBase * sMod)
            const dist = Math.hypot((lx - sxNorm * this.vw) / sw, (dly + 3) / (shBase * lineRayH))
            if (dist >= 0.9) continue
            const w = 1 - dist / 0.9
            spikeSum = 1 - (1 - spikeSum) * (1 - w)
            if (isMosaic) glyphAcc[ci] += w
            cr += palette[ci][0] * w
            cg += palette[ci][1] * w
            cb += palette[ci][2] * w
            cw += w
          }
        }

        const headA = sampleFalloff(
          FALLOFF_HEAD,
          Math.hypot(dlx / (21 * lineSpike1 * headScale), (dly - 1) / (15 * lineSpike2 * headScale))
        )
        const headB =
          sampleFalloff(
            FALLOFF_SPARK,
            Math.hypot(dlx / (24 * lineW * headScale), (dly - 2) / (28 * lineGlowH * headScale))
          ) * 0.38
        const softGlow = sampleFalloff(
          FALLOFF_GLOW,
          Math.hypot(dlx / (42 * lineW), dly / (40 * lineGlowH))
        )
        headLum = Math.max(headA, headB) * o.head * lineEdge
        lum =
          lineEdge *
            (coreMask * blobSum * (o.stroke * 1.2 * edgeK + o.wash * washProfile) +
              rayMask * o.bloom * 0.8 * spikeSum +
              wideMask * softGlow) +
          headLum * Math.max(edgeK, 0.6)

        if (cw > 0) {
          rgb[0] = cr / cw / 255
          rgb[1] = cg / cw / 255
          rgb[2] = cb / cw / 255
        } else {
          rgb[0] = this.base[cellIdx * 3]
          rgb[1] = this.base[cellIdx * 3 + 1]
          rgb[2] = this.base[cellIdx * 3 + 2]
        }
      } else if (isPulse && pulseState) {
        let px = cx - this.pad + this.off
        let py = cy - this.pad + this.off
        if (isOuter ? sdVal < 0 : sdVal > 0) {
          px -= this.nx[cellIdx] * sdVal
          py -= this.ny[cellIdx] * sdVal
        }
        let invLayer = 1
        let cr = 0
        let cg = 0
        let cb = 0
        let cw = 0
        const layers = pulseState.layers
        for (let li = 0; li < layers.length; li += 7) {
          const rx = layers[li + 2]
          const ry = layers[li + 3]
          const nx2 = (px - layers[li]) / rx
          if (nx2 > blobCutoff || nx2 < -blobCutoff) continue
          const ny2 = (py - layers[li + 1]) / ry
          if (ny2 > blobCutoff || ny2 < -blobCutoff) continue
          const d2 = nx2 * nx2 + ny2 * ny2
          if (d2 >= blobCutoffSq) continue
          const w = Math.exp(-blobDecay * d2) * layers[li + 4]
          invLayer *= 1 - w
          const ci = layers[li + 5]
          if (isMosaic) glyphAcc[ci] += w
          cr += palette[ci][0] * w
          cg += palette[ci][1] * w
          cb += palette[ci][2] * w
          cw += w
        }
        let pulseField = 1 - invLayer
        pulseField *= isOuter
          ? Math.pow(clamp01(1 - Math.max(0, sdVal) / localDepth), 1.25 * falloff)
          : Math.pow(depthPow, 1.3)
        lum = Math.max(pulseField * o.wash, edgeK * pulseField * o.stroke * 1.6)

        if (hasPulseHead && pulseField > 0.02) {
          let da = Math.abs(this.ang[cellIdx] - pulseHeadA)
          let db = Math.abs(this.ang[cellIdx] - pulseHeadB)
          da = Math.min(da, 1 - da)
          db = Math.min(db, 1 - db)
          headLum =
            (Math.exp(-pulseHeadInvVar * da * da) * pulseHeadAmpA +
              Math.exp(-pulseHeadInvVar * db * db) * pulseHeadAmpB) *
            o.head *
            Math.min(1, pulseField * 1.8)
          lum += headLum * Math.max(edgeK, 0.7) * 0.8
        }

        const mixAmt = cw > 0 ? 0.35 * Math.min(1, cw * 2) : 0
        const invC = mixAmt / Math.max(1e-6, cw) / 255
        rgb[0] = this.base[cellIdx * 3] * (1 - mixAmt) + cr * invC
        rgb[1] = this.base[cellIdx * 3 + 1] * (1 - mixAmt) + cg * invC
        rgb[2] = this.base[cellIdx * 3 + 2] * (1 - mixAmt) + cb * invC
      } else {
        const aNorm = ((dirSign * this.ang[cellIdx] * beamCount - phase) % 1 + 1) % 1
        const winU = arcScale === 1 ? aNorm : 0.66 + (aNorm - 0.66) / arcScale
        const headU = headScale === 1 ? aNorm : 0.66 + (aNorm - 0.66) / headScale
        const winK = winU < 0 || winU > 1 ? 0 : sampleCurve(this.window, winU)
        headLum =
          headU < 0 || headU > 1 ? 0 : sampleCurve(ROTATE_HEAD, headU) * o.head
        if (winK <= 0.001 && headLum <= 0.001 && o.ghost !== "all") {
          this.dustOnly(cellIdx, col, row, cx, cy, dustDotSize, o.dustDrift)
          continue
        }
        const bumpB = this.bumpB[cellIdx]
        const localEdge = Math.max(
          cell * 0.9,
          edgeBand * (0.05 + (ROTATE_EDGE_BOOST - 0.05) * this.bump[cellIdx])
        )
        const eNorm = clamp01(1 - this.ed[cellIdx] / localEdge)
        const eSmooth = eNorm * eNorm * (3 - 2 * eNorm)
        const edgeWeight = 0.12 * this.hasE[cellIdx] + bumpB * bumpB * 1.9
        const bumpDepth = localDepth * (0.15 + 0.85 * this.bump[cellIdx])
        const dNorm = clamp01(1 - depthVal / bumpDepth)
        const dPow = falloff === 1 ? dNorm : Math.pow(dNorm, falloff)
        const dWash = dPow * dPow * (isOuter ? 1 : dPow * 0.6 + 0.4)
        const washWeight = 0.12 * this.hasIn[cellIdx] + bumpB * 1.9
        lum =
          winK * (o.stroke * eSmooth * edgeWeight + o.wash * dWash * washWeight) +
          headLum * Math.max(edgeK, dWash * 0.85)
        rgb[0] = this.base[cellIdx * 3]
        rgb[1] = this.base[cellIdx * 3 + 1]
        rgb[2] = this.base[cellIdx * 3 + 2]
        dustGate = clamp01((winU - 0.5) / 0.2)
      }

      if (unequal > 0) {
        lum *= 1 - unequalCut * (1 - unequalMod) * (1 - unequalMod)
        lum = Math.min(1, Math.pow(lum, 1 + 0.6 * unequal) * (1 + 0.5 * unequal))
      }

      lum = clamp01(lum * envFade * o.strength * (1 + 0.35 * quakeBoost))
      const gammaLum = lum <= 0.004 ? 0 : Math.min(1, Math.pow(lum, 0.65) * 1.15)
      const bayer = BAYER_4X4[(row & 3) * 4 + (col & 3)]
      const denseLum = gammaLum * o.density

      const isLit = isMosaic
        ? gammaLum >= MOSAIC_MIN_LUM
        : isHalftone
          ? denseLum > 0.05
          : denseLum >= bayer * 0.92 + 0.03
      const emitDust = o.dust > 0 && gammaLum >= dustThresh && dustGate > 0

      let isGhost = false
      if (!isLit) {
        const drewDust = this.dustDraw(
          cellIdx,
          col,
          row,
          cx,
          cy,
          dustDotSize,
          o.dustDrift,
          gammaLum
        )
        isGhost =
          !isMosaic &&
          !drewDust &&
          !pastTrack &&
          !(o.ghost === "off" || (o.ghost === "near" && gammaLum < 0.06))
        if (!isGhost && !emitDust) continue
      }

      const r0 = rgb[0]
      const g0 = rgb[1]
      const b0 = rgb[2]
      const cr = clamp01(colorMat[0] * r0 + colorMat[1] * g0 + colorMat[2] * b0)
      const cg = clamp01(colorMat[3] * r0 + colorMat[4] * g0 + colorMat[5] * b0)
      const cb = clamp01(colorMat[6] * r0 + colorMat[7] * g0 + colorMat[8] * b0)

      const whitenAmt = Math.min(
        1.6,
        o.whiten *
          Math.max(
            Math.max(0, gammaLum - 0.7) / 0.3,
            Math.min(1, headLum * 1.1) * edgeK * 0.9,
            headLum * 0.55
          )
      )
      const quantize = isDark
        ? (v: number) =>
            Math.min(maxLevel, Math.floor((v + (1 - v) * whitenAmt * 0.6) * maxLevel + bayer))
        : (v: number) =>
            Math.min(maxLevel, Math.floor(v * (1 - whitenAmt * 0.45) * maxLevel + bayer))

      const qr = quantize(cr)
      const qg = quantize(cg)
      const qb = quantize(cb)
      const glyphKind = isMosaic
        ? isPulse || isLine
          ? pickGlyphKind(glyphAcc, col, row)
          : this.gk[cellIdx]
        : 0
      const bucketKey = (qr * levels + qg) * levels + qb + glyphKind * levelCube

      if (isLit || isGhost) {
        const map = isLit ? litPaths : ghostPaths
        let path = map.get(bucketKey)
        if (!path) {
          path = new Path2D()
          map.set(bucketKey, path)
        }
        const sz = isLit
          ? isMosaic
            ? MOSAIC_SIZES[
                Math.min(
                  5,
                  Math.floor(((denseLum - MOSAIC_MIN_LUM) / (1 - MOSAIC_MIN_LUM)) * 6.6)
                )
              ] *
              cell *
              Math.min(1.25, o.fill / 0.77)
            : isHalftone
              ? dotSize * Math.min(1.15, 0.25 + Math.sqrt(Math.min(1, denseLum)) * 0.95)
              : dotSize
          : ghostDotSize

        if (isMosaic && isLit) {
          drawMosaicGlyph(path, glyphKind, drawX, drawY, sz)
        } else if (isRound) {
          path.moveTo(drawX + sz / 2, drawY)
          path.arc(drawX, drawY, sz / 2, 0, TAU)
        } else {
          path.rect(drawX - sz / 2, drawY - sz / 2, sz, sz)
        }
        if (isLit) this.pushLit(cellIdx, cx, cy)
      }

      if (emitDust) {
        const nextDust = Math.min(1, gammaLum * dustGate * dustBoost)
        if (nextDust > this.dust[cellIdx]) {
          this.dust[cellIdx] = nextDust
          this.dustC[cellIdx] =
            (Math.round((qr / maxLevel) * 255) << 16) |
            (Math.round((qg / maxLevel) * 255) << 8) |
            Math.round((qb / maxLevel) * 255)
          this.dustAny = true
        }
      }
    }

    this.mMoving = anyMagnetMoving

    const keyToRgb = (key: number) => {
      const kb = key % levels
      const kg = Math.floor(key / levels) % levels
      const kr = Math.floor(key / (levels * levels)) % levels
      const toByte = (v: number) => Math.round((v / maxLevel) * 255)
      return `rgb(${toByte(kr)},${toByte(kg)},${toByte(kb)})`
    }

    ctx.globalAlpha = Math.min(
      1,
      (isDark ? o.ghostAlpha : o.ghostAlpha * 0.8) * (o.ghost === "all" ? 1.25 : 1)
    )
    ghostPaths.forEach((path, key) => {
      ctx.fillStyle = keyToRgb(key)
      ctx.fill(path)
    })

    ctx.globalAlpha = 1
    litPaths.forEach((path, key) => {
      ctx.fillStyle = keyToRgb(key)
      ctx.fill(
        path,
        isMosaic && MOSAIC_EVENODD[Math.floor(key / levelCube)]
          ? "evenodd"
          : "nonzero"
      )
    })

    const haloCtx = this.haloCtx
    if (haloCtx) {
      const hw = this.haloCanvas.width
      const hh = this.haloCanvas.height
      haloCtx.clearRect(0, 0, hw, hh)
      this.haloCanvas.style.opacity = String(
        Math.min(1, o.halo) *
          Math.min(1, o.strength) *
          clamp01(o.opacity) *
          (isDark ? 1 : 0.55) *
          this.lightK
      )
      if (o.halo > 0) {
        haloCtx.imageSmoothingEnabled = true
        haloCtx.imageSmoothingQuality = "high"
        haloCtx.drawImage(this.canvas, 0, 0, hw, hh)
        if (o.halo > 1) {
          haloCtx.globalAlpha = o.halo - 1
          haloCtx.globalCompositeOperation = "lighter"
          haloCtx.drawImage(this.canvas, 0, 0, hw, hh)
          haloCtx.globalCompositeOperation = "source-over"
          haloCtx.globalAlpha = 1
        }
      }
    }
  }

  magnetBegin(
    dt: number,
    cell: number,
    _x0: number,
    _y0: number,
    _cols: number,
    isOuter: boolean
  ): MagnetFrameState {
    const o = this.o
    const strength = prefersReducedMotion() ? 0 : clamp01(o.magnet)
    const caught = this.caught
    caught.clear()
    let px = NaN
    let py = NaN

    if (strength > 0 && this.pointer) {
      px = this.pointer.x
      py = this.pointer.y
      if (isOuter) {
        const hw = this.w / 2
        const hh = this.h / 2
        const cx = this.pad + hw
        const cy = this.pad + hh
        const dx = px - cx
        const dy = py - cy
        const margin = Math.max(0, o.gap || 0) + cell
        if (Math.abs(dx) < hw + margin && Math.abs(dy) < hh + margin) {
          if (hw + margin - Math.abs(dx) < hh + margin - Math.abs(dy)) {
            px = cx + (dx < 0 ? -1 : 1) * (hw + margin)
          } else {
            py = cy + (dy < 0 ? -1 : 1) * (hh + margin)
          }
        }
      }

      const reach =
        MAGNET_RADIUS * Math.max(0.1, o.magnetReach) * (0.55 + 0.45 * strength)
      const cap = Math.max(1, Math.round(MAGNET_MAX_CAUGHT * strength))
      const nearest: Array<[number, number]> = []

      for (let i = 0; i < this.litN; i++) {
        const dist = Math.hypot(px - this.litX[i], py - this.litY[i])
        if (dist > reach) continue
        if (nearest.length < cap) {
          nearest.push([dist, i])
          nearest.sort((a, b) => a[0] - b[0])
        } else if (dist < nearest[cap - 1][0]) {
          nearest[cap - 1] = [dist, i]
          nearest.sort((a, b) => a[0] - b[0])
        }
      }

      for (let i = 0; i < nearest.length; i++) {
        const [dist, litIdx] = nearest[i]
        const norm = dist / reach
        caught.set(this.litM[litIdx], i)
        this.cPull[i] = (1 - norm * norm) * (1 - (0.35 * i) / Math.max(1, nearest.length))
        this.cBx[i] = this.litX[litIdx]
        this.cBy[i] = this.litY[litIdx]
      }
    }

    const clampedDt = Math.min(0.05, dt)
    const steps = clampedDt > 0 ? Math.max(1, Math.ceil(clampedDt / (1 / 120))) : 0
    return {
      px,
      py,
      steps,
      h: steps ? clampedDt / steps : 0,
      live: caught.size > 0 || this.mMoving,
    }
  }

  pushLit(cellIdx: number, x: number, y: number) {
    const n = this.litN++
    this.litM[n] = cellIdx
    this.litX[n] = x
    this.litY[n] = y
  }

  magnetCell(
    state: MagnetFrameState,
    cellIdx: number,
    col: number,
    row: number
  ): boolean {
    let x = this.mx[cellIdx]
    let y = this.my[cellIdx]
    let vx = this.mvx[cellIdx]
    let vy = this.mvy[cellIdx]
    const slot = this.caught.get(cellIdx)
    const pull = slot === undefined ? 0 : this.cPull[slot]
    if (pull <= 0.001 && x === 0 && y === 0 && vx === 0 && vy === 0) return false

    if (state.steps) {
      const tx =
        pull > 0 && slot !== undefined
          ? (state.px - this.cBx[slot]) * MAGNET_PULL * pull
          : 0
      const ty =
        pull > 0 && slot !== undefined
          ? (state.py - this.cBy[slot]) * MAGNET_PULL * pull
          : 0
      const mass = 0.8 + 0.4 * hash2d(col, row)
      const k = MAGNET_STIFFNESS / mass
      const damp = MAGNET_DAMPING / mass
      const h = state.h
      for (let i = 0; i < state.steps; i++) {
        vx += ((tx - x) * k - vx * damp) * h
        vy += ((ty - y) * k - vy * damp) * h
        x += vx * h
        y += vy * h
      }
      if (
        pull <= 0.001 &&
        Math.abs(x) + Math.abs(y) < 0.02 &&
        Math.abs(vx) + Math.abs(vy) < 0.05
      ) {
        x = y = vx = vy = 0
      }
      this.mx[cellIdx] = x
      this.my[cellIdx] = y
      this.mvx[cellIdx] = vx
      this.mvy[cellIdx] = vy
    }

    this.mox = x
    this.moy = y
    return x !== 0 || y !== 0 || pull > 0.001
  }

  breath(t: number): { layers: number[] } {
    const o = this.o
    const isDark = o.theme === "dark"
    const scaleT = o.duration / 2.3
    const unequal = clamp01(o.unequal)
    const swing = Math.min(0.9, (isDark ? 0.28 : 0.36) * (1 + 0.7 * unequal) * o.swing)
    const drift = (isDark ? 14 : 19) * (1 + 0.5 * unequal) * o.wander
    const hideBase = isDark ? 0.46 : 0.3
    const hideAmt = clamp01(o.hide)
    const opDepth = (hideBase + (0.92 - hideBase) * unequal) * hideAmt
    const ghAmp = isDark ? 0.16 : 0.58
    const bs = (isDark ? 2.3 : 3.7) * scaleT
    const ss = (isDark ? 6.4 : 4.6) * scaleT
    const ghs = (isDark ? 2.4 : 3.8) * scaleT

    const osc = (period: number, delay = 0) =>
      (1 - Math.cos((TAU * (t - delay)) / period)) / 2
    const lerpOsc = (a: number, b: number, period: number, delay = 0) =>
      a + (b - a) * osc(period, delay)

    const bw = [
      0,
      lerpOsc(1 - swing, 1 + swing * 1.1, ss * 0.9),
      lerpOsc(1 + swing, 1 - swing * 0.85, ss * 1.1),
      lerpOsc(1 - swing * 0.6, 1 + swing * 1.15, ss * 0.98),
    ]
    const bh = [
      0,
      lerpOsc(1 + swing * 0.9, 1 - swing * 0.85, ss * 1.26),
      lerpOsc(1 - swing * 0.8, 1 + swing * 1.05, ss * 0.81),
      lerpOsc(1 + swing * 0.75, 1 - swing, ss * 1.4),
    ]
    const bx = [
      0,
      lerpOsc(-drift, drift * 0.9, bs * 1.6),
      lerpOsc(drift * 0.8, -drift * 0.9, bs * 1.88),
      lerpOsc(-drift * 0.6, drift, bs * 1.45),
    ]
    const by = [
      0,
      lerpOsc(drift * 0.55, -drift * 0.7, bs * 1.6),
      lerpOsc(-drift, drift * 0.65, bs * 1.88),
      lerpOsc(-drift * 0.85, drift * 0.45, bs * 1.45),
    ]

    const minScale = 1 - 0.9 * hideAmt
    for (let i = 1; i < 4; i++) {
      bw[i] = Math.max(minScale, bw[i])
      bh[i] = Math.max(minScale, bh[i])
    }

    const gh = lerpOsc(1 - ghAmp, 1 + ghAmp, ghs)
    const quadOp = [
      lerpOsc(1 - opDepth, 1, bs),
      lerpOsc(1 - opDepth, 1, bs * 1.32, bs * 0.28),
      lerpOsc(1 - opDepth, 1, bs * 0.84, bs * 0.55),
      lerpOsc(1 - opDepth, 1, bs * 1.58, bs * 0.83),
    ]

    const vw = this.vw
    const vh = this.vh
    const sx = Math.max(0.35, Math.min(4, vw / 350)) * o.spread
    const sy = Math.max(0.35, Math.min(4, vh / 140)) * o.spread
    const layers: number[] = []
    let counter = 0
    const isOuter = o.region === "outer"
    const axisLock = 0.3 + 0.7 * hideAmt

    const pushLayer = (
      ci: number,
      region: number,
      quad: number,
      rw: number,
      rh: number,
      xn: number,
      yn: number,
      alpha: number
    ) => {
      let mod = 1
      if (unequal > 0) {
        const g1 = (counter * 0.618034) % 1
        const g2 = (counter * 0.381966 + 0.27) % 1
        mod =
          (1 - unequal * 0.92 * hideAmt * osc(bs * (1.2 + 1.1 * g1), bs * 3 * g2)) *
          (1 + 0.35 * unequal * hideAmt)
      }
      counter++
      const isEdgeSide = xn > 0.05 && xn < 0.95
      const mx = isOuter && !isEdgeSide ? axisLock : 1
      const my = isOuter && isEdgeSide ? axisLock : 1
      layers.push(
        xn * vw + bx[region] * mx,
        yn * vh + by[region] * my,
        Math.max(1, rw * bw[region] * sx),
        Math.max(1, rh * bh[region] * gh * sy),
        alpha * quadOp[quad] * mod,
        ci,
        0
      )
    }

    if (isOuter) {
      for (const [ci, region, quad, rw, rh, xn, yn] of OUTER_PULSE_CORE) {
        pushLayer(ci, region, quad, rw, rh, xn, yn, 0.95)
      }
      for (const [ci, region, quad, rw, rh, xn, yn] of OUTER_PULSE_BLOOM) {
        pushLayer(ci, region, quad, rw, rh, xn, yn, 0.45 * (1 - 0.6 * unequal) * o.bloom)
      }
    } else {
      RING_BLOBS.forEach(([xn, yn], idx) => {
        const [region, quad] = INNER_PULSE_REGIONS[idx]
        pushLayer(
          idx,
          region,
          quad,
          INNER_PULSE_RADII[idx][0],
          INNER_PULSE_RADII[idx][1],
          xn,
          yn,
          0.9
        )
      })
    }

    return { layers }
  }

  dustOnly(
    cellIdx: number,
    col: number,
    row: number,
    cx: number,
    cy: number,
    size: number,
    drift: number
  ) {
    if (this.dust[cellIdx] > 0) {
      this.dustDraw(cellIdx, col, row, cx, cy, size, drift, 0)
    }
  }

  dustDraw(
    cellIdx: number,
    col: number,
    row: number,
    cx: number,
    cy: number,
    size: number,
    drift: number,
    currentLum: number
  ): boolean {
    const val = this.dust[cellIdx]
    if (!(val > 0) || currentLum > val * 0.75) return false
    const amt = Math.max(0.2, this.o.dustAmount)
    const thresh = (0.22 + 0.78 * hash2d(col + 17, row + 31)) / (0.6 + 0.4 * amt)
    if (val < thresh) return false

    const alpha =
      Math.min(1, Math.min(1, (val - thresh) * 5) * Math.min(1, 0.85 + 0.07 * amt)) *
      (1 + 0.5 * (this.qEnv || 0))
    const packed = this.dustC[cellIdx]
    let x = cx
    let y = cy

    if (drift) {
      const cell = this.cell
      const dist = drift * (1 - val) * (0.6 + 0.8 * hash2d(col + 5, row + 9))
      const scatter = this.o.dustScatter
      const radial = clamp01(this.o.dustRadial || 0)
      let dx = this.nx[cellIdx]
      let dy = this.ny[cellIdx]
      if (radial > 0) {
        const rx = cx - this.pad - this.w / 2
        const ry = cy - this.pad - this.h / 2
        const rLen = Math.hypot(rx, ry) || 1
        dx = dx * (1 - radial) + (rx / rLen) * radial
        dy = dy * (1 - radial) + (ry / rLen) * radial
        const dLen = Math.hypot(dx, dy) || 1
        dx /= dLen
        dy /= dLen
      }
      const ox = dx * dist + (hash2d(col, row + 3) - 0.5) * Math.abs(dist) * scatter
      const oy = dy * dist + (hash2d(col + 3, row) - 0.5) * Math.abs(dist) * scatter
      x += Math.round(ox / cell) * cell
      y += Math.round(oy / cell) * cell

      const isOuter = this.o.region === "outer"
      const lx = x - this.pad - this.w / 2
      const ly = y - this.pad - this.h / 2
      const r = this.R
      const qx = Math.abs(lx) - (this.w / 2 - r)
      const qy = Math.abs(ly) - (this.h / 2 - r)
      const sd =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
        Math.min(Math.max(qx, qy), 0) -
        r
      const gap = Math.max(0, this.o.gap || 0)
      if (isOuter ? sd < size * 0.6 + gap : sd > -gap) return false
    }

    this.pushLit(cellIdx, x, y)
    x += (this.cox || 0) + (this.qx || 0)
    y += (this.coy || 0) + (this.qy || 0)

    const ctx = this.ctx
    if (!ctx) return false
    ctx.fillStyle = `rgba(${(packed >> 16) & 255},${(packed >> 8) & 255},${packed & 255},${alpha.toFixed(3)})`
    if (this.o.shape === "round") {
      ctx.beginPath()
      ctx.arc(x, y, size / 2, 0, TAU)
      ctx.fill()
    } else {
      ctx.fillRect(x - size / 2, y - size / 2, size, size)
    }
    return true
  }
}

function resolveMoodPresets(input: DitherConfigInput) {
  const preset = DITHER_SIZE_PRESETS[input.size] ?? DITHER_SIZE_PRESETS.md
  const applyOverrides = (base: ResolvedDitherOptions): ResolvedDitherOptions => {
    const out: ResolvedDitherOptions = {
      ...base,
      theme: input.theme,
      palette: input.colorVariant,
      opacity:
        (typeof base.opacity === "number" ? base.opacity : 1) *
        clamp01(input.strength),
    }
    if (input.duration != null) out.duration = input.duration
    if (input.ditherStyle != null) out.style = input.ditherStyle
    if (input.ditherShape != null) out.shape = input.ditherShape
    if (input.brightness != null) out.brightness = input.brightness
    if (input.saturation != null) out.saturation = input.saturation
    if (input.hueRange != null) out.hueRange = input.hueRange
    return out
  }

  const calmBase: ResolvedDitherOptions = {
    ...DEFAULT_DITHER_OPTIONS,
    ...preset.calm,
  }
  return {
    calm: applyOverrides(calmBase),
    confused: applyOverrides({ ...calmBase, ...preset.moods.confused }),
    frustrated: applyOverrides({ ...calmBase, ...preset.moods.frustrated }),
  }
}

function blendMoodPresets(
  sets: ReturnType<typeof resolveMoodPresets>,
  mood: MoodWeights
): ResolvedDitherOptions {
  let c = mood.confused
  let f = mood.frustrated
  const total = c + f
  if (total > 1) {
    c /= total
    f /= total
  }
  const { calm, confused, frustrated } = sets
  const out = { ...calm } as Record<string, unknown>
  const keys = Object.keys(calm) as Array<keyof ResolvedDitherOptions>
  for (const key of keys) {
    const vCalm = calm[key]
    const vConf = confused[key] ?? vCalm
    const vFrust = frustrated[key] ?? vCalm
    if (
      typeof vCalm === "number" &&
      typeof vConf === "number" &&
      typeof vFrust === "number" &&
      !LAYOUT_KEYS.includes(key)
    ) {
      out[key] = vCalm + (vConf - vCalm) * c + (vFrust - vCalm) * f
    } else {
      out[key] = f >= 0.5 ? vFrust : c >= 0.5 ? vConf : vCalm
    }
  }
  for (const key of BOUNDS_KEYS) {
    out[`${key}Max`] = Math.max(
      Number(calm[key]) || 0,
      Number(confused[key]) || 0,
      Number(frustrated[key]) || 0
    )
  }
  return out as unknown as ResolvedDitherOptions
}

export function normalizeMoodWeights(mood?: BorderBeamMood): MoodWeights {
  const name = mood && typeof mood === "object" ? mood.mood : mood
  const reaction =
    mood && typeof mood === "object" && typeof mood.reaction === "number"
      ? mood.reaction
      : 1
  const clamped = clamp01(reaction)
  if (name === "frustrated") return { confused: 0, frustrated: clamped }
  if (name === "confused") return { confused: clamped, frustrated: 0 }
  return { confused: 0, frustrated: 0 }
}

export function createDitherEngine(
  host: HTMLElement,
  initial: DitherConfigInput,
  initialMood: MoodWeights = { confused: 0, frustrated: 0 }
): DitherController {
  let config = initial
  let sets = resolveMoodPresets(config)
  const currentMood: MoodWeights = { ...initialMood }
  let targetMood: MoodWeights = { ...initialMood }
  let activeOptions = blendMoodPresets(sets, currentMood)

  const engine = new DitherCanvasEngine(host, activeOptions)
  activeEngines.add(engine)
  ensureRafLoop()

  let moodRaf = 0
  let moodLast = 0
  let done = Boolean(config.done)
  if (done) engine.complete()

  const syncOptions = () => {
    const next = blendMoodPresets(sets, currentMood)
    const patch: Partial<ResolvedDitherOptions> = {}
    let changed = false
    for (const key of Object.keys(next) as Array<keyof ResolvedDitherOptions>) {
      if (next[key] !== activeOptions[key]) {
        ;(patch as Record<string, unknown>)[key] = next[key]
        changed = true
      }
    }
    activeOptions = next
    if (changed) engine.set(patch)
  }

  const stepMood = (now: number) => {
    moodRaf = 0
    const dt = moodLast ? Math.min(0.1, (now - moodLast) / 1000) : 1 / 60
    moodLast = now
    const k = 1 - Math.exp(-dt / MOOD_SMOOTH_TAU)
    let pending = false
    for (const key of ["confused", "frustrated"] as const) {
      const diff = targetMood[key] - currentMood[key]
      if (Math.abs(diff) > 0.002) {
        currentMood[key] += diff * k
        pending = true
      } else {
        currentMood[key] = targetMood[key]
      }
    }
    syncOptions()
    if (pending) {
      moodRaf = requestAnimationFrame(stepMood)
    } else {
      moodLast = 0
    }
  }

  return {
    update(next) {
      config = next
      sets = resolveMoodPresets(config)
      syncOptions()
      if (Boolean(next.done) !== done) {
        done = Boolean(next.done)
        if (done) engine.complete()
        else engine.resume()
      }
    },
    setMood(next) {
      targetMood = { ...next }
      if (!moodRaf) moodRaf = requestAnimationFrame(stepMood)
    },
    destroy() {
      if (moodRaf) cancelAnimationFrame(moodRaf)
      moodRaf = 0
      engine.destroy()
    },
  }
}
