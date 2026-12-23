import * as React from "react"
import { cn } from "cn"
import { Check, X } from "lucide-react"

export type GlassStep = {
  title: string
  description?: string
  icon?: React.ReactNode
}

export type GlassStepsProps = Omit<React.ComponentProps<"nav">, "children"> & {
  steps: GlassStep[]
  current: number
  status?: "process" | "error"
  orientation?: "horizontal" | "vertical"
  onStepClick?: (index: number) => void
}

export function GlassSteps({
  steps,
  current,
  status = "process",
  orientation = "horizontal",
  onStepClick,
  className,
  ...props
}: GlassStepsProps) {
  const horizontal = orientation === "horizontal"

  return (
    <nav
      data-slot="glass-steps"
      aria-label="Progress"
      className={cn("glass @container w-full rounded-3xl p-5 text-foreground", className)}
      {...props}
    >
      <ol className={cn("flex flex-col", horizontal && "@xl:flex-row")}>
        {steps.map((step, index) => {
          const done = index < current
          const active = index === current
          const failed = active && status === "error"
          const Wrapper = onStepClick ? "button" : "div"
          return (
            <li
              key={step.title}
              aria-current={active ? "step" : undefined}
              className={cn(
                "relative pb-5 last:pb-0",
                horizontal && "@xl:flex-1 @xl:pb-0 @xl:last:flex-none"
              )}
            >
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-10 bottom-1 left-4 w-0.5 rounded-full",
                    horizontal &&
                      "@xl:top-4 @xl:right-2 @xl:bottom-auto @xl:left-11 @xl:h-0.5 @xl:w-auto",
                    done ? "bg-primary" : "bg-foreground/20"
                  )}
                />
              )}
              <Wrapper
                {...(onStepClick && {
                  type: "button" as const,
                  onClick: () => onStepClick(index),
                })}
                className={cn(
                  "flex w-full gap-3 rounded-xl text-left",
                  horizontal && "@xl:w-auto @xl:flex-col @xl:pr-4"
                )}
              >
                <span
                  className={cn(
                    "relative grid size-8.5 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums [&_svg]:size-4",
                    failed
                      ? "bg-red-700 text-white"
                      : done || active
                        ? "bg-primary text-primary-foreground"
                        : "bg-foreground/12"
                  )}
                >
                  {failed ? <X /> : done ? <Check strokeWidth={3} /> : (step.icon ?? index + 1)}
                </span>
                <span className="min-w-0 pt-1.5">
                  <span className={cn("block text-sm", active ? "font-semibold" : "font-medium")}>
                    {step.title}
                    <span className="sr-only">
                      {failed ? ", failed" : done ? ", completed" : ""}
                    </span>
                  </span>
                  {step.description && (
                    <span className="block text-xs leading-5 text-foreground/80">
                      {step.description}
                    </span>
                  )}
                </span>
              </Wrapper>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
