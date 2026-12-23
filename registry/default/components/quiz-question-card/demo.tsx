"use client"

import * as React from "react"
import { QuizQuestionCard, type QuizSurfaceVariant } from "./quiz-question-card"

export default function QuizQuestionCardDemo() {
  const [variant, setVariant] = React.useState<QuizSurfaceVariant>("solid")

  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex justify-end">
        <div role="radiogroup" aria-label="Surface mode" className="inline-flex rounded-full border bg-card p-0.5 text-xs">
          {(["solid", "glass"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={variant === mode}
              onClick={() => setVariant(mode)}
              className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-colors ${
                variant === mode ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "solid" ? "Normal" : "Glass"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={
          variant === "glass"
            ? "rounded-3xl bg-gradient-to-br from-violet-100 via-rose-50 to-sky-200/80 p-5 dark:from-slate-900 dark:via-violet-950/70 dark:to-slate-900"
            : ""
        }
      >
        <QuizQuestionCard
          questionNumber={3}
          totalQuestions={10}
          prompt="In an ERP procurement workflow, what is the purpose of three-way matching before releasing payment?"
          options={[
            { id: "a", label: "Compare three competing vendor quotes for every order" },
            { id: "b", label: "Verify the Purchase Order, Goods Receipt, and Vendor Invoice match" },
            { id: "c", label: "Require three separate bank accounts to settle an invoice" },
            { id: "d", label: "Reconcile CRM leads with warehouse stock counts" },
          ]}
          correctOptionId="b"
          hint="Think about the three documents generated between ordering, receiving, and billing."
          explanation="Three-way matching ensures the quantities and prices on the PO, Goods Receipt Note (GRN), and Vendor Invoice align before finance disburses funds."
          variant={variant}
        />
      </div>
    </div>
  )
}
