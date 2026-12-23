"use client"

import * as React from "react"

import { Alert } from "./alert"

export default function AlertDemo() {
  const [visible, setVisible] = React.useState(true)

  return (
    <div className="w-full max-w-lg space-y-3">
      {visible ? (
        <Alert title="The harbour line has a new timetable" onDismiss={() => setVisible(false)}>
          Ferries leave every 20 minutes from 1 March.
        </Alert>
      ) : (
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="text-sm font-medium underline underline-offset-4"
        >
          Bring the notice back
        </button>
      )}
      <Alert tone="success" title="Your booking is confirmed" />
      <Alert tone="warning" title="Your passport expires in four months">
        Some countries ask for six months of validity.
      </Alert>
      <Alert
        tone="danger"
        title="The card was declined"
        action={
          <button type="button" className="font-semibold underline underline-offset-4">
            Use another card
          </button>
        }
      >
        No money was taken. Your seats are held for 10 minutes.
      </Alert>
    </div>
  )
}
