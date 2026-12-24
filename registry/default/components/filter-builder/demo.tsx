"use client"

import * as React from "react"

import { applyFilters, FilterBuilder, type Filter } from "./filter-builder"

const orders = [
  { customer: "Nguyễn An", total: 120, status: "Paid" },
  { customer: "Trần Bình", total: 480, status: "Pending" },
  { customer: "Lê Chi", total: 75, status: "Paid" },
  { customer: "Đỗ Dung", total: 310, status: "Refunded" },
]

const fields = [
  { id: "customer", label: "Customer" },
  { id: "total", label: "Total", type: "number" as const },
  { id: "status", label: "Status", type: "select" as const, options: ["Paid", "Pending", "Refunded"] },
]

export default function FilterBuilderDemo() {
  const [filters, setFilters] = React.useState<Filter[]>([
    { id: "first", field: "total", operator: "gt", value: "100" },
  ])

  return (
    <div className="w-full max-w-lg space-y-4">
      <FilterBuilder fields={fields} value={filters} onValueChange={setFilters} />
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card text-sm shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]">
        {applyFilters(orders, filters).map((order) => (
          <li key={order.customer} className="flex justify-between gap-3 px-4 py-2">
            <span className="flex-1">{order.customer}</span>
            <span className="tabular-nums">{order.total}</span>
            <span className="w-20 text-right text-muted-foreground">{order.status}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
