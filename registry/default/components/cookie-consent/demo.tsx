"use client"

import * as React from "react"

import { CookieConsent, resetCookieConsent } from "./cookie-consent"

const storageKey = "demo-cookie-consent"

export default function CookieConsentDemo() {
  const [choice, setChoice] = React.useState("")

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={() => {
          resetCookieConsent(storageKey)
          setChoice("")
        }}
        className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring border border-input bg-card hover:bg-accent"
      >
        Ask again
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {choice}
      </p>
      <CookieConsent
        storageKey={storageKey}
        onChange={(next) => setChoice(JSON.stringify(next))}
        categories={[
          { id: "necessary", label: "Necessary", description: "Sign-in and security.", required: true },
          { id: "analytics", label: "Analytics", description: "Which pages get used." },
          { id: "marketing", label: "Marketing", description: "Ads on other sites." },
        ]}
      />
    </div>
  )
}
