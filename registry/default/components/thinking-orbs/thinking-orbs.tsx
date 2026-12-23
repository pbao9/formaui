"use client"

import * as React from "react"
import { cn } from "cn"

export type ThinkingOrbState =
  | "working"
  | "searching"
  | "solving"
  | "listening"
  | "connecting"
  | "weaving"
  | "composing"
  | "breathing"
  | "shaping"

export type ThinkingOrbTheme = "auto" | "dark" | "light"

type OrbMode =
  | "orbits"
  | "globe"
  | "rubik"
  | "wave"
  | "web"
  | "braid"
  | "ribbon"
  | "ring"
  | "morph"

interface OrbDot {
  x: number
  y: number
  z: number
  r: number
  white: number
  a?: number
}

interface OrbLine {
  x1: number
  y1: number
  x2: number
  y2: number
  white: number
  a?: number
  w: number
}

interface OrbFrame {
  dots: OrbDot[]
  lines: OrbLine[]
}

interface OrbOpts {
  latRings?: number
  lonDensity?: number
  rBase?: number
  rDepth?: number
  rBoost?: number
  rActive?: number
  rDot?: number
  inkFar?: number
  inkSpan?: number
  rsPow?: number
  rMin?: number
  orbitN?: number
  ghostN?: number
  ghostR?: number
  ghostA?: number
  particles?: number
  partR?: number
  partRDepth?: number
  moveCount?: number
  rings?: number
  nodeN?: number
  thr?: number
  signals?: number
  nodeR?: number
  nodeRDepth?: number
  lineW?: number
  strandN?: number
  turns?: number
  lanes?: number
  segs?: number
  faceOn?: number
  iconD?: number
  scanMul?: number
  dimBase?: number
  spin?: number
  bandMul?: number
  wobMul?: number
  spread?: number
  shape?: number
}

export interface ThinkingOrbProps
  extends Omit<React.CanvasHTMLAttributes<HTMLCanvasElement>, "color"> {
  state?: ThinkingOrbState
  size?: number
  theme?: ThinkingOrbTheme
  speed?: number
  paused?: boolean
  color?: string
  dots?: number
  dotSize?: number
}

const STATE_LABELS: Record<ThinkingOrbState, string> = {
  working: "Working…",
  searching: "Searching…",
  solving: "Solving…",
  listening: "Listening…",
  connecting: "Connecting…",
  weaving: "Weaving…",
  composing: "Composing…",
  breathing: "Thinking…",
  shaping: "Shaping…",
}

const STATE_TO_MODE: Record<ThinkingOrbState, OrbMode> = {
  working: "orbits",
  searching: "globe",
  solving: "rubik",
  listening: "wave",
  connecting: "web",
  weaving: "braid",
  composing: "ribbon",
  breathing: "ring",
  shaping: "morph",
}

const BASE_OPTS: Record<OrbMode, OrbOpts> = {
  globe: {
    latRings: 17,
    lonDensity: 44,
    rBase: 0.6,
    rDepth: 1.7,
    rBoost: 1,
    inkFar: 0.62,
    inkSpan: 0.54,
    rsPow: 0.6,
    rMin: 0.3,
  },
  orbits: {
    orbitN: 12,
    ghostN: 40,
    ghostR: 0.9,
    ghostA: 0.5,
    particles: 3,
    partR: 1.2,
    partRDepth: 1.6,
    rsPow: 0.6,
    rMin: 0.3,
  },
  rubik: {
    latRings: 15,
    lonDensity: 40,
    moveCount: 14,
    rBase: 0.6,
    rDepth: 1.7,
    rActive: 0.3,
    inkFar: 0.62,
    inkSpan: 0.54,
    rsPow: 0.6,
    rMin: 0.3,
  },
  wave: {
    rings: 15,
    lonDensity: 40,
    rBase: 0.6,
    rDepth: 1.7,
    rsPow: 0.6,
    rMin: 0.3,
  },
  web: {
    nodeN: 30,
    thr: 0.72,
    signals: 5,
    nodeR: 1.4,
    nodeRDepth: 1.8,
    lineW: 0.8,
    rsPow: 0.6,
    rMin: 0.3,
  },
  braid: {
    strandN: 52,
    turns: 3,
    ghostN: 150,
    rBase: 1.2,
    rDepth: 1.8,
    rsPow: 0.6,
    rMin: 0.3,
  },
  ribbon: {
    lanes: 5,
    segs: 88,
    ghostN: 150,
    rBase: 1.1,
    rDepth: 1.7,
    rsPow: 0.6,
    rMin: 0.3,
  },
  ring: {
    lanes: 5,
    segs: 88,
    ghostN: 0,
    faceOn: 1,
    rBase: 1.1,
    rDepth: 1.7,
    rsPow: 0.6,
    rMin: 0.3,
  },
  morph: {
    rDot: 0.021,
    iconD: 1,
    rMin: 0.25,
  },
}

