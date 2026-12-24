"use client"

import * as React from "react"
import { cn } from "cn"
import { Plus, X } from "lucide-react"

export type FilterField = {
  id: string
  label: string
  type?: "text" | "number" | "select"
  options?: string[]
}

export type Filter = { id: string; field: string; operator: string; value: string }

const operators = {
  text: { contains: "contains", is: "is", not: "is not" },
  number: { is: "=", gt: ">", lt: "<" },
  select: { is: "is", not: "is not" },
}

const matches: Record<string, (actual: string, expected: string) => boolean> = {
  contains: (actual, expected) => actual.includes(expected),
  is: (actual, expected) => actual === expected,
  not: (actual, expected) => actual !== expected,
  gt: (actual, expected) => Number(actual) > Number(expected),
  lt: (actual, expected) => Number(actual) < Number(expected),
}

export function applyFilters<Row extends Record<string, unknown>>(rows: Row[], filters: Filter[]) {
  const active = filters.filter((filter) => filter.value !== "")
  return rows.filter((row) =>
    active.every((filter) =>
      matches[filter.operator](
        String(row[filter.field] ?? "").toLocaleLowerCase("vi"),
        filter.value.toLocaleLowerCase("vi")
      )
    )
  )
}

const control =
  "h-11 min-w-0 rounded-lg border border-input bg-card px-3 text-sm hover:border-foreground/35 focus:border-ring"
const choice = `${control} appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%23808796%22%20stroke-width=%222%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[length:1rem] bg-[position:right_0.625rem_center] bg-no-repeat pr-9`

export type FilterBuilderProps = {
  fields: FilterField[]
  value: Filter[]
  onValueChange: (filters: Filter[]) => void
  className?: string
}

export function FilterBuilder({ fields, value, onValueChange, className }: FilterBuilderProps) {
  const nextId = React.useRef(0)

  const create = (field: FilterField) => ({
    field: field.id,
    operator: Object.keys(operators[field.type ?? "text"])[0],
    value: "",
  })

  const update = (id: string, patch: Partial<Filter>) =>
    onValueChange(value.map((filter) => (filter.id === id ? { ...filter, ...patch } : filter)))

  return (
    <div data-slot="filter-builder" className={cn("flex w-full flex-col gap-2", className)}>
      {value.map((filter) => {
        const field = fields.find((entry) => entry.id === filter.field) ?? fields[0]
        const type = field.type ?? "text"
        return (
          <div key={filter.id} className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Field"
              value={filter.field}
              onChange={(event) =>
                update(filter.id, create(fields.find((entry) => entry.id === event.target.value)!))
              }
              className={choice}
            >
              {fields.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Condition"
              value={filter.operator}
              onChange={(event) => update(filter.id, { operator: event.target.value })}
              className={choice}
            >
              {Object.entries(operators[type]).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            {type === "select" ? (
              <select
                aria-label="Value"
                value={filter.value}
                onChange={(event) => update(filter.id, { value: event.target.value })}
                className={cn(choice, "flex-1")}
              >
                <option value="">Any</option>
                {field.options?.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input
                aria-label="Value"
                type={type}
                value={filter.value}
                onChange={(event) => update(filter.id, { value: event.target.value })}
                className={cn(control, "flex-1")}
              />
            )}
            <button
              type="button"
              aria-label="Remove filter"
              onClick={() => onValueChange(value.filter((entry) => entry.id !== filter.id))}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-4" />
            </button>
          </div>
        )
      })}
      <button
        type="button"
        onClick={() =>
          onValueChange([...value, { id: `filter-${Date.now()}-${++nextId.current}`, ...create(fields[0]) }])
        }
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent self-start"
      >
        <Plus aria-hidden className="size-4" /> Add filter
      </button>
    </div>
  )
}
