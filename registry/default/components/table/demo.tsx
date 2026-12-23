"use client"

import {
  TableBody,
  TableCell,
  TableColumnHeader,
  TableHead,
  TableHeader,
  TableHeaderGroup,
  TableProvider,
  TableRow,
  type TableColumn,
} from "./table"

type Release = { id: string; title: string; artist: string; pressed: Date; copies: number }

const releases: Release[] = [
  {
    id: "FM-01",
    title: "Low Tide",
    artist: "Mara Quill",
    pressed: new Date(2026, 1, 6),
    copies: 500,
  },
  {
    id: "FM-02",
    title: "Đêm Hà Nội",
    artist: "Trio Lam",
    pressed: new Date(2026, 3, 18),
    copies: 1200,
  },
  {
    id: "FM-03",
    title: "Copper Wire",
    artist: "Osei & Lund",
    pressed: new Date(2025, 10, 2),
    copies: 300,
  },
  {
    id: "FM-04",
    title: "Second Harvest",
    artist: "Ines Varga",
    pressed: new Date(2026, 6, 25),
    copies: 850,
  },
  {
    id: "FM-05",
    title: "Paper Boats",
    artist: "Mara Quill",
    pressed: new Date(2025, 7, 14),
    copies: 2000,
  },
]

const columns: TableColumn<Release>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => <TableColumnHeader column={column} title="Title" />,
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.title}</p>
        <p className="text-xs text-muted-foreground">{row.original.id}</p>
      </div>
    ),
  },
  {
    accessorKey: "artist",
    header: ({ column }) => <TableColumnHeader column={column} title="Artist" />,
  },
  {
    accessorKey: "pressed",
    header: ({ column }) => <TableColumnHeader column={column} title="Pressed" />,
    cell: ({ row }) =>
      row.original.pressed.toLocaleDateString("en", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
  },
  {
    accessorKey: "copies",
    header: ({ column }) => <TableColumnHeader column={column} title="Copies" />,
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.copies.toLocaleString("en")}</span>
    ),
  },
]

export default function TableDemo() {
  return (
    <div className="w-full max-w-3xl min-w-0">
      <TableProvider columns={columns} data={releases} getRowId={(release) => release.id}>
        <TableHeader>
          {({ headerGroup }) => (
            <TableHeaderGroup headerGroup={headerGroup}>
              {({ header }) => <TableHead header={header} />}
            </TableHeaderGroup>
          )}
        </TableHeader>
        <TableBody>
          {({ row }) => (
            <TableRow row={row}>
              {({ cell }) => <TableCell cell={cell} className="py-2.5 whitespace-nowrap" />}
            </TableRow>
          )}
        </TableBody>
      </TableProvider>
    </div>
  )
}