interface SizeCalibration {
  speed: number
  count: number
  size: number
  extra?: Partial<OrbOpts>
}

const SIZE_CALIBRATIONS: Record<OrbMode, Record<64 | 32 | 20, SizeCalibration>> = {
  orbits: {
    64: { speed: 1.885, count: 1, size: 1 },
    32: { speed: 2.9072, count: 0.4251, size: 1.6849 },
    20: { speed: 3.9, count: 0.238, size: 2.4 },
  },
  globe: {
    64: { speed: 2.015, count: 0.42, size: 1.15, extra: { scanMul: 4.08, dimBase: 0.45 } },
    32: { speed: 2.3803, count: 0.1839, size: 1.4769, extra: { scanMul: 4.2301, dimBase: 0.45 } },
    20: { speed: 2.665, count: 0.105, size: 1.75, extra: { scanMul: 4.335, dimBase: 0.45 } },
  },
  rubik: {
    64: { speed: 1.82, count: 0.35, size: 1.05 },
    32: { speed: 1.8964, count: 0.1537, size: 1.4951 },
    20: { speed: 1.95, count: 0.088, size: 1.9 },
  },
  wave: {
    64: { speed: 4.388, count: 0.341, size: 1 },
    32: { speed: 4.1512, count: 0.169, size: 1.3232 },
    20: { speed: 3.998, count: 0.105, size: 1.6 },
  },
  web: {
    64: { speed: 3.315, count: 1.35, size: 0.95 },
    32: { speed: 5.0104, count: 0.4942, size: 1.2571 },
    20: { speed: 6.63, count: 0.25, size: 1.52 },
  },
  braid: {
    64: { speed: 1.625, count: 0.5, size: 1 },
    32: { speed: 2.2234, count: 0.2056, size: 1.2011 },
    20: { speed: 2.75, count: 0.1125, size: 1.36 },
  },
  ribbon: {
    64: { speed: 2.34, count: 0.25, size: 0.85, extra: { spin: 0, bandMul: 3.9, wobMul: 1 } },
    32: { speed: 2.7776, count: 0.0969, size: 0.9766, extra: { spin: 0, bandMul: 4.49, wobMul: 1 } },
    20: { speed: 3.12, count: 0.051, size: 1.073, extra: { spin: 0, bandMul: 4.94, wobMul: 1 } },
  },
  ring: {
    64: { speed: 3.24, count: 0.25, size: 0.956, extra: { spin: 0, bandMul: 3.627, wobMul: 0.368 } },
    32: { speed: 3.5517, count: 0.0678, size: 1.31, extra: { spin: 0, bandMul: 3.8265, wobMul: 0.4751 } },
    20: { speed: 3.78, count: 0.028, size: 1.622, extra: { spin: 0, bandMul: 3.968, wobMul: 0.565 } },
  },
  morph: {
    64: { speed: 2.405, count: 0.702, size: 0.395, extra: { spread: 1.45 } },
    32: { speed: 2.2057, count: 0.5937, size: 0.6916, extra: { spread: 1.45 } },
    20: { speed: 2.08, count: 0.53, size: 1.011, extra: { spread: 1.45 } },
  },
}

const COUNT_PAIRS: ReadonlyArray<readonly [keyof OrbOpts, keyof OrbOpts]> = [
  ["latRings", "lonDensity"],
  ["rings", "lonDensity"],
  ["lanes", "segs"],
]
const COUNT_SINGLES: ReadonlyArray<keyof OrbOpts> = [
  "orbitN",
  "ghostN",
  "nodeN",
  "strandN",
  "signals",
]
const RADIUS_KEYS: ReadonlyArray<keyof OrbOpts> = [
  "rBase",
  "rDepth",
  "rActive",
  "rDot",
  "ghostR",
  "partR",
  "partRDepth",
  "nodeR",
  "nodeRDepth",
]

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function fract(x: number): number {
  return x - Math.floor(x)
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return s - Math.floor(s)
}

function vnoise2(x: number, y: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  let fx = x - ix
  let fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

function fibSphere(i: number, n: number): [number, number, number] {
  const ga = Math.PI * (3 - Math.sqrt(5))
  const y = 1 - (2 * (i + 0.5)) / n
  const r = Math.sqrt(1 - y * y)
  const theta = i * ga
  return [r * Math.cos(theta), y, r * Math.sin(theta)]
}

function angleDiff(a: number, b: number): number {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b))
}

