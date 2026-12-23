"use client"

import * as React from "react"
import { cn } from "cn"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type SankeyNode = {
  id: string
  label: string
  column: number
  color?: string
}

export type SankeyLink = {
  source: string
  target: string
  value: number
}

export type FlowSankeyProps = Omit<React.ComponentProps<"figure">, "children"> & {
  nodes: SankeyNode[]
  links: SankeyLink[]
  title?: string
  subtitle?: string
  height?: number
  unit?: string
}

const sankeyPalette = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"]

export function FlowSankey({
  nodes,
  links,
  title,
  subtitle,
  height = 280,
  unit = "",
  className,
  ...props
}: FlowSankeyProps) {
  const [activeKey, setActiveKey] = React.useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const vbW = 680
  const vbH = height
  const padX = 110
  const padY = 20
  const nodeW = 14
  const nodeGap = 14

  const layout = React.useMemo(() => {
    const incoming = new Map<string, number>()
    const outgoing = new Map<string, number>()
    for (const l of links) {
      outgoing.set(l.source, (outgoing.get(l.source) ?? 0) + l.value)
      incoming.set(l.target, (incoming.get(l.target) ?? 0) + l.value)
    }

    const columns = new Map<number, SankeyNode[]>()
    for (const n of nodes) {
      const list = columns.get(n.column) ?? []
      list.push(n)
      columns.set(n.column, list)
    }
    const sortedCols = [...columns.keys()].sort((a, b) => a - b)
    const maxColIndex = Math.max(1, sortedCols.length - 1)
    const usableW = vbW - padX * 2 - nodeW
    const usableH = vbH - padY * 2

    const nodeTotals = new Map<string, number>()
    for (const n of nodes) {
      nodeTotals.set(n.id, Math.max(1, incoming.get(n.id) ?? 0, outgoing.get(n.id) ?? 0))
    }

    const maxColSum = Math.max(
      1,
      ...sortedCols.map((col) =>
        (columns.get(col) ?? []).reduce((sum, n) => sum + (nodeTotals.get(n.id) ?? 0), 0)
      )
    )

    const positioned = new Map<
      string,
      {
        node: SankeyNode
        x: number
        y: number
        h: number
        total: number
        color: string
        colIdx: number
      }
    >()

    sortedCols.forEach((col, colIdx) => {
      const colNodes = columns.get(col) ?? []
      const availH = Math.max(40, usableH - nodeGap * Math.max(0, colNodes.length - 1))
      const totalH = colNodes.reduce(
        (sum, n) => sum + ((nodeTotals.get(n.id) ?? 0) / maxColSum) * availH,
        0
      )
      let y = padY + Math.max(0, (availH - totalH) / 2)
      const x = padX + (colIdx / maxColIndex) * usableW

      colNodes.forEach((n, idx) => {
        const total = nodeTotals.get(n.id) ?? 0
        const h = Math.max(12, (total / maxColSum) * availH)
        positioned.set(n.id, {
          node: n,
          x,
          y,
          h,
          total,
          color: n.color ?? sankeyPalette[(colIdx * 2 + idx) % sankeyPalette.length],
          colIdx,
        })
        y += h + nodeGap
      })
    })

    const outOffset = new Map<string, number>()
    const inOffset = new Map<string, number>()

    const ribbons = links
      .map((link) => {
        const src = positioned.get(link.source)
        const dst = positioned.get(link.target)
        if (!src || !dst) return null
        const srcThickness = (link.value / src.total) * src.h
        const dstThickness = (link.value / dst.total) * dst.h
        const thickness = Math.max(2, Math.min(srcThickness, dstThickness))
        const sy = src.y + (outOffset.get(src.node.id) ?? 0) + thickness / 2
        const ty = dst.y + (inOffset.get(dst.node.id) ?? 0) + thickness / 2
        outOffset.set(src.node.id, (outOffset.get(src.node.id) ?? 0) + srcThickness)
        inOffset.set(dst.node.id, (inOffset.get(dst.node.id) ?? 0) + dstThickness)
        const x0 = src.x + nodeW
        const x1 = dst.x
        const cx = (x0 + x1) / 2
        return {
          key: `${link.source}->${link.target}`,
          link,
          src,
          dst,
          thickness,
          path: `M ${x0} ${sy} C ${cx} ${sy}, ${cx} ${ty}, ${x1} ${ty}`,
        }
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)

    return { positioned: [...positioned.values()], ribbons, colCount: sortedCols.length }
  }, [links, nodes, vbH])

  const activeRibbon = layout.ribbons.find((r) => r.key === activeKey)

  return (
    <figure
      data-slot="flow-sankey"
      className={cn("rounded-2xl border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          {title && <div className="text-sm font-semibold tracking-tight">{title}</div>}
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
        <div aria-live="polite" className="font-mono text-xs text-muted-foreground tabular-nums">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeRibbon ? activeRibbon.key : "idle"}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="inline-block"
            >
              {activeRibbon
                ? `${activeRibbon.src.node.label} -> ${activeRibbon.dst.node.label}: ${activeRibbon.link.value.toLocaleString()}${unit}`
                : "Hover a ribbon to inspect flow"}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${vbW} ${vbH}`}
          role="img"
          aria-label={title ?? "Flow Sankey diagram"}
          className="h-auto w-full min-w-[460px]"
        >
          {layout.ribbons.map((ribbon, idx) => {
            const isHighlighted = activeKey === ribbon.key
            const dimmed = activeKey !== null && !isHighlighted
            return (
              <motion.path
                key={ribbon.key}
                d={ribbon.path}
                fill="none"
                stroke={ribbon.src.color}
                strokeWidth={ribbon.thickness}
                initial={
                  reducedMotion
                    ? { strokeOpacity: 0.28 }
                    : { pathLength: 0, strokeOpacity: 0 }
                }
                animate={{
                  pathLength: 1,
                  strokeOpacity: dimmed ? 0.1 : isHighlighted ? 0.65 : 0.28,
                }}
                transition={{
                  pathLength: {
                    duration: reducedMotion ? 0 : 0.56,
                    delay: reducedMotion ? 0 : ribbon.src.colIdx * 0.08 + idx * 0.015,
                    ease: [0.23, 1, 0.32, 1],
                  },
                  strokeOpacity: { duration: 0.18, ease: [0.23, 1, 0.32, 1] },
                }}
                onMouseEnter={() => setActiveKey(ribbon.key)}
                onMouseLeave={() => setActiveKey(null)}
                className="cursor-pointer"
              />
            )
          })}

          {layout.positioned.map((item) => {
            const isFirst = item.colIdx === 0
            const isLast = item.colIdx === layout.colCount - 1
            const textX = isFirst ? item.x - 8 : item.x + nodeW + 8
            const anchor = isFirst ? "end" : "start"

            return (
              <motion.g
                key={item.node.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.88 }}
                animate={{ opacity: 1, scaleY: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.36,
                  delay: reducedMotion ? 0 : item.colIdx * 0.08,
                  ease: [0.23, 1, 0.32, 1],
                }}
                style={{ transformOrigin: `${item.x + nodeW / 2}px ${item.y + item.h / 2}px` }}
              >
                <rect
                  x={item.x}
                  y={item.y}
                  width={nodeW}
                  height={item.h}
                  rx={4}
                  fill={item.color}
                />
                <text
                  x={isLast ? item.x + nodeW + 8 : textX}
                  y={item.y + item.h / 2 - 4}
                  textAnchor={anchor}
                  className="fill-foreground text-[11px] font-medium"
                >
                  {item.node.label}
                </text>
                <text
                  x={isLast ? item.x + nodeW + 8 : textX}
                  y={item.y + item.h / 2 + 10}
                  textAnchor={anchor}
                  className="fill-muted-foreground font-mono text-[10px]"
                >
                  {item.total.toLocaleString()}
                  {unit}
                </text>
              </motion.g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}
