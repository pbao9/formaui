"use client"

import * as React from "react"
import { cn } from "cn"
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Columns3,
  ListFilter,
  X,
} from "lucide-react"
import { DropdownMenu, Popover } from "radix-ui"

import { Checkbox } from "@/components/forma-ui/checkbox"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "@/components/forma-ui/context-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type CellValue = string | number | Date | null | undefined

export type DataTableColumn<Row> = {
  id: string
  header: string
  value: (row: Row) => CellValue
  cell?: (row: Row) => React.ReactNode
  sortable?: boolean
  hideable?: boolean
  align?: "start" | "end"
  filter?: "text" | "select" | "number" | "date"
  pin?: "start" | "end"
  width?: number
  headerClassName?: string
  cellClassName?: string | ((row: Row) => string | undefined)
}

export type DataTableProps<Row> = {
  data: Row[]
  columns: DataTableColumn<Row>[]
  getRowId: (row: Row) => string
  caption: string
  variant?: "lines" | "striped" | "grid" | "plain"
  density?: "compact" | "default" | "comfortable"
  filterLayout?: "popover" | "row"
  maxHeight?: number | string
  rowClassName?: (row: Row) => string | undefined
  pageSize?: number
  selectable?: boolean
  searchPlaceholder?: string
  emptyMessage?: string
  rowMenu?: (row: Row) => React.ReactNode
  selectionActions?: (rows: Row[], clear: () => void) => React.ReactNode
  className?: string
}

type Sort = { id: string; direction: "ascending" | "descending" }

type ColumnFilter = { text?: string; options?: string[]; min?: string; max?: string }

const selectionWidth = 44
const defaultPinnedWidth = 160

const frameClass = {
  lines: "rounded-xl border bg-card [--surface:var(--card)]",
  striped: "rounded-xl border bg-card [--surface:var(--card)]",
  grid: "rounded-xl border bg-card [--surface:var(--card)]",
  plain: "[--surface:var(--background)]",
}

const cellClass = {
  lines: "border-b",
  striped: "",
  grid: "border-r border-b last:border-r-0",
  plain: "border-b",
}

const rowHeight = { compact: "h-9", default: "h-11", comfortable: "h-14" }

function compareValues(a: CellValue, b: CellValue, direction: Sort["direction"]) {
  if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1
  const order =
    typeof a === "string" && typeof b === "string"
      ? a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      : Number(a) - Number(b)
  return direction === "ascending" ? order : -order
}

function displayValue(value: CellValue) {
  return value instanceof Date ? value.toLocaleDateString("en") : (value ?? "")
}

function nextSort(current: Sort | null, id: string): Sort | null {
  if (current?.id !== id) return { id, direction: "ascending" }
  return current.direction === "ascending" ? { id, direction: "descending" } : null
}

function isActive(filter: ColumnFilter | undefined) {
  return Boolean(filter?.text?.trim() || filter?.options?.length || filter?.min || filter?.max)
}

