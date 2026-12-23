"use client"

import * as React from "react"
import { Globe, KeyRound, Layers, ShieldCheck, Sparkles } from "lucide-react"

import { SignupForm } from "./signup-form"

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

export default function SignupFormDemo() {
  const [status, setStatus] = React.useState("")

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-4 self-stretch bg-background p-4 sm:p-8">
      <SignupForm
        brand={
          <p className="flex items-center gap-2 font-semibold">
            <Layers className="size-5 text-primary" aria-hidden />
            Northstar
          </p>
        }
        title="Start your workspace"
        description="Use any email except taken@northstar.dev to see the server error state."
        termsHref="#terms"
        privacyHref="#privacy"
        providers={[
          { id: "sso", label: "Continue with single sign-on", icon: <KeyRound /> },
          { id: "google", label: "Continue with Google", icon: <Globe /> },
        ]}
        onProvider={async (id) => {
          setStatus("")
          await wait()
          setStatus(`Account created with ${id === "sso" ? "single sign-on" : "Google"}.`)
        }}
        onSubmit={async ({ name, email }) => {
          setStatus("")
          await wait()
          if (email.toLowerCase() === "taken@northstar.dev") {
            return { error: "An account with that email already exists." }
          }
          setStatus(`Welcome aboard, ${name}! Verification sent to ${email}.`)
        }}
        footer={
          <p>
            Already have an account?{" "}
            <a
              href="#sign-in"
              className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Sign in
            </a>
          </p>
        }
        aside={
          <div className="flex h-full flex-col justify-between bg-muted/50 p-10">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" aria-hidden />
              14-day Pro trial included
            </div>
            <div className="space-y-4">
              <blockquote className="text-xl font-medium tracking-tight text-balance">
                “We moved our entire release checklist into Northstar in an afternoon and cut handoff
                delays in half.”
              </blockquote>
              <div className="flex items-center gap-3 text-sm">
                <div className="grid size-9 place-items-center rounded-full bg-primary/15 font-semibold text-primary">
                  ML
                </div>
                <div>
                  <p className="font-medium text-foreground">Maya Lin</p>
                  <p className="text-muted-foreground">VP of Engineering, Kestrel</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" aria-hidden />
              SOC 2 Type II certified · Single sign-on ready
            </div>
          </div>
        }
      />
      <p role="status" className="min-h-6 text-sm font-medium">
        {status}
      </p>
    </div>
  )
}