function makeProjector(
  yaw: number,
  pitch: number,
  cx: number,
  cy: number,
  scale: number
) {
  const sp = Math.sin(pitch)
  const cp = Math.cos(pitch)
  const sy = Math.sin(yaw)
  const cyaw = Math.cos(yaw)
  return (x: number, y: number, z: number): [number, number, number] => {
    const rx = x * cyaw + z * sy
    const rz = -x * sy + z * cyaw
    const ry = y * cp - rz * sp
    const nz = y * sp + rz * cp
    return [cx + rx * scale, cy - ry * scale, nz]
  }
}

function scaleCount(opts: OrbOpts, factor: number): OrbOpts {
  const next: OrbOpts = { ...opts }
  const seen = new Set<keyof OrbOpts>()
  const sq = Math.sqrt(factor)
  for (const [a, b] of COUNT_PAIRS) {
    const va = next[a]
    const vb = next[b]
    if (va != null && vb != null && !seen.has(a) && !seen.has(b)) {
      next[a] = Math.max(2, Math.round(va * sq))
      next[b] = Math.max(2, Math.round(vb * sq))
      seen.add(a)
      seen.add(b)
    }
  }
  for (const k of COUNT_SINGLES) {
    const v = next[k]
    if (v != null && v !== 0 && !seen.has(k)) {
      next[k] = Math.max(1, Math.round(v * factor))
    }
  }
  if (next.iconD != null) {
    next.iconD = Math.max(0.02, next.iconD * factor)
  }
  return next
}

function scaleRadius(opts: OrbOpts, factor: number): OrbOpts {
  const next: OrbOpts = { ...opts }
  for (const k of RADIUS_KEYS) {
    const v = next[k]
    if (v != null) next[k] = v * factor
  }
  return next
}

function finalizeFrame(dots: OrbDot[], lines: OrbLine[], rMin = 0.3): OrbFrame {
  const visibleDots: OrbDot[] = []
  for (const d of dots) {
    if ((d.a ?? 1) < 0.02) continue
    visibleDots.push({ ...d, r: Math.max(rMin, d.r) })
  }
  visibleDots.sort((a, b) => a.z - b.z)
  return {
    dots: visibleDots,
    lines: lines.filter((l) => (l.a ?? 1) >= 0.02),
  }
}

function radiusScale(size: number, pow: number): number {
  return (size / 300) ** pow
}

function renderBraid(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.76
  const proj = makeProjector(t * 0.4, 0.3, cx, cy, 1)
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const dots: OrbDot[] = []
  const ghostN = o.ghostN ?? 150

  for (let i = 0; i < ghostN; i++) {
    const p = fibSphere(i, ghostN)
    const [x, y, z] = proj(p[0] * R, p[1] * R, p[2] * R)
    const d = (z / R + 1) / 2
    dots.push({ x, y, z, r: 0.8 * rs, white: 0.78, a: 0.1 + 0.22 * d })
  }

  const strandN = o.strandN ?? 52
  const turns = o.turns ?? 3
  for (let s = 0; s < 3; s++) {
    const phase = (s / 3) * Math.PI * 2
    for (let i = 0; i < strandN; i++) {
      const yNorm = (fract(i / strandN + t * 0.045) * 2 - 1) * 0.96
      const rad = Math.sqrt(Math.max(0, 1 - yNorm * yNorm))
      const edgeFade = Math.min(1, (1 - Math.abs(yNorm)) / 0.1)
      const angle = yNorm * Math.PI * turns + phase
      const ripple = 1 + 0.075 * Math.sin(yNorm * Math.PI * turns * 2 + phase * 2 + t * 0.8)
      const rRing = rad * R * ripple
      const [x, y, z] = proj(Math.cos(angle) * rRing, yNorm * R * ripple, Math.sin(angle) * rRing)
      const d = (z / R + 1) / 2
      dots.push({
        x,
        y,
        z,
        r: ((o.rBase ?? 1.2) + (o.rDepth ?? 1.8) * d) * rs,
        white: 0.55 - 0.45 * d,
        a: edgeFade * (0.45 + 0.55 * d),
      })
    }
  }
  return finalizeFrame(dots, [], o.rMin)
}

