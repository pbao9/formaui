"use client"

import * as React from "react"
import { cn } from "cn"
import {
  ChevronRight,
  File,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  LayoutGrid,
  List,
  Search,
  Trash2,
} from "lucide-react"

export type FileItem = {
  id: string
  name: string
  type: "folder" | "file"
  parentId: string | null
  size?: number
}

export type FileManagerProps = Omit<React.ComponentProps<"div">, "onSelect"> & {
  items: FileItem[]
  rootLabel?: string
  onOpen?: (file: FileItem) => void
  onDelete?: (ids: string[]) => void
}

const kinds = [
  { pattern: /\.pdf$/i, icon: FileText, tint: "bg-red-500/12 text-red-700 dark:text-red-300" },
  {
    pattern: /\.(xlsx?|csv)$/i,
    icon: FileSpreadsheet,
    tint: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
  {
    pattern: /\.(png|jpe?g|gif|webp|svg)$/i,
    icon: FileImage,
    tint: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
  },
]

function appearanceOf(item: FileItem) {
  if (item.type === "folder") return { icon: Folder, tint: "bg-primary/12 text-primary" }
  return (
    kinds.find((kind) => kind.pattern.test(item.name)) ?? {
      icon: File,
      tint: "bg-muted text-muted-foreground",
    }
  )
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function FileManager({
  items,
  rootLabel = "Files",
  onOpen,
  onDelete,
  className,
  ...props
}: FileManagerProps) {
  const [folderId, setFolderId] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  const [grid, setGrid] = React.useState(false)
  const [selected, setSelected] = React.useState<string[]>([])

  const path: FileItem[] = []
  for (
    let current = items.find((item) => item.id === folderId);
    current;
    current = items.find((item) => item.id === current!.parentId)
  ) {
    path.unshift(current)
  }

  const needle = query.trim().toLocaleLowerCase("vi")
  const visible = items
    .filter((item) =>
      needle ? item.name.toLocaleLowerCase("vi").includes(needle) : item.parentId === folderId
    )
    .sort(
      (a, b) =>
        Number(a.type === "file") - Number(b.type === "file") || a.name.localeCompare(b.name, "vi")
    )

  const openFolder = (id: string | null) => {
    setFolderId(id)
    setQuery("")
    setSelected([])
  }

  return (
    <div
      data-slot="file-manager"
      className={cn("w-full overflow-hidden rounded-2xl border bg-card text-sm shadow-[0_1px_2px_oklch(0.2_0.03_262/0.05),0_8px_24px_-16px_oklch(0.2_0.03_262/0.18)]", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 border-b bg-muted/50 p-2">
        <nav aria-label="Folder path" className="flex min-w-0 flex-1 flex-wrap items-center">
          {[null, ...path].map((folder, index) => (
            <React.Fragment key={folder?.id ?? "root"}>
              {index > 0 && <ChevronRight aria-hidden className="size-4 text-muted-foreground" />}
              <button
                type="button"
                onClick={() => openFolder(folder?.id ?? null)}
                className="cursor-pointer rounded-md px-2 py-1 font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {folder?.name ?? rootLabel}
              </button>
            </React.Fragment>
          ))}
        </nav>
        <span className="flex h-9 items-center gap-2 rounded-lg border border-input bg-card px-2 focus-within:border-ring">
          <Search aria-hidden className="size-4 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search files"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-32 bg-transparent outline-none"
          />
        </span>
        <button
          type="button"
          aria-label={grid ? "Show as list" : "Show as grid"}
          onClick={() => setGrid(!grid)}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {grid ? <List className="size-4" /> : <LayoutGrid className="size-4" />}
        </button>
        {onDelete && (
          <button
            type="button"
            aria-label={`Delete ${selected.length} selected`}
            disabled={selected.length === 0}
            onClick={() => {
              onDelete(selected)
              setSelected([])
            }}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="p-8 text-center text-muted-foreground">Nothing here.</p>
      ) : (
        <ul className={cn("p-2", grid && "grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2")}>
          {visible.map((item) => {
            const { icon: Icon, tint } = appearanceOf(item)
            return (
              <li
                key={item.id}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-2 py-0.5 hover:bg-accent",
                  grid && "flex-col border pt-4 pb-2",
                  selected.includes(item.id) && "bg-accent"
                )}
              >
                <input
                  type="checkbox"
                  aria-label={`Select ${item.name}`}
                  checked={selected.includes(item.id)}
                  onChange={(event) =>
                    setSelected(
                      event.target.checked
                        ? [...selected, item.id]
                        : selected.filter((id) => id !== item.id)
                    )
                  }
                  className={cn("size-4 accent-primary", grid && "absolute top-2 left-2")}
                />
                <button
                  type="button"
                  onClick={() => (item.type === "folder" ? openFolder(item.id) : onOpen?.(item))}
                  className={cn(
                    "flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    grid && "w-full flex-col gap-2 text-center"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid shrink-0 place-items-center rounded-lg",
                      grid ? "size-12" : "size-8",
                      tint
                    )}
                  >
                    <Icon className={grid ? "size-6" : "size-4"} />
                  </span>
                  <span className="w-full min-w-0 flex-1 truncate">{item.name}</span>
                  {item.size !== undefined && (
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatSize(item.size)}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
