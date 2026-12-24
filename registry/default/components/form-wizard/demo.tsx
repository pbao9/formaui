"use client"

import * as React from "react"

import { FormWizard } from "./form-wizard"

const field = "h-11 rounded-lg border border-input bg-card px-3 text-base hover:border-foreground/35 focus:border-ring sm:text-sm mt-1.5 w-full"

export default function FormWizardDemo() {
  const [done, setDone] = React.useState("")

  return (
    <div className="w-full max-w-md">
      <FormWizard
        onComplete={(data) => setDone(`Created ${data.get("company")} for ${data.get("email")}`)}
        steps={[
          {
            title: "Account",
            content: (
              <label className="block text-sm font-medium">
                Work email
                <input name="email" type="email" required className={field} />
              </label>
            ),
          },
          {
            title: "Company",
            content: (
              <label className="block text-sm font-medium">
                Company name
                <input name="company" required className={field} />
              </label>
            ),
          },
          {
            title: "Plan",
            content: (
              <label className="block text-sm font-medium">
                Plan
                <select
                  name="plan"
                  className={`${field} appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2024%2024%22%20fill=%22none%22%20stroke=%22%23808796%22%20stroke-width=%222%22%3E%3Cpath%20d=%22m6%209%206%206%206-6%22/%3E%3C/svg%3E')] bg-[length:1rem] bg-[position:right_0.625rem_center] bg-no-repeat pr-9`}
                >
                  <option>Starter</option>
                  <option>Team</option>
                </select>
              </label>
            ),
          },
        ]}
      />
      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-muted-foreground">
        {done}
      </p>
    </div>
  )
}