function renderGlobe(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.82
  const proj = makeProjector(t * 0.5, 0.4 + 0.06 * Math.sin(t * 0.35), cx, cy, R)
  const scanAngle = t * (0.5 + 1.2 * (o.scanMul ?? 1))
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const dimBase = o.dimBase ?? 1
  const dots: OrbDot[] = []
  const latRings = o.latRings ?? 17
  const lonDensity = o.lonDensity ?? 44

  for (let i = 0; i <= latRings; i++) {
    const lat = -Math.PI / 2 + (i / latRings) * Math.PI
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    const count = Math.max(1, Math.round(Math.abs(cl) * lonDensity))
    for (let j = 0; j < count; j++) {
      const lon = (j / count) * Math.PI * 2
      const [x, y, z] = proj(cl * Math.cos(lon), sl, cl * Math.sin(lon))
      const d = (z + 1) / 2
      const diff = angleDiff(lon + t * 0.5, scanAngle)
      const scan = Math.exp(-(diff * diff) / 0.18) * Math.max(0, z)
      dots.push({
        x,
        y,
        z,
        r: ((o.rBase ?? 0.6) + (o.rDepth ?? 1.7) * d + (o.rBoost ?? 1) * scan) * rs,
        white: (o.inkFar ?? 0.62) - (o.inkSpan ?? 0.54) * d,
        a: dimBase + (1 - dimBase) * Math.min(1, scan),
      })
    }
  }
  return finalizeFrame(dots, [], o.rMin)
}

function renderRubik(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.82
  const proj = makeProjector(t * 0.55, 0.35 + 0.1 * Math.sin(t * 0.9), cx, cy, R)
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const moveCount = o.moveCount ?? 14

  const moves: Array<{ axis: number; lo: number; hi: number; ang: number }> = []
  for (let i = 0; i < moveCount; i++) {
    const axis = Math.min(2, Math.floor(hash2(i, 2.3) * 3))
    const lo = -1 + 0.5 * Math.min(3, Math.floor(hash2(i, 5.9) * 4))
    const dir = hash2(i, 7.7) < 0.5 ? 1 : -1
    moves.push({ axis, lo, hi: lo + 0.5, ang: (dir * Math.PI) / 2 })
  }

  const stepDur = 0.42
  const holdDur = 1.2
  const totalDur = 2 * moveCount * stepDur + holdDur
  const phase = t % totalDur
  const amount = new Array<number>(moveCount).fill(0)
  let activeIdx = -1

  if (phase < 2 * moveCount * stepDur) {
    const idx = Math.floor(phase / stepDur)
    const frac = (phase - idx * stepDur) / stepDur
    const eased = 1 - (1 - Math.min(1, frac / 0.7)) ** 3
    if (idx < moveCount) {
      for (let i = 0; i < idx; i++) amount[i] = 1
      amount[idx] = eased
      activeIdx = idx
    } else {
      const rev = 2 * moveCount - 1 - idx
      for (let i = 0; i < rev; i++) amount[i] = 1
      amount[rev] = 1 - eased
      activeIdx = rev
    }
  }

  const dots: OrbDot[] = []
  const latRings = o.latRings ?? 15
  const lonDensity = o.lonDensity ?? 40

  for (let i = 0; i <= latRings; i++) {
    const lat = -Math.PI / 2 + (i / latRings) * Math.PI
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    const count = Math.max(1, Math.round(Math.abs(cl) * lonDensity))
    for (let j = 0; j < count; j++) {
      const lon = (j / count) * Math.PI * 2
      let px = cl * Math.cos(lon)
      let py = sl
      let pz = cl * Math.sin(lon)
      let isMoving = false

      for (let m = 0; m < moves.length; m++) {
        if (amount[m] <= 0) continue
        const mv = moves[m]
        const coord = mv.axis === 0 ? px : mv.axis === 1 ? py : pz
        if (coord < mv.lo || coord >= mv.hi) continue
        if (m === activeIdx) isMoving = true
        const ang = mv.ang * amount[m]
        const ca = Math.cos(ang)
        const sa = Math.sin(ang)
        if (mv.axis === 0) {
          const ny = py * ca - pz * sa
          pz = py * sa + pz * ca
          py = ny
        } else if (mv.axis === 1) {
          const nx = px * ca + pz * sa
          pz = -px * sa + pz * ca
          px = nx
        } else {
          const nx = px * ca - py * sa
          py = px * sa + py * ca
          px = nx
        }
      }

      const [x, y, z] = proj(px, py, pz)
      const d = (z + 1) / 2
      dots.push({
        x,
        y,
        z,
        r: ((o.rBase ?? 0.6) + (o.rDepth ?? 1.7) * d + (isMoving ? (o.rActive ?? 0.3) : 0)) * rs,
        white: (o.inkFar ?? 0.62) - (o.inkSpan ?? 0.54) * d - (isMoving ? 0.14 : 0),
      })
    }
  }
  return finalizeFrame(dots, [], o.rMin)
}

