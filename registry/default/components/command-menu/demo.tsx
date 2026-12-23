"use client"

import * as React from "react"
import { Archive, FilePlus, FolderInput, Languages, PanelLeft, Printer } from "lucide-react"

import { Button } from "@/components/ui/button"

import { CommandMenu, CommandMenuDialog, type CommandMenuGroup } from "./command-menu"

const groups: CommandMenuGroup[] = [
  {
    heading: "Document",
    items: [
      { id: "new", label: "New document", icon: <FilePlus />, shortcut: ["N"] },
      {
        id: "move",
        label: "Move to folder",
        icon: <FolderInput />,
        children: [
          {
            heading: "Folders",
            items: [
              { id: "contracts", label: "Contracts" },
              { id: "field-notes", label: "Field notes" },
              { id: "invoices", label: "Invoices" },
            ],
          },
        ],
      },
      {
        id: "print",
        label: "Print",
        icon: <Printer />,
        shortcut: ["P"],
        keywords: ["pdf", "export"],
      },
      { id: "archive", label: "Archive", icon: <Archive /> },
    ],
  },
  {
    heading: "View",
    items: [
      { id: "sidebar", label: "Toggle sidebar", icon: <PanelLeft />, shortcut: ["B"] },
      {
        id: "language",
        label: "Change language",
        icon: <Languages />,
        children: [
          {
            items: [
              { id: "en", label: "English" },
              { id: "vi", label: "Tiếng Việt" },
              { id: "ja", label: "日本語" },
            ],
          },
        ],
      },
    ],
  },
]

export default function CommandMenuDemo() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState<string>()

  return (
    <div className="w-full max-w-md space-y-4">
      <CommandMenu groups={groups} onSelect={(item) => setLast(item.label)} />
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <p aria-live="polite">{last ? `Ran “${last}”` : "Pick a command, or open a submenu."}</p>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Open as dialog
        </Button>
      </div>
      <CommandMenuDialog
        open={open}
        onOpenChange={setOpen}
        hotkey="j"
        groups={groups}
        onSelect={(item) => setLast(item.label)}
      />
    </div>
  )
}
