"use client"

import * as React from "react"
import { KeyRound, Sailboat } from "lucide-react"

import { LoginForm } from "./login-form"

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1100))

export default function LoginFormDemo() {
  const [message, setMessage] = React.useState("")

  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-4 self-stretch bg-background p-4 sm:p-8">
      <LoginForm
        brand={
          <p className="flex items-center gap-2 font-semibold">
            <Sailboat className="size-5 text-primary" aria-hidden />
            Halyard
          </p>
        }
        title="Back to the harbour"
        description="Try the password “ahoy”. Anything else shows the error."
        forgotPasswordHref="#forgot"
        providers={[{ id: "sso", label: "Continue with single sign-on", icon: <KeyRound /> }]}
        onProvider={async () => {
          await wait()
          setMessage("Signed in with single sign-on.")
        }}
        onSubmit={async ({ email, password, remember }) => {
          setMessage("")
          await wait()
          if (password !== "ahoy") return { error: "That email and password don’t match." }
          setMessage(`Signed in as ${email}${remember ? ", and remembered on this device" : ""}.`)
        }}
        aside={
          <div className="absolute inset-0 bg-[url(/scenes/harbor.svg)] bg-cover bg-[32%_center]" />
        }
      />
      <p role="status" className="min-h-6 text-sm font-medium">
        {message}
      </p>
    </div>
  )
}