function renderWave(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.874
  const proj = makeProjector(t * 0.18, 0.38, cx, cy, 1)
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const dots: OrbDot[] = []
  const rings = o.rings ?? 15
  const lonDensity = o.lonDensity ?? 40

  for (let i = 0; i <= rings; i++) {
    const lat = -Math.PI / 2 + (i / rings) * Math.PI
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    const wave =
      0.62 * Math.sin(t * 2.1 - i * 0.52) + 0.38 * Math.sin(t * 1.27 + i * 0.83)
    const rLocal = R * (0.88 + 0.105 * wave)
    const count = Math.max(1, Math.round(Math.abs(cl) * lonDensity))
    for (let j = 0; j < count; j++) {
      const lon = (j / count) * Math.PI * 2
      const [x, y, z] = proj(cl * Math.cos(lon) * rLocal, sl * rLocal, cl * Math.sin(lon) * rLocal)
      const d = (z / R + 1) / 2
      const crest = Math.max(0, wave)
      dots.push({
        x,
        y,
        z,
        r: ((o.rBase ?? 0.6) + (o.rDepth ?? 1.7) * d) * (1 + 0.4 * crest) * rs,
        white: 0.66 - 0.56 * d - 0.1 * crest,
      })
    }
  }
  return finalizeFrame(dots, [], o.rMin)
}

function makePolygonSampler(pts: ReadonlyArray<readonly [number, number]>) {
  const n = pts.length
  const lens: number[] = []
  let total = 0
  for (let i = 0; i < n; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    lens.push(d)
    total += d
  }
  return (u: number): [number, number] => {
    let dist = u * total
    let idx = 0
    while (dist > lens[idx] && idx < n - 1) {
      dist -= lens[idx]
      idx++
    }
    const a = pts[idx]
    const b = pts[(idx + 1) % n]
    const frac = lens[idx] ? Math.min(1, dist / lens[idx]) : 0
    return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac]
  }
}

const MORPH_SHAPES: ReadonlyArray<(u: number) => [number, number]> = [
  (u) => {
    const a = -Math.PI / 2 + u * Math.PI * 2
    return [Math.cos(a) * 0.24, Math.sin(a) * 0.24]
  },
  makePolygonSampler([
    [0, -0.26],
    [0.24, 0.16],
    [-0.24, 0.16],
  ]),
  makePolygonSampler([
    [0, -0.2],
    [0.2, -0.2],
    [0.2, 0.2],
    [-0.2, 0.2],
    [-0.2, -0.2],
  ]),
]

function renderMorph(size: number, t: number, o: OrbOpts): OrbFrame {
  const hold = 1.4
  const trans = 0.9
  const seg = hold + trans
  const nShapes = MORPH_SHAPES.length
  const cycle = t % (seg * nShapes)
  const idx = Math.floor(cycle / seg)
  const localT = cycle - idx * seg
  const raw = localT > hold ? (localT - hold) / trans : 0
  const mix = raw * raw * (3 - 2 * raw)
  const spread = o.spread ?? 1
  const fromFn = MORPH_SHAPES[idx]
  const toFn = MORPH_SHAPES[(idx + 1) % nShapes]
  const samples = 160
  const poly: Array<[number, number]> = []

  for (let i = 0; i < samples; i++) {
    const u = i / samples
    const p1 = fromFn(u)
    const p2 = toFn(u)
    poly.push([
      (p1[0] + (p2[0] - p1[0]) * mix) * spread,
      (p1[1] + (p2[1] - p1[1]) * mix) * spread,
    ])
  }

  const segLens: number[] = []
  let perim = 0
  for (let i = 0; i < samples; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % samples]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    segLens.push(d)
    perim += d
  }

  const dotCount = Math.max(6, Math.round(34 * (o.iconD ?? 1)))
  const rDot = (o.rDot ?? 0.021) * 1.35 * spread
  const pulse = 1 + 0.02 * Math.sin(localT * 3.1)
  const dots: OrbDot[] = []
  const center = size / 2
  let cursor = 0
  let accum = 0

  for (let i = 0; i < dotCount; i++) {
    const target = (i / dotCount) * perim
    while (accum + segLens[cursor] < target && cursor < samples - 1) {
      accum += segLens[cursor]
      cursor++
    }
    const a = poly[cursor]
    const b = poly[(cursor + 1) % samples]
    const frac = segLens[cursor] ? Math.min(1, (target - accum) / segLens[cursor]) : 0
    const px = (a[0] + (b[0] - a[0]) * frac) * pulse
    const py = (a[1] + (b[1] - a[1]) * frac) * pulse
    dots.push({
      x: center + px * size,
      y: center + py * size,
      z: 0,
      r: Math.max(0.35, rDot * size),
      white: 0.1,
    })
  }
  return finalizeFrame(dots, [], o.rMin)
}

