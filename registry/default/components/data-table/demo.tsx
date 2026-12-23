"use client"

import * as React from "react"
import { Archive, Copy, PackageCheck } from "lucide-react"

import {
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
} from "@/components/forma-ui/context-menu"
import { Button } from "@/components/ui/button"

import { DataTable, type DataTableColumn } from "./data-table"

type Shipment = {
  id: string
  destination: string
  carrier: string
  status: "In transit" | "Delivered" | "Held at customs"
  weight: number
  due: Date
  value: number
}

const initialShipments: Shipment[] = [
  ["FR-2041", "Rotterdam", "Maersk", "In transit", 1240, "2026-03-04"],
  ["FR-2042", "Osaka", "ONE", "Delivered", 860, "2026-02-18"],
  ["FR-2043", "Da Nang", "Evergreen", "In transit", 2310, "2026-03-11"],
  ["FR-2044", "Valparaíso", "Hapag-Lloyd", "Held at customs", 540, "2026-02-27"],
  ["FR-2045", "Gdańsk", "Maersk", "Delivered", 1975, "2026-02-09"],
  ["FR-2046", "Mombasa", "CMA CGM", "In transit", 3120, "2026-03-22"],
  ["FR-2047", "Halifax", "ONE", "Held at customs", 415, "2026-03-01"],
  ["FR-2048", "Piraeus", "Evergreen", "Delivered", 1530, "2026-02-14"],
  ["FR-2049", "Busan", "HMM", "In transit", 2765, "2026-03-17"],
  ["FR-2050", "Santos", "Hapag-Lloyd", "In transit", 1890, "2026-03-29"],
  ["FR-2051", "Aarhus", "Maersk", "Delivered", 705, "2026-02-21"],
  ["FR-2052", "Colombo", "CMA CGM", "In transit", 2040, "2026-03-13"],
].map(([id, destination, carrier, status, weight, due]) => ({
  id: String(id),
  destination: String(destination),
  carrier: String(carrier),
  status: status as Shipment["status"],
  weight: Number(weight),
  due: new Date(`${due}T00:00:00`),
  value: Number(weight) * 14 + 3200,
}))

const statusColor: Record<Shipment["status"], string> = {
  "In transit": "bg-cobalt",
  Delivered: "bg-jade",
  "Held at customs": "bg-coral",
}

const columns: DataTableColumn<Shipment>[] = [
  {
    id: "id",
    header: "Shipment",
    value: (row) => row.id,
    hideable: false,
    pin: "start",
    width: 124,
    cellClassName: "font-medium",
  },
  {
    id: "destination",
    header: "Destination",
    value: (row) => row.destination,
    filter: "text",
    width: 170,
  },
  {
    id: "carrier",
    header: "Carrier",
    value: (row) => row.carrier,
    filter: "select",
    width: 150,
  },
  {
    id: "status",
    header: "Status",
    value: (row) => row.status,
    filter: "select",
    width: 180,
    cell: (row) => (
      <span className="inline-flex items-center gap-2">
        <span aria-hidden className={`size-2 rounded-full ${statusColor[row.status]}`} />
        {row.status}
      </span>
    ),
  },
  {
    id: "weight",
    header: "Weight",
    align: "end",
    value: (row) => row.weight,
    filter: "number",
    width: 150,
    cell: (row) => `${row.weight.toLocaleString("en")} kg`,
  },
  {
    id: "due",
    header: "Due",
    align: "end",
    value: (row) => row.due,
    filter: "date",
    width: 140,
    cell: (row) => row.due.toLocaleDateString("en", { day: "numeric", month: "short" }),
  },
  {
    id: "value",
    header: "Value",
    align: "end",
    value: (row) => row.value,
    pin: "end",
    width: 116,
    cell: (row) => `$${row.value.toLocaleString("en")}`,
  },
]

const variants = ["lines", "striped", "grid", "plain"] as const
const densities = ["compact", "default", "comfortable"] as const
const filterLayouts = ["popover", "row"] as const

function Choice<Value extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly Value[]
  value: Value
  onChange: (value: Value) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      <span className="mr-1 text-xs text-muted-foreground">{label}</span>
      {options.map((option) => (
        <Button
          key={option}
          size="xs"
          variant={option === value ? "secondary" : "ghost"}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="capitalize"
        >
          {option}
        </Button>
      ))}
    </div>
  )
}

export default function DataTableDemo() {
  const [shipments, setShipments] = React.useState(initialShipments)
  const [variant, setVariant] = React.useState<(typeof variants)[number]>("lines")
  const [density, setDensity] = React.useState<(typeof densities)[number]>("default")
  const [filterLayout, setFilterLayout] = React.useState<(typeof filterLayouts)[number]>("popover")

  const archive = (rows: Shipment[]) => {
    const ids = new Set(rows.map((row) => row.id))
    setShipments((current) => current.filter((row) => !ids.has(row.id)))
  }

  return (
    <div className="w-full max-w-4xl min-w-0 space-y-4">
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Choice label="Variant" options={variants} value={variant} onChange={setVariant} />
        <Choice label="Density" options={densities} value={density} onChange={setDensity} />
        <Choice
          label="Filters"
          options={filterLayouts}
          value={filterLayout}
          onChange={setFilterLayout}
        />
      </div>
      <DataTable
        caption="Freight shipments"
        data={shipments}
        columns={columns}
        getRowId={(row) => row.id}
        variant={variant}
        density={density}
        filterLayout={filterLayout}
        maxHeight={360}
        pageSize={10}
        searchPlaceholder="Search shipments"
        rowMenu={(row) => (
          <>
            <ContextMenuLabel>{row.id}</ContextMenuLabel>
            <ContextMenuItem onSelect={() => navigator.clipboard?.writeText(row.id)}>
              <Copy aria-hidden />
              Copy shipment number
            </ContextMenuItem>
            <ContextMenuItem
              disabled={row.status === "Delivered"}
              onSelect={() =>
                setShipments((current) =>
                  current.map((entry) =>
                    entry.id === row.id ? { ...entry, status: "Delivered" } : entry
                  )
                )
              }
            >
              <PackageCheck aria-hidden />
              Mark as delivered
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem tone="danger" onSelect={() => archive([row])}>
              <Archive aria-hidden />
              Archive
            </ContextMenuItem>
          </>
        )}
        selectionActions={(rows, clear) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              archive(rows)
              clear()
            }}
          >
            Archive
          </Button>
        )}
      />
    </div>
  )
}
