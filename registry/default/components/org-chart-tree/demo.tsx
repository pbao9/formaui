"use client"

import * as React from "react"
import { OrgChartTree, type OrgChartSurfaceVariant, type OrgNode } from "./org-chart-tree"

const orgRoot: OrgNode = {
  id: "ceo",
  name: "Le Minh Duc",
  title: "Chief Executive Officer",
  department: "Executive",
  children: [
    {
      id: "vp-eng",
      name: "Nguyen Thao Linh",
      title: "VP of Engineering",
      department: "Engineering",
      children: [
        { id: "lead-fe", name: "Tran Gia Bao", title: "Staff Frontend Engineer", department: "Design Systems" },
        { id: "lead-be", name: "Pham Quoc Tuan", title: "Principal Backend Engineer", department: "Platform" },
      ],
    },
    {
      id: "vp-hr",
      name: "Hoang Kim Ngan",
      title: "VP of People & HRIS",
      department: "People Ops",
      children: [
        { id: "hrbp", name: "Vo Thanh Mai", title: "HR Business Partner", department: "People Ops" },
      ],
    },
  ],
}

export default function OrgChartTreeDemo() {
  const [variant, setVariant] = React.useState<OrgChartSurfaceVariant>("solid")
  const [selected, setSelected] = React.useState<OrgNode>(orgRoot)

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Selected: <strong className="text-foreground">{selected.name}</strong>
        </span>
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-sky-100 via-indigo-100 to-teal-100 p-5 dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900"
            : ""
        }
      >
        <OrgChartTree
          root={orgRoot}
          variant={variant}
          selectedId={selected.id}
          onSelectNode={setSelected}
        />
      </div>
    </div>
  )
}