function renderOrbits(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.82
  const proj = makeProjector(t * 0.12, 0.3, cx, cy, 1)
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const dots: OrbDot[] = []
  const orbitN = o.orbitN ?? 12
  const ghostN = o.ghostN ?? 40
  const particles = o.particles ?? 3

  for (let i = 0; i < orbitN; i++) {
    const h1 = hash2(i, 1.7)
    const h2 = hash2(i, 5.2)
    const h3 = hash2(i, 8.9)
    const rOrbit = R * (0.45 + 0.52 * h1)
    const phi = h1 * Math.PI * 2
    const theta = Math.acos(2 * h2 - 1)
    const nx = Math.sin(theta) * Math.cos(phi)
    const ny = Math.cos(theta)
    const nz = Math.sin(theta) * Math.sin(phi)
    let ux = -ny
    let uy = nx
    const uLen = Math.max(1e-6, Math.hypot(ux, uy))
    ux /= uLen
    uy /= uLen
    const vx = -nz * uy
    const vy = nz * ux
    const vz = nx * uy - ny * ux
    const vel = (0.25 + 0.55 * h3) * (h3 > 0.5 ? 1 : -1)

    for (let g = 0; g < ghostN; g++) {
      const a = (g / ghostN) * Math.PI * 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const [x, y, z] = proj(
        (ux * ca + vx * sa) * rOrbit,
        (uy * ca + vy * sa) * rOrbit,
        vz * sa * rOrbit
      )
      const d = (z / rOrbit + 1) / 2
      dots.push({
        x,
        y,
        z,
        r: (o.ghostR ?? 0.9) * rs,
        white: 0.72,
        a: (o.ghostA ?? 0.5) * (0.4 + 0.6 * d),
      })
    }

    for (let p = 0; p < particles; p++) {
      const a = t * vel + (p / particles) * Math.PI * 2 + h2 * 6
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const [x, y, z] = proj(
        (ux * ca + vx * sa) * rOrbit,
        (uy * ca + vy * sa) * rOrbit,
        vz * sa * rOrbit
      )
      const d = (z / rOrbit + 1) / 2
      dots.push({
        x,
        y,
        z,
        r: ((o.partR ?? 1.2) + (o.partRDepth ?? 1.6) * d) * rs,
        white: 0.3 - 0.22 * d,
      })
    }
  }
  return finalizeFrame(dots, [], o.rMin)
}

function renderRibbon(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.78
  const spin = o.spin ?? 1
  const pitch = 0.3
  const proj = makeProjector(t * 0.1 * spin, pitch, cx, cy, 1)
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const dots: OrbDot[] = []
  const ghostN = o.ghostN ?? 150

  for (let i = 0; i < ghostN; i++) {
    const p = fibSphere(i, ghostN)
    const [x, y, z] = proj(p[0] * R, p[1] * R, p[2] * R)
    const d = (z / R + 1) / 2
    dots.push({ x, y, z, r: 0.8 * rs, white: 0.78, a: 0.1 + 0.22 * d })
  }

  const rAng = t * 0.24 * spin
  const tilt = o.faceOn ? -pitch : 0.55 + 0.3 * Math.sin(t * 0.18) * spin
  const cr = Math.cos(rAng)
  const sr = Math.sin(rAng)
  const ct = Math.cos(tilt)
  const st = Math.sin(tilt)
  const ux = cr
  const uz = sr
  const vx = -sr * st
  const vy = ct
  const vz = cr * st
  const wx = -sr * ct
  const wy = -st
  const wz = cr * ct

  const wobMul = o.wobMul ?? 1
  const scaleR = o.faceOn ? R / (1 + 0.85 * 0.23 * wobMul) : R
  const lanes = Math.max(1, Math.round((o.lanes ?? 5) * (o.bandMul ?? 1)))
  const segs = o.segs ?? 88

  for (let l = 0; l < lanes; l++) {
    const offset = (l - (lanes - 1) / 2) * 0.075
    const edgeNorm = Math.abs(l - (lanes - 1) / 2) / Math.max(1, (lanes - 1) / 2)
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * Math.PI * 2
      const wob =
        (0.16 * Math.sin(a * 3 - t * 1.7 + l * 0.22) + 0.07 * Math.sin(a * 5 + t * 1.1)) *
        wobMul
      const rMod = o.faceOn ? 1 + wob : 1
      const wOff = o.faceOn ? offset : offset + wob
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const px = ux * ca + vx * sa + wx * wOff
      const py = vy * sa + wy * wOff
      const pz = uz * ca + vz * sa + wz * wOff
      const pLen = Math.hypot(px, py, pz)
      const k = scaleR * rMod
      const [x, y, z] = proj((px / pLen) * k, (py / pLen) * k, (pz / pLen) * k)
      const d = (z / R + 1) / 2
      dots.push({
        x,
        y,
        z,
        r: ((o.rBase ?? 1.1) + (o.rDepth ?? 1.7) * d) * (1 - 0.25 * edgeNorm) * rs,
        white: 0.52 - 0.44 * d + 0.18 * edgeNorm,
        a: 0.4 + 0.6 * d,
      })
    }
  }
  return finalizeFrame(dots, [], o.rMin)
}

