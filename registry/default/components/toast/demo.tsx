"use client"

import * as React from "react"

import { Toaster, toast, type ToasterProps } from "./toast"

const outline =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
const positions = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const

export default function ToastDemo() {
  const [position, setPosition] = React.useState<ToasterProps["position"]>("bottom-right")

  const upload = () => {
    const id = toast.loading("Uploading report.pdf")
    setTimeout(() => toast.success("Upload complete", { id }), 1500)
  }

  const examples = [
    { label: "Default", run: () => toast("Meeting moved to 3 PM") },
    { label: "Success", run: () => toast.success("Changes saved") },
    { label: "Info", run: () => toast.info("A new version is available") },
    { label: "Warning", run: () => toast.warning("Storage is almost full", { description: "4.8 of 5 GB used." }) },
    { label: "Error", run: () => toast.error("Payment failed", { description: "No money was taken." }) },
    { label: "With action", run: () => toast("Message archived", { action: { label: "Undo", onClick: () => toast.success("Message restored") } }) },
    { label: "Loading", run: upload },
    { label: "Dismiss all", run: () => toast.dismiss() },
  ]

  return (
    <div className="flex max-w-md flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        {examples.map((example) => (
          <button key={example.label} type="button" onClick={example.run} className={outline}>
            {example.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm">
        Position
        <select
          value={position}
          onChange={(event) => setPosition(event.target.value as ToasterProps["position"])}
          className="h-11 rounded-lg border border-input bg-card px-3 hover:border-foreground/35 focus:border-ring appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%23808796%22%20stroke-width=%222%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[length:1rem] bg-[position:right_0.625rem_center] bg-no-repeat pr-9"
        >
          {positions.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <Toaster position={position} />
    </div>
  )
}
