"use client"

import * as React from "react"
import { cn } from "cn"
import { AlertTriangle, Boxes, PackagePlus, Truck, Warehouse } from "lucide-react"

export type InventorySurfaceVariant = "solid" | "glass"

export type WarehouseStock = {
  warehouse: string
  quantity: number
  reserved?: number
}

export type InventoryLevelCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  sku: string
  productName: string
  category?: string
  unit?: string
  available: number
  reorderPoint: number
  maxCapacity: number
  incomingQty?: number
  incomingEta?: string
  warehouses?: WarehouseStock[]
  variant?: InventorySurfaceVariant
  onRestock?: () => void
}

export function InventoryLevelCard({
  sku,
  productName,
  category,
  unit = "units",
  available,
  reorderPoint,
  maxCapacity,
  incomingQty = 0,
  incomingEta,
  warehouses = [],
  variant = "solid",
  onRestock,
  className,
  ...props
}: InventoryLevelCardProps) {
  const isGlass = variant === "glass"
  const pct = Math.min(100, Math.max(0, Math.round((available / Math.max(1, maxCapacity)) * 100)))
  const reorderPct = Math.min(
    100,
    Math.max(0, Math.round((reorderPoint / Math.max(1, maxCapacity)) * 100))
  )

  const state =
    available <= 0
      ? { label: "Out of stock", tone: "bg-red-500/15 text-red-700 dark:text-red-300", bar: "bg-red-500" }
      : available <= reorderPoint
        ? { label: "Low stock", tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300", bar: "bg-amber-500" }
        : { label: "Healthy", tone: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300", bar: "bg-emerald-500" }

  return (
    <div
      data-slot="inventory-level-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Boxes className="size-4 shrink-0 text-primary" aria-hidden />
            <span className="font-mono text-xs text-muted-foreground">{sku}</span>
            {category && (
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {category}
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate text-sm font-semibold">{productName}</h3>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium", state.tone)}>
          {state.label}
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {available.toLocaleString()}
          </span>
          <span className="text-xs text-muted-foreground">
            / {maxCapacity.toLocaleString()} {unit}
          </span>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          Reorder at {reorderPoint.toLocaleString()}
        </span>
      </div>

      <div className="relative mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", state.bar)} style={{ width: `${pct}%` }} />
        <span
          aria-hidden
          title={`Reorder point: ${reorderPoint}`}
          className="absolute top-0 bottom-0 w-0.5 bg-foreground/70"
          style={{ left: `${reorderPct}%` }}
        />
      </div>

      {available <= reorderPoint && (
        <p className="mt-2.5 flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
          <span>Below reorder threshold by {(reorderPoint - available).toLocaleString()} {unit}</span>
        </p>
      )}

      {incomingQty > 0 && (
        <div
          className={cn(
            "mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-xs",
            isGlass ? "glass glass-soft" : "bg-muted/60"
          )}
        >
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Truck className="size-3.5 text-primary" aria-hidden />
            Incoming PO: <strong className="font-medium text-foreground">+{incomingQty.toLocaleString()}</strong>
          </span>
          {incomingEta && <span className="text-muted-foreground">ETA {incomingEta}</span>}
        </div>
      )}

      {warehouses.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {warehouses.map((wh) => (
            <div
              key={wh.warehouse}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2 text-xs",
                isGlass ? "glass glass-soft" : "border border-border/70 bg-background/60"
              )}
            >
              <span className="inline-flex items-center gap-1.5 truncate text-muted-foreground">
                <Warehouse className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{wh.warehouse}</span>
              </span>
              <span className="font-medium tabular-nums">
                {wh.quantity.toLocaleString()}
                {wh.reserved ? (
                  <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                    ({wh.reserved} rsv)
                  </span>
                ) : null}
              </span>
            </div>
          ))}
        </div>
      )}

      {onRestock && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onRestock}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <PackagePlus className="size-3.5" aria-hidden />
            Create restock PO
          </button>
        </div>
      )}
    </div>
  )
}