function renderWeb(size: number, t: number, o: OrbOpts): OrbFrame {
  const cx = size / 2
  const cy = size / 2
  const R = (size / 2) * 0.8 * (o.spread ?? 1)
  const proj = makeProjector(t * 0.12, 0.32, cx, cy, R)
  const rs = radiusScale(size, o.rsPow ?? 0.6)
  const nodeN = o.nodeN ?? 30
  const thr = o.thr ?? 0.72
  const nodeR = o.nodeR ?? 1.4
  const nodeRDepth = o.nodeRDepth ?? 1.8

  const pts: Array<[number, number, number]> = []
  for (let i = 0; i < nodeN; i++) {
    const base = fibSphere(i, nodeN)
    const nx = base[0] + 0.3 * (vnoise2(i * 0.31 + 9, t * 0.24) - 0.5) * 2
    const ny = base[1] + 0.3 * (vnoise2(i * 0.53 + 27, t * 0.21) - 0.5) * 2
    const nz = base[2] + 0.3 * (vnoise2(i * 0.77 + 55, t * 0.27) - 0.5) * 2
    const len = Math.hypot(nx, ny, nz)
    pts.push([nx / len, ny / len, nz / len])
  }

  const lines: OrbLine[] = []
  const dots: OrbDot[] = []

  for (let i = 0; i < nodeN; i++) {
    for (let j = i + 1; j < nodeN; j++) {
      const dist = Math.hypot(
        pts[i][0] - pts[j][0],
        pts[i][1] - pts[j][1],
        pts[i][2] - pts[j][2]
      )
      if (dist >= thr) continue
      const [x1, y1, z1] = proj(pts[i][0], pts[i][1], pts[i][2])
      const [x2, y2, z2] = proj(pts[j][0], pts[j][1], pts[j][2])
      const d = ((z1 + z2) / 2 + 1) / 2
      lines.push({
        x1,
        y1,
        x2,
        y2,
        white: 0.42,
        a: (1 - dist / thr) * (0.3 + 0.55 * d),
        w: Math.max(0.6, (o.lineW ?? 0.8) * rs),
      })
    }
  }

  for (let i = 0; i < nodeN; i++) {
    const [x, y, z] = proj(pts[i][0], pts[i][1], pts[i][2])
    const d = (z + 1) / 2
    const pulse = 1 + 0.25 * Math.sin(t * 1.4 + i * 2.7)
    dots.push({ x, y, z, r: (nodeR + nodeRDepth * d) * pulse * rs, white: 0.55 - 0.45 * d })
  }

  const signals = o.signals ?? 5
  for (let i = 0; i < signals; i++) {
    const seg = Math.floor(t * 0.55 + i * 7.31)
    const aIdx = Math.floor(hash2(seg, i * 3.1 + 1.7) * nodeN)
    const bIdx = Math.floor(hash2(seg, i * 5.7 + 4.2) * nodeN)
    if (aIdx === bIdx) continue
    const frac = fract(t * 0.55 + i * 7.31)
    const sx = lerp(pts[aIdx][0], pts[bIdx][0], frac)
    const sy = lerp(pts[aIdx][1], pts[bIdx][1], frac)
    const sz = lerp(pts[aIdx][2], pts[bIdx][2], frac)
    const sLen = Math.max(1e-6, Math.hypot(sx, sy, sz))
    const [x, y, z] = proj(sx / sLen, sy / sLen, sz / sLen)
    const d = (z + 1) / 2
    dots.push({
      x,
      y,
      z,
      r: (nodeR * 1.5 + nodeRDepth * d) * rs,
      white: 0.05,
      a: 0.5 + 0.5 * d,
    })
  }
  return finalizeFrame(dots, lines, o.rMin)
}

const MODE_RENDERERS: Record<OrbMode, (size: number, t: number, o: OrbOpts) => OrbFrame> = {
  orbits: renderOrbits,
  globe: renderGlobe,
  rubik: renderRubik,
  wave: renderWave,
  web: renderWeb,
  braid: renderBraid,
  ribbon: renderRibbon,
  ring: renderRibbon,
  morph: renderMorph,
}

