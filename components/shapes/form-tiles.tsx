import { cn } from "cn"

const shapes = {
  circle: "rounded-full",
  half: "rounded-t-full",
  quarter: "rounded-tl-full",
  square: "",
  stripes:
    "bg-transparent! bg-[repeating-linear-gradient(90deg,var(--ink)_0_12.5%,transparent_12.5%_25%)]",
  ring: "rounded-full bg-transparent! border-[length:1.6cqw] border-(--tile)",
}

type Tile = [shape: keyof typeof shapes, color: string, ground?: string, turn?: 0 | 90 | 180 | 270]

const tiles: Tile[] = [
  ["quarter", "cobalt", undefined, 0],
  ["square", "marigold", undefined, 0],
  ["circle", "ink", "marigold", 0],
  ["half", "coral", undefined, 180],
  ["circle", "coral", "cobalt", 0],
  ["quarter", "jade", undefined, 90],
  ["stripes", "ink", undefined, 0],
  ["quarter", "marigold", "ink", 270],
  ["stripes", "ink", undefined, 90],
  ["half", "marigold", "coral", 0],
  ["quarter", "cobalt", undefined, 180],
  ["circle", "jade", "ink", 0],
  ["square", "jade", undefined, 0],
  ["quarter", "ink", "jade", 90],
  ["ring", "coral", undefined, 0],
  ["half", "cobalt", "marigold", 90],
]

export function FormTiles({
  className,
  assemble = false,
  offset = 0,
}: {
  className?: string
  assemble?: boolean
  offset?: number
}) {
  const start = offset % tiles.length
  const arrangement = [...tiles.slice(start), ...tiles.slice(0, start)]

  return (
    <div aria-hidden className={cn("@container grid grid-cols-4", className)}>
      {arrangement.map(([shape, color, ground, turn = 0], index) => (
        <div
          key={index}
          className="relative aspect-square overflow-hidden"
          style={{ background: ground && `var(--${ground})` }}
        >
          <div
            className={cn(
              "size-full bg-(--tile)",
              shapes[shape],
              assemble && "animate-assemble motion-reduce:animate-none"
            )}
            style={
              {
                "--tile": `var(--${color})`,
                rotate: `${turn}deg`,
                animationDelay: `${((index * 7) % 16) * 38}ms`,
              } as React.CSSProperties
            }
          />
        </div>
      ))}
    </div>
  )
}
