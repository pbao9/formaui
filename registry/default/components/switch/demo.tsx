"use client"

import * as React from "react"

import { Switch } from "./switch"

export default function SwitchDemo() {
  const [quiet, setQuiet] = React.useState(true)

  return (
    <div className="w-full max-w-sm divide-y rounded-xl border bg-card px-5 text-sm text-card-foreground">
      <label className="flex cursor-pointer items-center justify-between gap-6 py-4">
        <span>
          <span className="block font-medium">Quiet hours</span>
          <span className="text-muted-foreground">
            {quiet ? "Notifications pause from 22:00 to 07:00" : "Notifications arrive at any time"}
          </span>
        </span>
        <Switch checked={quiet} onCheckedChange={setQuiet} />
      </label>
      <label className="flex cursor-pointer items-center justify-between gap-6 py-4">
        <span className="font-medium">Show read receipts</span>
        <Switch />
      </label>
      <label className="flex items-center justify-between gap-6 py-4 text-muted-foreground">
        <span className="font-medium">Managed by your team</span>
        <Switch defaultChecked disabled />
      </label>
    </div>
  )
}
