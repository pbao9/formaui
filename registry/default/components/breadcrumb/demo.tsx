"use client"

import { Breadcrumb } from "./breadcrumb"

const path = ["Library", "Architecture", "Harbours", "Denmark", "Aarhus", "Pier 4 survey"]

export default function BreadcrumbDemo() {
  return (
    <div
      className="space-y-6"
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("a")) event.preventDefault()
      }}
    >
      <Breadcrumb items={path.slice(0, 3).map((label) => ({ label, href: `#${label}` }))} />
      <Breadcrumb
        aria-label="Collapsed breadcrumb"
        maxItems={3}
        items={path.map((label) => ({ label, href: `#${label}` }))}
      />
    </div>
  )
}
