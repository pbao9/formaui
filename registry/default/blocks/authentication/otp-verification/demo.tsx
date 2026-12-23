"use client"

import * as React from "react"

import { OtpVerification } from "./otp-verification"

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 750))

export default function OtpVerificationDemo() {
  const [key, setKey] = React.useState(0)
  const [destination, setDestination] = React.useState("claire.bennett@acme.io")

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-4 self-stretch bg-background p-4 sm:p-8">
      <OtpVerification
        key={`${key}-${destination}`}
        destination={destination}
        resendCooldown={15}
        onVerify={async (code) => {
          await wait()
          if (code !== "482910") {
            return { error: "That code is invalid. Try 482910 for the demo." }
          }
        }}
        onResend={async () => {
          await wait()
        }}
        onChangeDestination={() => {
          setDestination((current) =>
            current.includes("@") ? "+1 (415) 555-0198" : "claire.bennett@acme.io"
          )
        }}
        footer={
          <div className="flex items-center justify-between gap-2">
            <span>Demo code: 482910</span>
            <button
              type="button"
              onClick={() => setKey((current) => current + 1)}
              className="cursor-pointer rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Reset demo
            </button>
          </div>
        }
      />
    </div>
  )
}
