type Ctx = CanvasRenderingContext2D

export type Sprite = {
  variants: number
  size: [number, number]
  speed: number
  sway: number
  spin?: number
  swing?: number
  flip?: boolean
  draw: (ctx: Ctx, variant: number) => void
}

const TAU = Math.PI * 2

function radial(ctx: Ctx, x: number, y: number, radius: number, stops: string[]) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  stops.forEach((color, index) => gradient.addColorStop(index / (stops.length - 1), color))
  return gradient
}

function linear(ctx: Ctx, from: [number, number], to: [number, number], stops: string[]) {
  const gradient = ctx.createLinearGradient(...from, ...to)
  stops.forEach((color, index) => gradient.addColorStop(index / (stops.length - 1), color))
  return gradient
}

function shape(ctx: Ctx, path: string, fill: string | CanvasGradient, stroke?: string, width = 1.5) {
  const outline = new Path2D(path)
  ctx.fillStyle = fill
  ctx.fill(outline)
  if (!stroke) return
  ctx.strokeStyle = stroke
  ctx.lineWidth = width
  ctx.stroke(outline)
}

function circle(ctx: Ctx, x: number, y: number, radius: number, fill: string | CanvasGradient) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fillStyle = fill
  ctx.fill()
}

function box(ctx: Ctx, x: number, y: number, width: number, height: number, radius: number, fill: string | CanvasGradient) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fillStyle = fill
  ctx.fill()
}

function label(ctx: Ctx, text: string, y: number, size: number, color: string) {
  ctx.fillStyle = color
  ctx.font = `700 ${size}px serif`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(text, 0, y)
}

function blossom(ctx: Ctx, petal: string, stops: string[], heart: string) {
  for (let index = 0; index < 5; index++) {
    ctx.save()
    ctx.rotate((TAU * index) / 5)
    shape(ctx, petal, radial(ctx, 0, 0, 46, stops), "rgb(0 0 0 / 0.12)")
    ctx.restore()
  }
  for (let index = 0; index < 11; index++) {
    const angle = (TAU * index) / 11
    const reach = index % 2 ? 17 : 12
    ctx.strokeStyle = heart
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach)
    ctx.stroke()
    circle(ctx, Math.cos(angle) * reach, Math.sin(angle) * reach, 2.2, heart)
  }
  circle(ctx, 0, 0, 5, "#84cc16")
}

function leaf(ctx: Ctx, x: number, y: number, angle: number, length: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(length / 30, length / 30)
  shape(ctx, "M0 0C8-12 22-11 30 0 22 11 8 12 0 0Z", linear(ctx, [0, -8], [30, 8], ["#4ade80", "#166534"]))
  shape(ctx, "M2 0H26", "transparent", "rgb(255 255 255 / 0.45)", 1)
  ctx.restore()
}