function resolveCalibration(state: ThinkingOrbState, size: number) {
  const mode = STATE_TO_MODE[state]
  const bucket: 64 | 32 | 20 = size <= 24 ? 20 : size <= 44 ? 32 : 64
  const cal = SIZE_CALIBRATIONS[mode][bucket]
  let opts: OrbOpts = { ...BASE_OPTS[mode] }
  if (cal.count !== 1) opts = scaleCount(opts, cal.count)
  if (cal.size !== 1) opts = scaleRadius(opts, cal.size)
  if (cal.extra) opts = { ...opts, ...cal.extra }
  return { mode, speed: cal.speed, opts }
}

function parseColor(color?: string): { r: number; g: number; b: number } | undefined {
  if (!color) return undefined
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    let raw = hex[1]
    if (raw.length === 3) raw = raw.replace(/./g, (c) => c + c)
    const num = parseInt(raw, 16)
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
  }
  const rgb = color.trim().match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i)
  if (rgb) return { r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) }
  return undefined
}

function inkRgba(
  white: number,
  alpha: number,
  isDark: boolean,
  tint?: { r: number; g: number; b: number }
): string {
  const w = Math.min(1, Math.max(0, white))
  if (!tint) {
    const v = Math.round((isDark ? 1 - w : w) * 255)
    return `rgba(${v},${v},${v},${alpha})`
  }
  const ch = (c: number) => Math.round(isDark ? c * (1 - w) : c + (255 - c) * w)
  return `rgba(${ch(tint.r)},${ch(tint.g)},${ch(tint.b)},${alpha})`
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  frame: OrbFrame,
  isDark: boolean,
  tint?: { r: number; g: number; b: number }
) {
  for (const l of frame.lines) {
    ctx.strokeStyle = inkRgba(l.white, l.a ?? 1, isDark, tint)
    ctx.lineWidth = l.w
    ctx.beginPath()
    ctx.moveTo(l.x1, l.y1)
    ctx.lineTo(l.x2, l.y2)
    ctx.stroke()
  }
  for (const d of frame.dots) {
    ctx.fillStyle = inkRgba(d.white, d.a ?? 1, isDark, tint)
    ctx.beginPath()
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function detectDark(theme: ThinkingOrbTheme): boolean {
  if (theme === "dark") return true
  if (theme === "light") return false
  if (typeof window === "undefined") return true
  const root = document.documentElement
  if (root.classList.contains("dark") || root.dataset.theme === "dark") return true
  if (root.classList.contains("light") || root.dataset.theme === "light") return false
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

export function ThinkingOrb({
  state = "working",
  size = 64,
  theme = "auto",
  speed = 1,
  paused = false,
  color,
  dots = 1,
  dotSize = 1,
  className,
  style,
  "aria-label": ariaLabel,
  ...rest
}: ThinkingOrbProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const [autoDark, setAutoDark] = React.useState(() => detectDark("auto"))
  const isDark = theme === "auto" ? autoDark : theme === "dark"

  React.useEffect(() => {
    if (theme !== "auto") return
    const sync = () => setAutoDark(detectDark("auto"))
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
  }, [theme])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const { mode, speed: baseSpeed, opts: baseOpts } = resolveCalibration(state, size)
    let opts = dots !== 1 ? scaleCount(baseOpts, Math.max(0.1, dots)) : baseOpts
    if (dotSize !== 1) opts = scaleRadius(opts, Math.max(0.1, dotSize))

    const renderer = MODE_RENDERERS[mode]
    const tint = parseColor(color)
    const rate = baseSpeed * speed
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const paint = (timeSec: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)
      drawFrame(ctx, renderer(size, timeSec, opts), isDark, tint)
    }

    if (reduced) {
      paint(0.6)
      return
    }

    let raf = 0
    let running = false
    let visible = true

    const loop = () => {
      paint((performance.now() / 1000) * rate)
      if (running) raf = requestAnimationFrame(loop)
    }

    const start = () => {
      if (running || paused) return
      running = true
      raf = requestAnimationFrame(loop)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    paint((performance.now() / 1000) * rate)

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible && document.visibilityState !== "hidden") start()
            else stop()
          })
        : null
    io?.observe(canvas)

    const onVis = () => {
      if (document.visibilityState === "hidden") stop()
      else if (visible) start()
    }
    document.addEventListener("visibilitychange", onVis)
    if (!io) start()

    return () => {
      stop()
      io?.disconnect()
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [state, size, isDark, speed, paused, color, dots, dotSize])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel ?? STATE_LABELS[state]}
      className={cn("block shrink-0", className)}
      style={{ width: size, height: size, ...style }}
      {...rest}
    />
  )
}
