"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog"

const trigger =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"

const examples = [
  { tone: "danger", label: "Delete project", title: "Delete this project?", text: "Files and history go with it. This can’t be undone.", action: "Delete", cancel: "Cancel" },
  { tone: "warning", label: "Unsaved changes", title: "Leave without saving?", text: "Your edits to this page will be lost.", action: "Leave", cancel: "Keep editing" },
  { tone: "success", label: "Payment success", title: "Payment received", text: "We sent the receipt to your email.", action: "Done" },
  { tone: "info", label: "New version", title: "Version 2.4 is ready", text: "Reload the page to start using it.", action: "Got it" },
] as const

export default function AlertDialogDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {examples.map((example) => (
        <AlertDialog key={example.label}>
          <AlertDialogTrigger className={trigger}>{example.label}</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogIcon tone={example.tone} />
            <AlertDialogTitle>{example.title}</AlertDialogTitle>
            <AlertDialogDescription>{example.text}</AlertDialogDescription>
            <AlertDialogFooter>
              {"cancel" in example && <AlertDialogCancel>{example.cancel}</AlertDialogCancel>}
              <AlertDialogAction tone={example.tone === "danger" ? "danger" : "default"}>
                {example.action}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ))}
    </div>
  )
}
