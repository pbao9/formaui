"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, HelpCircle, Lightbulb, X } from "lucide-react"

export type QuizSurfaceVariant = "solid" | "glass"

export type QuizOption = {
  id: string
  label: string
}

export type QuizQuestionCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  questionNumber: number
  totalQuestions: number
  prompt: string
  options: QuizOption[]
  correctOptionId: string
  explanation?: string
  hint?: string
  points?: number
  variant?: QuizSurfaceVariant
  onSubmitAnswer?: (optionId: string, isCorrect: boolean) => void
}

export function QuizQuestionCard({
  questionNumber,
  totalQuestions,
  prompt,
  options,
  correctOptionId,
  explanation,
  hint,
  points = 10,
  variant = "solid",
  onSubmitAnswer,
  className,
  ...props
}: QuizQuestionCardProps) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [submitted, setSubmitted] = React.useState(false)
  const [showHint, setShowHint] = React.useState(false)
  const isGlass = variant === "glass"
  const isCorrect = submitted && selectedId === correctOptionId

  const handleSubmit = () => {
    if (!selectedId) return
    setSubmitted(true)
    onSubmitAnswer?.(selectedId, selectedId === correctOptionId)
  }

  const handleReset = () => {
    setSelectedId(null)
    setSubmitted(false)
  }

  return (
    <div
      data-slot="quiz-question-card"
      data-variant={variant}
      className={cn(
        "w-full rounded-2xl p-5 text-foreground",
        isGlass ? "glass" : "border bg-card shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <HelpCircle className="size-3.5 text-primary" aria-hidden />
          Question {questionNumber} of {totalQuestions}
        </span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums">
          {points} pts
        </span>
      </div>

      <h3 className="mt-3 text-sm font-semibold leading-6">{prompt}</h3>

      <div role="radiogroup" aria-label="Quiz options" className="mt-4 space-y-2">
        {options.map((option) => {
          const isSelected = selectedId === option.id
          const showCorrect = submitted && option.id === correctOptionId
          const showWrong = submitted && isSelected && option.id !== correctOptionId
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={submitted}
              onClick={() => setSelectedId(option.id)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                !submitted && "cursor-pointer",
                showCorrect
                  ? "border border-emerald-500/60 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200"
                  : showWrong
                    ? "border border-red-500/60 bg-red-500/12 text-red-900 dark:text-red-200"
                    : isSelected
                      ? "border border-primary bg-primary/10 font-medium"
                      : isGlass
                        ? "glass glass-soft glass-hover"
                        : "border border-border/70 bg-background/70 hover:bg-muted/60"
              )}
            >
              <span>{option.label}</span>
              {showCorrect && <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />}
              {showWrong && <X className="size-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden />}
            </button>
          )
        })}
      </div>

      {hint && showHint && !submitted && (
        <p
          className={cn(
            "mt-3 flex items-start gap-2 rounded-xl p-3 text-xs text-amber-800 dark:text-amber-200",
            isGlass ? "glass glass-soft" : "bg-amber-500/10"
          )}
        >
          <Lightbulb className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{hint}</span>
        </p>
      )}

      {submitted && explanation && (
        <div
          className={cn(
            "mt-3 rounded-xl p-3 text-xs leading-5",
            isCorrect
              ? "bg-emerald-500/12 text-emerald-900 dark:text-emerald-200"
              : "bg-red-500/12 text-red-900 dark:text-red-200"
          )}
        >
          <p className="font-semibold">{isCorrect ? "Correct!" : "Not quite right."}</p>
          <p className="mt-0.5 opacity-90">{explanation}</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3.5">
        {hint && !submitted ? (
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Lightbulb className="size-3.5" aria-hidden />
            {showHint ? "Hide hint" : "Show hint"}
          </button>
        ) : (
          <span />
        )}

        {submitted ? (
          <button
            type="button"
            onClick={handleReset}
            className={cn(
              "cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              isGlass ? "glass glass-soft glass-hover" : "border bg-background hover:bg-muted"
            )}
          >
            Try again
          </button>
        ) : (
          <button
            type="button"
            disabled={!selectedId}
            onClick={handleSubmit}
            className="cursor-pointer rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Check answer
          </button>
        )}
      </div>
    </div>
  )
}