export const sprites = {
  mai: {
    variants: 2,
    size: [18, 34],
    speed: 42,
    sway: 30,
    spin: 0.9,
    flip: true,
    draw: (ctx, variant) =>
      blossom(
        ctx,
        "M0 0C-24-12-30-42-8-46Q0-40 8-46C30-42 24-12 0 0Z",
        variant ? ["#f59e0b", "#fde047", "#fef08a"] : ["#ea9a0b", "#facc15", "#fde047"],
        "#c2410c"
      ),
  },
  dao: {
    variants: 2,
    size: [18, 34],
    speed: 42,
    sway: 30,
    spin: 0.9,
    flip: true,
    draw: (ctx, variant) =>
      blossom(
        ctx,
        "M0 0C-30-14-24-40-6-44L0-37 6-44C24-40 30-14 0 0Z",
        variant ? ["#db2777", "#f472b6", "#fbcfe8"] : ["#e11d74", "#f9a8d4", "#fce7f3"],
        "#9f1239"
      ),
  },
  petal: {
    variants: 2,
    size: [10, 20],
    speed: 34,
    sway: 46,
    spin: 1.6,
    flip: true,
    draw: (ctx, variant) =>
      shape(
        ctx,
        "M0 46C-34 20-40-30-12-44Q0-32 12-44C40-30 34 20 0 46Z",
        linear(ctx, [0, -44], [0, 46], variant ? ["#fbcfe8", "#ec4899"] : ["#fef08a", "#eab308"])
      ),
  },
  lixi: {
    variants: 3,
    size: [24, 40],
    speed: 62,
    sway: 18,
    swing: 0.35,
    flip: true,
    draw: (ctx, variant) => {
      box(ctx, -30, -46, 60, 92, 7, linear(ctx, [-30, -46], [30, 46], ["#ef4444", "#b91c1c"]))
      shape(ctx, "M-30-39Q-30-46-23-46H23Q30-46 30-39V-24L0-6-30-24Z", "#dc2626", "#fbbf24", 2)
      circle(ctx, 0, -8, 14, radial(ctx, -4, -12, 20, ["#fef3c7", "#fbbf24", "#d97706"]))
      label(ctx, ["Lộc", "Phúc", "Tài"][variant], -7, 12, "#991b1b")
      shape(ctx, "M-22 30Q-11 20 0 30T22 30", "transparent", "#fbbf24", 2.5)
    },
  },
  lantern: {
    variants: 1,
    size: [30, 52],
    speed: 30,
    sway: 14,
    swing: 0.22,
    draw: (ctx) => {
      shape(ctx, "M0-50V-34", "transparent", "#b45309", 2)
      ctx.beginPath()
      ctx.ellipse(0, -6, 34, 28, 0, 0, TAU)
      ctx.fillStyle = radial(ctx, -8, -14, 46, ["#fca5a5", "#ef4444", "#991b1b"])
      ctx.fill()
      for (const width of [11, 23]) {
        ctx.beginPath()
        ctx.ellipse(0, -6, width, 28, 0, 0, TAU)
        ctx.strokeStyle = "rgb(251 191 36 / 0.65)"
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      const gold = linear(ctx, [-16, 0], [16, 0], ["#b45309", "#fde68a", "#b45309"])
      box(ctx, -16, -37, 32, 7, 2, gold)
      box(ctx, -16, 18, 32, 7, 2, gold)
      for (let x = -9; x <= 9; x += 4.5) shape(ctx, `M${x} 25q3 10 0 22`, "transparent", "#f59e0b", 2)
    },
  },
  coin: {
    variants: 1,
    size: [16, 28],
    speed: 78,
    sway: 10,
    spin: 0.5,
    flip: true,
    draw: (ctx) => {
      circle(ctx, 0, 0, 46, linear(ctx, [-46, -46], [46, 46], ["#fef9c3", "#f59e0b", "#a16207"]))
      circle(ctx, 0, 0, 36, radial(ctx, -10, -10, 50, ["#fde68a", "#fbbf24", "#d97706"]))
      ctx.strokeStyle = "#92400e"
      ctx.lineWidth = 4
      ctx.strokeRect(-12, -12, 24, 24)
      for (const [x, y] of [[0, -23], [0, 23], [-23, 0], [23, 0]]) circle(ctx, x, y, 4.5, "#92400e")
    },
  },
  ingot: {
    variants: 1,
    size: [28, 46],
    speed: 70,
    sway: 12,
    swing: 0.3,
    draw: (ctx) => {
      shape(ctx, "M-46-10Q-40 34-18 34H18Q40 34 46-10 30 4 20 2H-20Q-30 4-46-10Z", linear(ctx, [0, -10], [0, 34], ["#fde047", "#f59e0b", "#b45309"]), "#92400e")
      shape(ctx, "M-22 3C-20-30 20-30 22 3Q0 12-22 3Z", radial(ctx, -7, -16, 34, ["#fefce8", "#fde047", "#d97706"]), "#b45309")
    },
  },
  firecracker: {
    variants: 1,
    size: [28, 44],
    speed: 66,
    sway: 12,
    swing: 0.5,
    draw: (ctx) => {
      for (const [x, angle] of [[-16, 0.3], [0, 0], [16, -0.3]]) {
        ctx.save()
        ctx.translate(x, 4)
        ctx.rotate(angle)
        box(ctx, -8, -30, 16, 62, 4, linear(ctx, [-8, 0], [8, 0], ["#7f1d1d", "#ef4444", "#991b1b"]))
        box(ctx, -8, -24, 16, 6, 1, "#fbbf24")
        box(ctx, -8, 20, 16, 6, 1, "#fbbf24")
        ctx.restore()
      }
      shape(ctx, "M0-26Q-6-40 6-48", "transparent", "#a16207", 2.5)
      circle(ctx, 6, -48, 5, radial(ctx, 6, -48, 5, ["#fff7ed", "#fb923c"]))
    },
  },
  banhchung: {
    variants: 1,
    size: [28, 42],
    speed: 72,
    sway: 10,
    swing: 0.35,
    draw: (ctx) => {
      box(ctx, -38, -38, 76, 76, 9, linear(ctx, [-38, -38], [38, 38], ["#65a30d", "#3f6212", "#365314"]))
      for (let y = -32; y < 36; y += 9) shape(ctx, `M-36 ${y}L36 ${y + 3}`, "transparent", "rgb(190 242 100 / 0.22)", 1.5)
      for (const offset of [-15, 15]) {
        box(ctx, offset - 3, -40, 6, 80, 2, "#fde68a")
        box(ctx, -40, offset - 3, 80, 6, 2, "#fde68a")
      }
    },
  },
  watermelon: {
    variants: 1,
    size: [26, 42],
    speed: 68,
    sway: 16,
    spin: 1,
    draw: (ctx) => {
      shape(ctx, "M-46-14A46 46 0 0 0 46-14Z", "#166534")
      shape(ctx, "M-41-14A41 41 0 0 0 41-14Z", "#d9f99d")
      shape(ctx, "M-36-14A36 36 0 0 0 36-14Z", radial(ctx, 0, -14, 36, ["#f87171", "#ef4444", "#dc2626"]))
      for (const [x, y] of [[-20, -4], [-8, 8], [6, -2], [20, 0], [10, 13], [-2, -8]]) circle(ctx, x, y, 2.6, "#1c1917")
    },
  },
  kumquat: {
    variants: 1,
    size: [22, 36],
    speed: 60,
    sway: 20,
    swing: 0.4,
    draw: (ctx) => {
      leaf(ctx, 0, -22, -2.5, 30)
      leaf(ctx, 0, -22, -0.5, 34)
      for (const [x, y, radius] of [[-14, 8, 22], [18, 16, 18]]) {
        circle(ctx, x, y, radius, radial(ctx, x - 7, y - 8, radius * 1.5, ["#fed7aa", "#fb923c", "#c2410c"]))
      }
    },
  },
  phuc: {
    variants: 3,
    size: [28, 46],
    speed: 48,
    sway: 16,
    swing: 0.2,
    draw: (ctx, variant) => {
      shape(ctx, "M0-48L48 0 0 48-48 0Z", linear(ctx, [-30, -30], [30, 30], ["#ef4444", "#991b1b"]), "#fbbf24", 3)
      shape(ctx, "M0-39L39 0 0 39-39 0Z", "transparent", "#fbbf24", 1)
      label(ctx, ["Phúc", "Lộc", "Thọ"][variant], 2, 26, "#fde68a")
    },
  },
  confetti: {
    variants: 6,
    size: [8, 16],
    speed: 82,
    sway: 26,
    spin: 3,
    flip: true,
    draw: (ctx, variant) =>
      box(ctx, -22, -46, 44, 92, 4, ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#ec4899", "#f97316"][variant]),
  },
  snow: {
    variants: 3,
    size: [8, 24],
    speed: 36,
    sway: 22,
    spin: 0.7,
    draw: (ctx, variant) => {
      const arms = () => {
        ctx.beginPath()
        for (let arm = 0; arm < 6; arm++) {
          ctx.rotate(TAU / 6)
          ctx.moveTo(0, 0)
          ctx.lineTo(0, -44)
          for (const [at, length] of variant === 0 ? [[24, 13]] : variant === 1 ? [[18, 9], [31, 11]] : [[34, 8]]) {
            ctx.moveTo(-length, -at - length)
            ctx.lineTo(0, -at)
            ctx.lineTo(length, -at - length)
          }
        }
        ctx.stroke()
      }
      ctx.lineCap = "round"
      ctx.strokeStyle = "#38bdf8"
      ctx.lineWidth = 9
      arms()
      ctx.strokeStyle = "#f0f9ff"
      ctx.lineWidth = 3.5
      arms()
      if (variant === 2) circle(ctx, 0, 0, 11, "#e0f2fe")
    },
  },
  tree: {
    variants: 1,
    size: [28, 46],
    speed: 44,
    sway: 14,
    swing: 0.18,
    draw: (ctx) => {
      box(ctx, -7, 30, 14, 16, 2, "#78350f")
      for (const [top, half] of [[-4, 36], [-22, 29], [-38, 21]]) {
        shape(ctx, `M0 ${top}L${half} ${top + 38}Q0 ${top + 30} ${-half} ${top + 38}Z`, linear(ctx, [-half, 0], [half, 0], ["#22c55e", "#15803d", "#14532d"]))
      }
      for (const [x, y, color] of [[-12, 4, "#ef4444"], [12, 20, "#facc15"], [-18, 27, "#60a5fa"], [6, -12, "#f472b6"]] as const) circle(ctx, x, y, 4, color)
      shape(ctx, "M0-50L3-42 11-42 5-37 7-29 0-34-7-29-5-37-11-42-3-42Z", "#fde047", "#d97706")
    },
  },
  gift: {
    variants: 3,
    size: [24, 40],
    speed: 58,
    sway: 14,
    swing: 0.4,
    draw: (ctx, variant) => {
      const [light, dark, ribbon] = [["#ef4444", "#991b1b", "#fde047"], ["#22c55e", "#14532d", "#f87171"], ["#3b82f6", "#1e3a8a", "#e2e8f0"]][variant]
      box(ctx, -34, -14, 68, 54, 4, linear(ctx, [-34, 0], [34, 0], [light, dark]))
      box(ctx, -39, -26, 78, 16, 3, light)
      box(ctx, -6, -26, 12, 66, 1, ribbon)
      shape(ctx, "M0-26C-10-52-34-40-18-30Q-10-26 0-26C10-52 34-40 18-30Q10-26 0-26Z", ribbon, "rgb(0 0 0 / 0.2)")
    },
  },
  snowman: {
    variants: 1,
    size: [30, 48],
    speed: 40,
    sway: 14,
    swing: 0.2,
    draw: (ctx) => {
      circle(ctx, 0, 20, 27, radial(ctx, -9, 10, 42, ["#ffffff", "#e2e8f0", "#94a3b8"]))
      circle(ctx, 0, -16, 19, radial(ctx, -6, -23, 30, ["#ffffff", "#e2e8f0", "#94a3b8"]))
      box(ctx, -19, -2, 38, 8, 4, "#dc2626")
      box(ctx, 8, 2, 8, 20, 3, "#b91c1c")
      box(ctx, -20, -34, 40, 6, 2, "#1e293b")
      box(ctx, -12, -48, 24, 16, 2, "#334155")
      circle(ctx, -7, -20, 2.6, "#0f172a")
      circle(ctx, 7, -20, 2.6, "#0f172a")
      shape(ctx, "M0-15L17-12 0-9Z", "#f97316")
      for (const y of [15, 27]) circle(ctx, 0, y, 3, "#0f172a")
    },
  },
  bell: {
    variants: 1,
    size: [24, 40],
    speed: 52,
    sway: 14,
    swing: 0.55,
    draw: (ctx) => {
      circle(ctx, 0, 33, 9, "#b45309")
      shape(ctx, "M-38 30Q-24 20-24-6C-24-42 24-42 24-6Q24 20 38 30Z", linear(ctx, [-34, 0], [34, 0], ["#b45309", "#fde68a", "#f59e0b", "#92400e"]), "#92400e")
      shape(ctx, "M0-34C-12-52-30-44-18-34-10-28 0-34 0-34C10-28 30-44 18-34 12-52 0-34 0-34Z", "#dc2626")
      circle(ctx, 0, -34, 6, "#b91c1c")
    },
  },
  candy: {
    variants: 1,
    size: [28, 46],
    speed: 64,
    sway: 18,
    spin: 0.8,
    draw: (ctx) => {
      const cane = new Path2D("M14 44V-20C14-48-24-48-24-20V-12")
      ctx.lineCap = "round"
      ctx.lineWidth = 17
      ctx.strokeStyle = "#f8fafc"
      ctx.stroke(cane)
      ctx.lineCap = "butt"
      ctx.setLineDash([10, 12])
      ctx.strokeStyle = "#dc2626"
      ctx.stroke(cane)
      ctx.setLineDash([])
    },
  },
  bauble: {
    variants: 3,
    size: [20, 36],
    speed: 56,
    sway: 16,
    swing: 0.45,
    draw: (ctx, variant) => {
      const colors = [["#fecaca", "#ef4444", "#7f1d1d"], ["#bfdbfe", "#3b82f6", "#1e3a8a"], ["#fef08a", "#f59e0b", "#92400e"]][variant]
      shape(ctx, "M0-46a7 7 0 1 0 .1 0", "transparent", "#a16207", 3)
      box(ctx, -10, -35, 20, 12, 2, "#d97706")
      circle(ctx, 0, 10, 35, radial(ctx, -12, -2, 52, colors))
      shape(ctx, "M-34 8Q0 24 34 8", "transparent", "rgb(255 255 255 / 0.7)", 4)
      circle(ctx, -13, -5, 7, "rgb(255 255 255 / 0.6)")
    },
  },
  star: {
    variants: 1,
    size: [14, 28],
    speed: 46,
    sway: 20,
    spin: 1.4,
    draw: (ctx) =>
      shape(ctx, "M0-46L12-15 45-14 19 7 28 39 0 20-28 39-19 7-45-14-12-15Z", radial(ctx, -8, -10, 52, ["#fefce8", "#fde047", "#f59e0b"]), "#d97706", 2.5),
  },
  hat: {
    variants: 1,
    size: [28, 44],
    speed: 50,
    sway: 20,
    swing: 0.4,
    draw: (ctx) => {
      shape(ctx, "M-32 24C-26-18-6-40 18-36Q38-30 38 0 28-14 20-12Q30 6 32 24Z", linear(ctx, [-30, 0], [34, 0], ["#ef4444", "#991b1b"]))
      box(ctx, -40, 20, 80, 20, 10, radial(ctx, -10, 22, 60, ["#ffffff", "#e2e8f0", "#cbd5e1"]))
      circle(ctx, 37, 3, 11, radial(ctx, 33, -1, 16, ["#ffffff", "#cbd5e1"]))
    },
  },
} satisfies Record<string, Sprite>

export type SpriteName = keyof typeof sprites
