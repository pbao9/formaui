"use client"

import * as React from "react"
import { FileText, Folder } from "lucide-react"

import { GlassTree, type GlassTreeNode } from "./glass-tree"

const files: GlassTreeNode[] = [
  {
    id: "brand",
    label: "Brand",
    icon: <Folder />,
    children: [
      { id: "logo", label: "Logo.svg", icon: <FileText /> },
      {
        id: "type",
        label: "Typefaces",
        icon: <Folder />,
        children: [
          { id: "display", label: "Display.woff2", icon: <FileText /> },
          { id: "text", label: "Text.woff2", icon: <FileText /> },
        ],
      },
    ],
  },
  {
    id: "launch",
    label: "Launch",
    icon: <Folder />,
    children: [
      { id: "plan", label: "Plan.md", icon: <FileText /> },
      { id: "budget", label: "Budget.xlsx", icon: <FileText />, disabled: true },
    ],
  },
  { id: "readme", label: "Read me.md", icon: <FileText /> },
]

export default function GlassTreeDemo() {
  const [checked, setChecked] = React.useState(["logo"])

  return (
    <div className="grid w-full max-w-2xl items-start gap-4 sm:grid-cols-2">
      <GlassTree
        label="Files"
        nodes={files}
        defaultExpanded={["brand", "type"]}
        defaultSelected="display"
      />
      <GlassTree
        label={`Files to share, ${checked.length} chosen`}
        nodes={files}
        checkable
        checked={checked}
        onCheckedChange={setChecked}
        defaultExpanded={["brand", "launch"]}
      />
    </div>
  )
}
