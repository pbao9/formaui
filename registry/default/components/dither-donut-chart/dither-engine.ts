export const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const

export const DITHER_PALETTE = [
  "#2563eb",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
] as const

export function bayerThreshold(col: number, row: number): number {
  const x = ((col % 8) + 8) % 8
  const y = ((row % 8) + 8) % 8
  return (BAYER_8X8[y][x] + 0.5) / 64
}

export function shouldFillDitherCell(col: number, row: number, density: number): boolean {
  if (density <= 0) return false
  if (density >= 1) return true
  return density > bayerThreshold(col, row)
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4)
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function setupCrispCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number
): { ctx: CanvasRenderingContext2D; dpr: number } | null {
  const ctx = canvas.getContext("2d")
  if (!ctx) return null
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const targetW = Math.max(1, Math.round(width * dpr))
  const targetH = Math.max(1, Math.round(height * dpr))
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW
    canvas.height = targetH
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  return { ctx, dpr }
}

export function snapPitch(pitch: number, dpr: number): number {
  const devicePx = Math.max(1, Math.round(pitch * dpr))
  return devicePx / dpr
}

export function createDitherSwatchDataUrl(color: string, density = 0.62, size = 14): string {
  const step = 2
  const cells: string[] = []
  const cols = Math.floor(size / step)
  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const localDensity = Math.max(0.18, Math.min(0.95, density + (1 - r / cols) * 0.25))
      if (shouldFillDitherCell(c, r, localDensity)) {
        cells.push(`<rect x="${c * step}" y="${r * step}" width="${step}" height="${step}" fill="${color}"/>`)
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" shape-rendering="crispEdges">${cells.join("")}</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function resolveColor(color: string | undefined, index: number): string {
  return color || DITHER_PALETTE[index % DITHER_PALETTE.length]
}

export function formatCompactNumber(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (Math.abs(value) >= 1_000) return `${(value / 1_000).toFixed(1)}k`
  return Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1)
}