function toDay(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${year}-${month}-${String(date.getDate()).padStart(2, "0")}`
}

function matchesFilter(value: CellValue, { text, options, min, max }: ColumnFilter) {
  const display = String(displayValue(value))
  if (text?.trim() && !display.toLowerCase().includes(text.trim().toLowerCase())) return false
  if (options?.length && !options.includes(display)) return false
  if (!min && !max) return true
  if (value == null) return false
  if (value instanceof Date) {
    const day = toDay(value)
    return (!min || day >= min) && (!max || day <= max)
  }
  return (!min || Number(value) >= Number(min)) && (!max || Number(value) <= Number(max))
}

function describeFilter({ text, options, min, max }: ColumnFilter) {
  if (options?.length)
    return options.length === 1 ? options[0] || "Empty" : `${options.length} selected`
  if (min && max) return `${min} – ${max}`
  if (min) return `From ${min}`
  if (max) return `Up to ${max}`
  return text?.trim() || "All"
}

type HeaderFilterProps = {
  label: string
  type: NonNullable<DataTableColumn<unknown>["filter"]>
  layout: "popover" | "row"
  options: string[]
  value: ColumnFilter
  onChange: (value: ColumnFilter) => void
}

function HeaderFilter({ label, type, layout, options, value, onChange }: HeaderFilterProps) {
  const active = isActive(value)
  const chosen = value.options ?? []

  const textField = (
    <Input
      type="search"
      aria-label={`Filter ${label}`}
      placeholder={layout === "row" ? "Filter" : `Filter ${label.toLowerCase()}`}
      value={value.text ?? ""}
      onChange={(event) => onChange({ text: event.target.value })}
      className={cn("bg-card font-normal", layout === "row" && "h-8 min-w-24 px-2")}
    />
  )

  if (type === "text" && layout === "row") return textField

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Filter ${label}${active ? `, ${describeFilter(value)}` : ""}`}
        data-active={active || undefined}
        className={cn(
          "inline-flex shrink-0 items-center transition-colors hover:bg-accent",
          layout === "row"
            ? "h-8 w-full min-w-24 justify-between gap-1.5 rounded-md border border-input bg-card px-2 text-sm font-normal text-muted-foreground data-active:text-foreground"
            : "size-7 justify-center rounded-md text-muted-foreground data-active:bg-primary data-active:text-primary-foreground data-[state=open]:not-data-active:bg-accent"
        )}
      >
        {layout === "row" ? (
          <>
            <span className="truncate">{describeFilter(value)}</span>
            <ChevronDown className="size-3.5 shrink-0" aria-hidden />
          </>
        ) : (
          <ListFilter className="size-3.5" aria-hidden />
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          aria-label={`Filter ${label}`}
          className="z-50 w-60 rounded-xl border bg-popover p-2 text-sm text-popover-foreground shadow-lg outline-none"
        >
          {type === "text" && textField}
          {type === "select" && (
            <div role="group" aria-label={label} className="max-h-60 overflow-y-auto">
              {options.map((option) => (
                <label
                  key={option}
                  className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 hover:bg-accent"
                >
                  <Checkbox
                    className="after:hidden"
                    checked={chosen.includes(option)}
                    onCheckedChange={(checked) =>
                      onChange({
                        options:
                          checked === true
                            ? [...chosen, option]
                            : chosen.filter((entry) => entry !== option),
                      })
                    }
                  />
                  {option || "Empty"}
                </label>
              ))}
            </div>
          )}
          {(type === "number" || type === "date") && (
            <div className={cn("grid gap-2", type === "number" && "grid-cols-2")}>
              {(["min", "max"] as const).map((bound) => (
                <label key={bound} className="space-y-1 text-xs text-muted-foreground">
                  <span>{bound === "min" ? "From" : "To"}</span>
                  <Input
                    type={type}
                    step={type === "number" ? "any" : undefined}
                    value={value[bound] ?? ""}
                    onChange={(event) => onChange({ ...value, [bound]: event.target.value })}
                    className="text-foreground"
                  />
                </label>
              ))}
            </div>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 w-full"
            disabled={!active}
            onClick={() => onChange({})}
          >
            Clear
          </Button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

export function DataTable<Row>({
  data,
  columns,
  getRowId,
  caption,
  variant = "lines",
  density = "default",
  filterLayout = "popover",
  maxHeight,
  rowClassName,
  pageSize = 8,
  selectable = true,
  searchPlaceholder = "Filter rows",
  emptyMessage = "No rows match this filter.",
  rowMenu,
  selectionActions,
  className,
}: DataTableProps<Row>) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<Sort | null>(null)
  const [requestedPage, setPage] = React.useState(0)
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set())
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(new Set())
  const [filters, setFilters] = React.useState<Record<string, ColumnFilter>>({})

  const [menuTarget, setMenuTarget] = React.useState<Row | null>(null)
  const [menuOpen, setMenuOpen] = React.useState(false)

  const rows = React.useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filteredColumns = columns.filter((column) => isActive(filters[column.id]))
    const filtered = data.filter(
      (row) =>
        filteredColumns.every((column) => matchesFilter(column.value(row), filters[column.id])) &&
        (!needle ||
          columns.some((column) =>
            String(displayValue(column.value(row)))
              .toLowerCase()
              .includes(needle)
          ))
    )
    const sortColumn = columns.find((column) => column.id === sort?.id)
    if (!sort || !sortColumn) return filtered
    return [...filtered].sort((a, b) =>
      compareValues(sortColumn.value(a), sortColumn.value(b), sort.direction)
    )
  }, [data, columns, filters, query, sort])

  const filterOptions = React.useMemo(
    () =>
      new Map(
        columns
          .filter((column) => column.filter === "select")
          .map((column) => [
            column.id,
            [...new Set(data.map((row) => String(displayValue(column.value(row)))))].sort((a, b) =>
              compareValues(a, b, "ascending")
            ),
          ])
      ),
    [data, columns]
  )

  const shown = columns.filter((column) => !hidden.has(column.id))
  const pinnedStart = shown.filter((column) => column.pin === "start")
  const pinnedEnd = shown.filter((column) => column.pin === "end")
  const visibleColumns = [...pinnedStart, ...shown.filter((column) => !column.pin), ...pinnedEnd]
  const activeFilters = columns.filter((column) => isActive(filters[column.id])).length
  const hasFilterRow = filterLayout === "row" && visibleColumns.some((column) => column.filter)
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const page = Math.min(requestedPage, pageCount - 1)
  const pageRows = rows.slice(page * pageSize, (page + 1) * pageSize)
  const pageIds = pageRows.map(getRowId)
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length
  const selectedRows = data.filter((row) => selected.has(getRowId(row)))

  const menuRowId = menuTarget && getRowId(menuTarget)
  const menuRow = data.find((row) => getRowId(row) === menuRowId) ?? menuTarget

  const toggle = (current: ReadonlySet<string>, ids: string[], on: boolean) => {
    const next = new Set(current)
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)))
    return next
  }

  const pinnedWidth = (pinned: DataTableColumn<Row>[]) =>
    pinned.reduce((total, column) => total + (column.width ?? defaultPinnedWidth), 0)

  const columnStyle = (column: DataTableColumn<Row>): React.CSSProperties | undefined => {
    const width = column.width ?? (column.pin && defaultPinnedWidth)
    if (!width) return undefined
    const size = { width, minWidth: width, maxWidth: width }
    if (column.pin === "start") {
      const before = pinnedStart.slice(0, pinnedStart.indexOf(column))
      return { ...size, left: pinnedWidth(before) + (selectable ? selectionWidth : 0) }
    }
    if (column.pin === "end") {
      return { ...size, right: pinnedWidth(pinnedEnd.slice(pinnedEnd.indexOf(column) + 1)) }
    }
    return size
  }

  const pinClass = (column: DataTableColumn<Row>) =>
    cn(
      column.pin === "start" && "sticky z-10",
      column.pin === "end" && "@lg:sticky @lg:z-10",
      variant !== "grid" && column === pinnedStart.at(-1) && "shadow-[1px_0_0_var(--border)]",
      column === pinnedEnd[0] && "shadow-[-1px_0_0_var(--border)]"
    )

  const selectionClass = cn("px-3", pinnedStart.length > 0 && "sticky left-0 z-10")
  const selectionStyle = { width: selectionWidth, minWidth: selectionWidth }
  const headCellClass = cn("bg-(--head)", cellClass[variant], variant === "striped" && "border-b")

  const renderFilter = (column: DataTableColumn<Row>) =>
    column.filter && (
      <HeaderFilter
        label={column.header}
        type={column.filter}
        layout={filterLayout}
        options={filterOptions.get(column.id) ?? []}
        value={filters[column.id] ?? {}}
        onChange={(value) => {
          setFilters((current) => ({ ...current, [column.id]: value }))
          setPage(0)
        }}
      />
    )

  const body = (
    <tbody className="[&>tr:last-child>td]:border-b-0">
      {pageRows.map((row) => {
        const id = getRowId(row)
        const isSelected = selected.has(id)
        return (
          <tr
            key={id}
            data-selected={isSelected || undefined}
            data-menu-open={(menuOpen && id === menuRowId) || undefined}
            tabIndex={rowMenu && !selectable ? 0 : undefined}
            onContextMenu={rowMenu && (() => setMenuTarget(row))}
            onPointerDown={
              rowMenu &&
              ((event) => {
                if (event.pointerType !== "mouse") setMenuTarget(row)
              })
            }
            className={cn(
              "[--row:var(--surface)] hover:[--row:color-mix(in_oklab,var(--muted)_80%,var(--surface))] data-menu-open:[--row:var(--accent)] data-selected:[--row:var(--accent)]",
              variant === "striped" &&
                "even:[--row:color-mix(in_oklab,var(--muted)_50%,var(--surface))]",
              rowClassName?.(row)
            )}
          >
            {selectable && (
              <td
                style={selectionStyle}
                className={cn(
                  "bg-(--row) transition-colors",
                  cellClass[variant],
                  selectionClass
                )}
              >
                <Checkbox
                  aria-label={`Select row ${id}`}
                  size={density === "compact" ? "sm" : "default"}
                  checked={isSelected}
                  onCheckedChange={(checked) =>
                    setSelected((current) => toggle(current, [id], checked === true))
                  }
                />
              </td>
            )}
            {visibleColumns.map((column) => (
              <td
                key={column.id}
                style={columnStyle(column)}
                className={cn(
                  "truncate bg-(--row) px-3 transition-colors",
                  rowHeight[density],
                  cellClass[variant],
                  pinClass(column),
                  column.align === "end" && "text-right tabular-nums",
                  typeof column.cellClassName === "function"
                    ? column.cellClassName(row)
                    : column.cellClassName
                )}
              >
                {column.cell ? column.cell(row) : displayValue(column.value(row))}
              </td>
            ))}
          </tr>
        )
      })}
      {!pageRows.length && (
        <tr>
          <td
            colSpan={visibleColumns.length + Number(selectable)}
            className="h-28 text-center text-muted-foreground"
          >
            {emptyMessage}
          </td>
        </tr>
      )}
    </tbody>
  )

  return (
    <div data-slot="data-table" className={cn("w-full space-y-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(0)
          }}
          className="w-64 max-w-full bg-card"
        />
        {activeFilters > 0 && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setFilters({})
              setPage(0)
            }}
          >
            <X aria-hidden />
            Clear {activeFilters} {activeFilters === 1 ? "filter" : "filters"}
          </Button>
        )}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm font-medium transition-colors hover:bg-accent">
            <Columns3 className="size-4" aria-hidden />
            Columns
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-44 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg"
            >
              {columns
                .filter((column) => column.hideable !== false)
                .map((column) => (
                  <DropdownMenu.CheckboxItem
                    key={column.id}
                    checked={!hidden.has(column.id)}
                    onCheckedChange={(checked) =>
                      setHidden((current) => toggle(current, [column.id], !checked))
                    }
                    onSelect={(event) => event.preventDefault()}
                    className="relative flex cursor-default items-center rounded-lg py-1.5 pr-3 pl-8 text-sm outline-none data-highlighted:bg-accent"
                  >
                    <DropdownMenu.ItemIndicator className="absolute left-2.5">
                      <Check className="size-3.5" aria-hidden />
                    </DropdownMenu.ItemIndicator>
                    {column.header}
                  </DropdownMenu.CheckboxItem>
                ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        style={{ maxHeight }}
        className={cn("@container overflow-auto text-card-foreground", frameClass[variant])}
      >
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead
            className={cn(
              "sticky top-0 z-20",
              variant === "plain"
                ? "[--head:var(--surface)]"
                : "[--head:color-mix(in_oklab,var(--muted)_60%,var(--surface))]"
            )}
          >
            <tr>
              {selectable && (
                <th
                  scope="col"
                  rowSpan={hasFilterRow ? 2 : undefined}
                  style={selectionStyle}
                  className={cn(headCellClass, selectionClass)}
                >
                  <Checkbox
                    aria-label="Select all rows on this page"
                    size={density === "compact" ? "sm" : "default"}
                    disabled={!pageIds.length}
                    checked={
                      pageIds.length > 0 && selectedOnPage === pageIds.length
                        ? true
                        : selectedOnPage > 0 && "indeterminate"
                    }
                    onCheckedChange={(checked) =>
                      setSelected((current) => toggle(current, pageIds, checked === true))
                    }
                  />
                </th>
              )}
              {visibleColumns.map((column) => {
                const direction = sort?.id === column.id ? sort.direction : undefined
                const SortIcon =
                  direction === "ascending" ? ArrowUp : direction ? ArrowDown : ChevronsUpDown
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={column.sortable === false ? undefined : (direction ?? "none")}
                    style={columnStyle(column)}
                    className={cn(
                      "h-10 px-3 text-left font-medium whitespace-nowrap",
                      headCellClass,
                      hasFilterRow && "border-b-0",
                      pinClass(column),
                      column.align === "end" && "text-right",
                      column.headerClassName
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-1",
                        column.align === "end" && "justify-end"
                      )}
                    >
                      {column.sortable === false ? (
                        column.header
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSort((current) => nextSort(current, column.id))}
                          className="-mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 hover:bg-accent"
                        >
                          {column.header}
                          <SortIcon
                            aria-hidden
                            className={cn("size-3.5", !direction && "text-muted-foreground")}
                          />
                        </button>
                      )}
                      {filterLayout === "popover" && renderFilter(column)}
                    </div>
                  </th>
                )
              })}
            </tr>
            {hasFilterRow && (
              <tr>
                {visibleColumns.map((column) => (
                  <td
                    key={column.id}
                    style={columnStyle(column)}
                    className={cn("px-2 pb-2", headCellClass, pinClass(column))}
                  >
                    {renderFilter(column)}
                  </td>
                ))}
              </tr>
            )}
          </thead>
          {rowMenu ? (
            <ContextMenu onOpenChange={setMenuOpen}>
              {React.createElement(
                ContextMenuTrigger,
                { asChild: true, disabled: !pageRows.length },
                body
              )}
              <ContextMenuContent>{menuRow && rowMenu(menuRow)}</ContextMenuContent>
            </ContextMenu>
          ) : (
            body
          )}
        </table>
      </div>

      <div className="flex min-h-9 flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <p aria-live="polite">
          {selectedRows.length > 0
            ? `${selectedRows.length} selected`
            : `${rows.length} ${rows.length === 1 ? "row" : "rows"}`}
        </p>
        {selectedRows.length > 0 && selectionActions?.(selectedRows, () => setSelected(new Set()))}
        <div className="ml-auto flex items-center gap-2">
          <span className="tabular-nums">
            Page {page + 1} of {pageCount}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= pageCount - 1}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
