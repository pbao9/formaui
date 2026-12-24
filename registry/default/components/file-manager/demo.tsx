"use client"

import * as React from "react"

import { FileManager, type FileItem } from "./file-manager"

const initial: FileItem[] = [
  { id: "contracts", name: "Hợp đồng", type: "folder", parentId: null },
  { id: "designs", name: "Designs", type: "folder", parentId: null },
  { id: "readme", name: "README.md", type: "file", parentId: null, size: 4200 },
  { id: "quote", name: "Báo giá.xlsx", type: "file", parentId: null, size: 88000 },
  { id: "nda", name: "NDA.pdf", type: "file", parentId: "contracts", size: 240000 },
  { id: "home", name: "home.png", type: "file", parentId: "designs", size: 1800000 },
]

export default function FileManagerDemo() {
  const [items, setItems] = React.useState(initial)
  const [opened, setOpened] = React.useState("")

  return (
    <div className="w-full max-w-2xl space-y-2">
      <FileManager
        items={items}
        onOpen={(file) => setOpened(file.name)}
        onDelete={(ids) =>
          setItems(items.filter((item) => !ids.includes(item.id) && !ids.includes(item.parentId ?? "")))
        }
      />
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {opened && `Opened ${opened}`}
      </p>
    </div>
  )
}
