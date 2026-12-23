"use client"

import * as React from "react"
import {
  createSortedRowModel,
  FlexRender,
  rowSortingFeature,
  sortFn_datetime,
  tableFeatures,
  useTable,
  type Cell,
  type CellData,
  type Column,
  type ColumnDef,
  type Header,
  type HeaderGroup,
  type Row,
  type RowData,
  type SortFn,
  type SortingState,
  type TableFeatures,
} from "@tanstack/react-table"
import { cn } from "cn"
import { ArrowDown, ArrowUp, ChevronsUpDown, X } from "lucide-react"
import { DropdownMenu } from "radix-ui"

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })

const sortByLanguage: SortFn<TableFeatures, RowData> = (a, b, columnId) =>
  collator.compare(String(a.getValue(columnId) ?? ""), String(b.getValue(columnId) ?? ""))

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortByLanguage, datetime: sortFn_datetime, text: sortByLanguage },
})

type Features = typeof features

export type TableColumn<Data extends RowData> = ColumnDef<Features, Data>

type TableContextValue = {
  headerGroups: HeaderGroup<Features, RowData>[]
  rows: Row<Features, RowData>[]
  columnCount: number
}

const TableContext = React.createContext<TableContextValue | null>(null)

function useTableContext() {
  const context = React.useContext(TableContext)
  if (!context) throw new Error("Table parts must be rendered inside TableProvider.")
  return context
}

export type TableProviderProps<Data extends RowData> = {
  columns: TableColumn<Data>[]
  data: Data[]
  getRowId?: (row: Data) => string
  defaultSorting?: SortingState
  children: React.ReactNode
  className?: string
}

export function TableProvider<Data extends RowData>({
  columns,
  data,
  getRowId,
  defaultSorting = [],
  children,
  className,
}: TableProviderProps<Data>) {
  const [sorting, setSorting] = React.useState<SortingState>(defaultSorting)
  const table = useTable({
    features,
    columns,
    data,
    getRowId,
    state: { sorting },
    onSortingChange: setSorting,
  })

  return (
    <TableContext.Provider
      value={{
        headerGroups: table.getHeaderGroups() as unknown as HeaderGroup<Features, RowData>[],
        rows: table.getRowModel().rows as unknown as Row<Features, RowData>[],
        columnCount: table.getAllLeafColumns().length,
      }}
    >
      <div
        data-slot="table"
        className="w-full overflow-x-auto rounded-xl border bg-card text-card-foreground"
      >
        <table className={cn("w-full text-sm", className)}>{children}</table>
      </div>
    </TableContext.Provider>
  )
}

export function TableHeader({
  children,
  className,
}: {
  children: (props: { headerGroup: HeaderGroup<Features, RowData> }) => React.ReactNode
  className?: string
}) {
  const { headerGroups } = useTableContext()
  return (
    <thead className={cn("bg-muted/60", className)}>
      {headerGroups.map((headerGroup) => (
        <React.Fragment key={headerGroup.id}>{children({ headerGroup })}</React.Fragment>
      ))}
    </thead>
  )
}

export function TableHeaderGroup({
  headerGroup,
  children,
  className,
}: {
  headerGroup: HeaderGroup<Features, RowData>
  children: (props: { header: Header<Features, RowData> }) => React.ReactNode
  className?: string
}) {
  return (
    <tr className={cn("border-b", className)}>
      {headerGroup.headers.map((header) => (
        <React.Fragment key={header.id}>{children({ header })}</React.Fragment>
      ))}
    </tr>
  )
}

export function TableHead({
  header,
  className,
}: {
  header: Header<Features, RowData>
  className?: string
}) {
  const direction = header.column.getIsSorted()
  return (
    <th
      scope="col"
      colSpan={header.colSpan}
      aria-sort={direction ? (direction === "asc" ? "ascending" : "descending") : undefined}
      className={cn("h-11 px-4 text-left font-medium whitespace-nowrap", className)}
    >
      {header.isPlaceholder ? null : <FlexRender header={header} />}
    </th>
  )
}

const sortItemClass =
  "flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent [&_svg]:size-4"

export function TableColumnHeader<Data extends RowData, Value extends CellData>({
  column,
  title,
  labels = { ascending: "Ascending", descending: "Descending", clear: "Clear sorting" },
  className,
}: {
  column: Column<Features, Data, Value>
  title: string
  labels?: { ascending: string; descending: string; clear: string }
  className?: string
}) {
  if (!column.getCanSort()) return <span className={className}>{title}</span>
  const direction = column.getIsSorted()
  const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ChevronsUpDown

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={cn(
          "-ml-2 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 font-medium transition-colors hover:bg-accent data-[state=open]:bg-accent",
          className
        )}
      >
        {title}
        <Icon aria-hidden className={cn("size-3.5", !direction && "text-muted-foreground")} />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-40 rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          <DropdownMenu.Item className={sortItemClass} onSelect={() => column.toggleSorting(false)}>
            <ArrowUp aria-hidden />
            {labels.ascending}
          </DropdownMenu.Item>
          <DropdownMenu.Item className={sortItemClass} onSelect={() => column.toggleSorting(true)}>
            <ArrowDown aria-hidden />
            {labels.descending}
          </DropdownMenu.Item>
          {direction && (
            <DropdownMenu.Item className={sortItemClass} onSelect={() => column.clearSorting()}>
              <X aria-hidden />
              {labels.clear}
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function TableBody({
  children,
  emptyMessage = "No results.",
  className,
}: {
  children: (props: { row: Row<Features, RowData> }) => React.ReactNode
  emptyMessage?: React.ReactNode
  className?: string
}) {
  const { rows, columnCount } = useTableContext()
  return (
    <tbody className={cn("divide-y", className)}>
      {rows.map((row) => (
        <React.Fragment key={row.id}>{children({ row })}</React.Fragment>
      ))}
      {!rows.length && (
        <tr>
          <td colSpan={columnCount} className="h-28 text-center text-muted-foreground">
            {emptyMessage}
          </td>
        </tr>
      )}
    </tbody>
  )
}

export function TableRow({
  row,
  children,
  className,
}: {
  row: Row<Features, RowData>
  children: (props: { cell: Cell<Features, RowData> }) => React.ReactNode
  className?: string
}) {
  return (
    <tr className={cn("transition-colors hover:bg-muted/60", className)}>
      {row.getAllCells().map((cell) => (
        <React.Fragment key={cell.id}>{children({ cell })}</React.Fragment>
      ))}
    </tr>
  )
}

export function TableCell({
  cell,
  className,
}: {
  cell: Cell<Features, RowData>
  className?: string
}) {
  return (
    <td className={cn("h-12 px-4", className)}>
      <FlexRender cell={cell} />
    </td>
  )
}
