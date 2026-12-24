"use client"

import * as React from "react"
import {
  ChevronDown,
  Copy,
  CreditCard,
  FileText,
  FolderPlus,
  LogOut,
  Pencil,
  Settings,
  Trash2,
  Upload,
  User,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu"

const trigger =
  "group inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-input bg-card px-4 text-sm font-medium hover:bg-accent"

const creations = [
  { icon: FileText, title: "Document", hint: "Start from a blank page", tile: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
  { icon: FolderPlus, title: "Folder", hint: "Group related pages", tile: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { icon: Upload, title: "Import", hint: "Markdown, CSV or HTML", tile: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
]

function Trigger({ children }: { children: string }) {
  return (
    <DropdownMenuTrigger className={trigger}>
      {children}
      <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" aria-hidden />
    </DropdownMenuTrigger>
  )
}

export default function DropdownMenuDemo() {
  const [pinned, setPinned] = React.useState(true)
  const [last, setLast] = React.useState("Open a menu to act on this page.")

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 rounded-3xl bg-gradient-to-br from-indigo-200 via-sky-100 to-emerald-200 p-8 dark:from-slate-900 dark:via-indigo-950 dark:to-emerald-950">
      <div className="flex flex-wrap justify-center gap-3">
        <DropdownMenu>
          <Trigger>Page options</Trigger>
          <DropdownMenuContent arrow>
            <DropdownMenuItem shortcut="R" onSelect={() => setLast("Renaming the page.")}>
              <Pencil aria-hidden />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem shortcut="⌘D" onSelect={() => setLast("Made a copy.")}>
              <Copy aria-hidden />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Sidebar</DropdownMenuLabel>
            <DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
              Pin to the top
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={() => setLast("Moved to the bin.")}>
              <Trash2 aria-hidden />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Trigger>Create new</Trigger>
          <DropdownMenuContent arrow className="w-72 rounded-2xl">
            {creations.map(({ icon: Icon, title, hint, tile }) => (
              <DropdownMenuItem key={title} className="gap-3 py-2" onSelect={() => setLast(`${title} selected.`)}>
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tile}`}>
                  <Icon aria-hidden />
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="block text-xs text-muted-foreground">{hint}</span>
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Trigger>Account</Trigger>
          <DropdownMenuContent arrow finish="glass" className="w-60 rounded-2xl">
            <div className="flex items-center gap-3 px-2.5 py-2">
              <div aria-hidden className="size-9 rounded-full bg-[url(/avatars/saralind.svg)] bg-cover bg-center" />
              <div className="text-sm">
                <p className="font-semibold">Sara Lind</p>
                <p className="text-xs text-muted-foreground">sara@example.com</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setLast("Opening the profile.")}>
              <User aria-hidden />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLast("Opening billing.")}>
              <CreditCard aria-hidden />
              Billing
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setLast("Signed out.")}>
              <LogOut aria-hidden />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <Trigger>View</Trigger>
          <DropdownMenuContent arrow finish="dark">
            <DropdownMenuItem shortcut="⌘," onSelect={() => setLast("Opening settings.")}>
              <Settings aria-hidden />
              Settings
            </DropdownMenuItem>
            <DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
              Show sidebar
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last}
      </p>
    </div>
  )
}
