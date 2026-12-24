"use client"

import * as React from "react"
import { Copy, Download, FileCode2, FileText, Plus, Send, Share2, Trash2 } from "lucide-react"

import { Button, SplitButton } from "./button"

export default function ButtonDemo() {
  const [saving, setSaving] = React.useState(false)
  const [action, setAction] = React.useState("Publish")

  React.useEffect(() => {
    if (!saving) return
    const timer = setTimeout(() => setSaving(false), 1600)
    return () => clearTimeout(timer)
  }, [saving])

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button loading={saving} onClick={() => setSaving(true)}>
          Save changes
        </Button>
        <Button variant="soft">
          <Plus aria-hidden />
          Add member
        </Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger">
          <Trash2 aria-hidden />
          Delete
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="gradient">Get started</Button>
        <Button variant="gradient" className="from-emerald-700 to-emerald-900 text-white">
          Confirm booking
        </Button>
        <Button variant="gradient" className="from-neutral-600 to-neutral-900 text-white">
          Sign in
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <SplitButton
          leadingIcon={<Send aria-hidden />}
          menuLabel="Publish options"
          items={[
            { id: "publish", label: "Publish now", icon: <Send />, onSelect: () => setAction("Publish") },
            { id: "draft", label: "Save as draft", icon: <FileText />, onSelect: () => setAction("Save draft") },
            { id: "share", label: "Share preview", icon: <Share2 />, onSelect: () => setAction("Share") },
          ]}
        >
          {action}
        </SplitButton>
        <SplitButton
          variant="outline"
          leadingIcon={<Copy aria-hidden />}
          menuLabel="Export format"
          items={[
            { id: "md", label: "Copy as Markdown", icon: <FileText />, shortcut: "⌘M" },
            { id: "tsx", label: "Copy as TSX", icon: <FileCode2 />, shortcut: "⌘C" },
            { id: "download", label: "Download file", icon: <Download /> },
          ]}
        >
          Copy MD
        </SplitButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" variant="outline" aria-label="Add">
          <Plus />
        </Button>
        <Button disabled>Unavailable</Button>
      </div>
    </div>
  )
}
