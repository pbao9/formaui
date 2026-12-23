"use client"

import * as React from "react"
import { Mail } from "lucide-react"

import { Input } from "./input"

export default function InputDemo() {
  const [email, setEmail] = React.useState("mai@harbour")
  const invalid = email.length > 0 && !/^\S+@\S+\.\S+$/.test(email)

  return (
    <div className="w-full max-w-sm space-y-5 text-sm">
      <div className="space-y-1.5">
        <label htmlFor="input-demo-email" className="block font-medium">
          Email
        </label>
        <Input
          id="input-demo-email"
          type="email"
          leading={<Mail aria-hidden />}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={invalid}
          aria-describedby="input-demo-message"
        />
        <p
          id="input-demo-message"
          aria-live="polite"
          className={invalid ? "text-red-700 dark:text-red-400" : "text-muted-foreground"}
        >
          {invalid ? "Add the part after the dot, such as .com" : "We send the receipt here."}
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="input-demo-password" className="block font-medium">
          Password
        </label>
        <Input
          id="input-demo-password"
          type="password"
          defaultValue="slow-tide-42"
          autoComplete="off"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="input-demo-site" className="block font-medium">
          Website
        </label>
        <Input id="input-demo-site" leading="https://" trailing=".com" placeholder="yourname" />
      </div>
    </div>
  )
}
